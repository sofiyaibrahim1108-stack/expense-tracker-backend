import express from "express"
import mongoose from "mongoose"
import dotenv from "dotenv"
import cors from "cors"
import fs from "fs";
import path from "path";

import { setUpAuthRoutes } from "./controllers/authController.js"
import { setUpCategoryRoutes } from "./controllers/categoryController.js"
import { setUpExpenseRoutes } from "./controllers/expenseController.js"

const port = 3005

dotenv.config()

const app = express()
app.use(express.json())
app.use(cors())
app.use("/uploads", express.static("uploads"))

async function connectionDB() {
    if (mongoose.connection.readyState >= 1) {
        console.log("Mongodb aldready connecteed")
        return
    }
    try {
        await mongoose.connect(process.env.MONGODB_URI)
        console.log("Mongodb connected successfully")
    } catch (err) {
        console.error("Mongodb connection error", err)
    }
}

app.get("/", (req, res) => {
    res.json("API running")
})

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
    console.log(" Uploads folder created successfully!");
}

async function startServer() {
    await connectionDB()
    setUpAuthRoutes(app)
    setUpCategoryRoutes(app)
    setUpExpenseRoutes(app)

    app.listen(port, () => {
        console.log(`server running at http://localhost:${port}`)
    })
}

startServer()

