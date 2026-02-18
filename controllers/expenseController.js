import mongoose from "mongoose"
import { authMiddleware } from "../middleware/authMiddleware.js"

const ExpenseSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: [true, "Title is required"], trim: true },
    description: { type: String, trim: true },
    amount: { type: Number, required: [true, "Amount is required"] },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    date: { type: Date, default: Date.now }

}, { timestamps: true })

const Expense = mongoose.models.Expense||mongoose.model("Expense",ExpenseSchema)


//post
export async function createExpense(req,res){
    try{
        const {title,description,amount,categoryId,date} = req.body
        const userId = req.user.userId

        if(!title || !amount || !categoryId){
            return res.status(400).json({success:false,message:"Title,amount and categoryId is required"})
        }

        const expense = await Expense.create({title,description,amount,categoryId,date,userId})

        res.status(201).json({success:true,message:"Expense creates successfully",expense})
    }catch(err){
        res.status(500).json({success:false,error:err.message})
    }
}

//get
export async function getExpenses(req,res){
    try{
        const userId = req.user.userId
        
        const expenses = await Expense.find({userId}).populate("categoryId","name").sort({date:-1})

        res.status(200).json({success:true,expenses})
    }catch(err){
        res.status(500).json({success:false,error:err.message})
    }
}

// get expense by id
export async function getExpenseById(req,res){
    try{
        const userId = req.user.userId
        const {id} = req.params

        const expense = await Expense.findOne({_id:id,userId}).populate("categoryId","name")

        if(!expense){
            return res.status(404).json({success:false,message:"Expense not found"})
        }
        res.status(200).json({success:true,expense})
    }catch(err){
        res.status(500).json({success:false,error:err.message})
    }
}

//put
export async function updateExpense(req,res){
    try{
        const userId = req.user.userId
        const { title, description, amount, categoryId, date } = req.body
        const {id}=req.params

        const expense = await Expense.findOneAndUpdate(
            {_id:id,userId},
            {title,description,amount,categoryId,date},
            {new : true}
        )

        if(!expense){
            return res.status(404).json({success:false,message:"Expense not found"})
        }
        res.status(200).json({success:true,message:"Expense updated successfully",expense})
    }catch(err){
        res.status(500).json({success:false,error:err.message})
    }
}

//delete
export async function deleteExpense(req,res){
    try{
        const userId = req.user.userId
        const {id} = req.params

        const expense = await Expense.findOneAndDelete({_id:id,userId})

        if(!expense){
            return res.status(404).json({success:false,message:"expenses not found"})
        }

        res.status(200).json({success:true,message:"Expenses delete successfully"})

    }catch(err){
        res.status(500).json({success:false,error:err.message})
    }
}

    export function setUpExpenseRoutes(app){
        app.post("/api/expenses",authMiddleware,createExpense)
        app.get("/api/expenses",authMiddleware,getExpenses)
        app.get("/api/expenses/:id",authMiddleware,getExpenseById)
        app.put("/api/expenses/:id",authMiddleware,updateExpense)
        app.delete("/api/expenses/:id",authMiddleware,deleteExpense)
    }
