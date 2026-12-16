
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
  createLoan,
  getLoans,
  updateLoan,
  deleteLoan,
} from "../controllers/loanController.js";

const router = express.Router();

// All loan routes require authentication
router.use(authMiddleware);

// Create a loan
router.post("/", createLoan);

// Retrieve all active loans
router.get("/", getLoans);

// Update a loan
router.put("/:id", updateLoan);

// Archive a loan
router.delete("/:id", deleteLoan);

export default router;
