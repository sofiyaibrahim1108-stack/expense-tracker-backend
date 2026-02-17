import mongoose from "mongoose"
import { authMiddleware } from "../middleware/authMiddleware.js"

const CategorySchema = new mongoose.Schema({
    name: { type: String, required: [true, "category name is required"], trim: true },
    description: { type: String, default: "" },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true })

const Category = mongoose.models.Category || mongoose.model("Category", CategorySchema)

//post
export async function createCategory(req, res) {
    try {
        const { name, description } = req.body
        const userId = req.user.userId
        if (!name) {
            return res.status(400).json({ success: false, message: "Category nae is required" })
        }
        const category = await Category.create({ name, description, user: userId })

        res.status(201).json({ success: true, message: "Category created successfully", category })
    } catch (err) {
        res.status(500).json({ success: false, error: err.message })
    }
}

//get all
export async function getAllCategory(req, res) {
    try {
        const userId = req.user.userId
        const category = await category.find({ user: userId }).sort({ createdAt: -1 })

        res.status(200).json({ success: true, category })
    } catch (err) {
        res.status(500).json({ success: false, error: err.message })
    }
}

//get category by id
export async function getCategory(req, res) {
    try {
        const { id } = req.params
        const userId = req.user.userId

        const category = await Category.findOne({ _id: id, user: userId })

        if (!category) {
            return res.status(404).json({ success: false, message: "Category not found" })
        }
        res.status(200).json({ success: true, category })
    } catch (err) {
        res.status(500).json({ success: false, error: err.message })
    }
}

//put
export async function updateCategory(req, res) {
    try {
        const { id } = req.params
        const { name, description } = req.body
        const userId = req.user.userId

        const category = await Category.findOneAndUpdate(
            { _id: id, user: userId },
            { name, description },
            { new: true }
        )
        if (!category) {
            return res.status(404).json({ success: false, message: "Category not found" });

        }
        res.status(200).json({ success: true, message: "Category updated successfully", category });

    } catch (err) {
        res.status(500).json({ success: false, error: err.message });

    }
}


// delete
export async function deleteCategory(req, res) {
    try {
        const { id } = req.params
        const userId = req.user.userId

        const category = await Category.findOneAndDelete({ _id: id, user: userId })

        if (!category) {
            return res.status(404).json({ success: false, message: "category not found" })
        }
        res.status(200).json({ success: true, message: "Category deleted successfully" });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message })
    }
}

export function setUpCategoryRoutes(app) {
    app.post("/api/category", authMiddleware, createCategory)
    app.get("/api/category", authMiddleware, getAllCategory)
    app.get("/api/category/:id", authMiddleware, getCategory)
    app.put("/api/category/:id", authMiddleware, updateCategory)
    app.delete("/api/category/:id", authMiddleware, deleteCategory)
}