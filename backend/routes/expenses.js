import express from "express";
import Expense from "../models/Expense.js";
import verifyToken from "../middleware/auth.js"; // FIX: Correct default import

const router = express.Router();

// Route to ADD a new expense (Protected)
router.post("/add", verifyToken, async (req, res) => {
  const user = req.userId; // ID comes from JWT
  const { category, amount, description, date } = req.body;

  try {
    const newExpense = new Expense({ user, category, amount, description, date });
    await newExpense.save();
    res.status(201).json({ message: "Expense added successfully", expense: newExpense });
  } catch (err) {
    res.status(500).json({ message: "Error adding expense", error: err.message });
  }
});

// Route to GET all expenses for a specific user (Protected)
router.get("/:userId", verifyToken, async (req, res) => {
  // Security check: ensure the token ID matches the ID being requested
  if (req.userId !== req.params.userId) {
       return res.status(403).json({ message: "Forbidden: Unauthorized access to expenses." }); 
  }
  
  try {
    // FIX: Filters expenses by the logged-in user ID
    const expenses = await Expense.find({ user: req.params.userId }).sort({ date: -1 });
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ message: "Error fetching expenses", error: err.message });
  }
});

export default router;