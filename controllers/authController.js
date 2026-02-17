import mongoose from "mongoose"
import bcrypt from "bcrypt"
import { authMiddleware } from "../middleware/authMiddleware.js"
import { upload } from "../middleware/multer.js"
import jwt from "jsonwebtoken"


// import crypto from "crypto"


const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, "username is required"],
        trim: true
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        // unique:true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: [true, "password is required"]
    },
    profileImage: String
}, { timestamps: true })

const User = mongoose.models.User || mongoose.model("User", UserSchema)


//token generate
function generateAuthToken(userId) {
    return jwt.sign(
        {
            userId,
            purpose: "AUTH"
        },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    )
}

//signup
export async function signUp(req, res) {
    try {
        const { username, email, password, confirmPassword } = req.body
        const profileImage = req.file ? req.file.filename : null

        if (!username || !email || !password || !confirmPassword) {
            return res.status(400).json({ success: false, message: "All fields required" })
        }

        if (password !== confirmPassword) {
            return res.status(400).json({ success: false, message: "password do not match" })
        }

        const exist = await User.findOne({ email })
        if (exist) {
            return res.status(409).json({ success: false, message: "Email aldready exists" })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        await User.create({
            username, email, password: hashedPassword, profileImage
        })

        res.status(201).json({ success: true, message: "User register successfully please login" })
    } catch (err) {
        res.status(500).json({ success: false, error: err.message })
    }
}

//login
export async function signIn(req, res) {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({ success: false, message: "username and password required " })
        }

        const user = await User.findOne({ email })
        if (!user) {
            return res.status(401).json({ success: false, message: "Invalid credentials" })
        }

        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch) {
            return res.status(401).json({ success: false, message: "invalid credential" })
        }

        const token = generateAuthToken(user._id)

        res.status(200).json({
            success: true, message: "Login success", token,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                profileImage: user.profileImage
            }
        })
    } catch (err) {
        res.status(500).json({ success: false, error: err.message })
    }
}

//forgotpassword
export async function forgotPassword(req, res) {
    try {
        const { email } = req.body

        if (!email) {
            return res.status(400).json({ success: false, message: "Email required" })
        }

        const user = await User.findOne({ email })

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" })
        }

        res.status(200).json({ success: true, message: "Email verified.you can reset password now" })
    } catch (err) {
        res.status(500).json({ success: false, error: err.message })
    }
}

//resetpassword
export async function resetPassword(req, res) {
    try {
        const { email, newPassword } = req.body

        if (!email || !newPassword) {
            return res.status(400).json({ success: false, message: "Email and new password required" })
        }

        const user = await User.findOne({ email })

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" })
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10)
        user.password = hashedPassword

        await user.save()

        res.status(200).json({ success: true, message: "password updated successfully" })

    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

//update profile
export async function updateProfile(req, res) {
    try {
        const userId = req.user.userId
        const username = req.body.username
        const profileImage = req.file ? req.file.filename : undefined

        const updateData = {}
        if (username) updateData.username = username
        if (profileImage) updateData.profileImage = profileImage

        const user = await User.findByIdAndUpdate(
            userId, updateData, { new: true }
        ).select("-password")

        res.status(200).json({ success: true, message: "profile updated successfully", user })
    } catch (err) {
        res.status(500).json({ success: false, error: err.message })
    }
}

export function setUpAuthRoutes(app) {
    app.post("/api/signup", upload.single("profileImage"), signUp)
    app.post("/api/signin", signIn)
    app.post("/api/forgot-password", forgotPassword)
    app.post("/api/reset-password", resetPassword)
    app.put("/api/updateprofile", authMiddleware, upload.single("profileImage"), updateProfile)
}
