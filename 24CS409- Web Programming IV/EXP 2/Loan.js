
import mongoose from "mongoose";

const loanSchema = new mongoose.Schema(
  {
    // Workspace that owns this loan
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
      index: true,
    },

    // Contact associated with the loan
    contactId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Contact",
      required: true,
    },

    // Given = money lent; Taken = money borrowed
    loanDirection: {
      type: String,
      enum: ["given", "taken"],
      required: true,
    },

    // Original principal amount
    principalAmount: {
      type: Number,
      required: true,
      min: [0.01, "Principal amount must be greater than zero"],
    },

    // Interest rate
    interestRate: {
      type: Number,
      required: true,
      min: [0, "Interest rate cannot be negative"],
    },

    // Monthly or yearly interest rate
    interestPeriod: {
      type: String,
      enum: ["monthly", "yearly"],
      required: true,
    },

    // Loan start date
    loanDate: {
      type: Date,
      required: true,
    },

    // Expected repayment date
    dueDate: {
      type: Date,
      default: null,
    },

    // Additional information
    notes: {
      type: String,
      trim: true,
      default: "",
    },

    // Loan status
    loanStatus: {
      type: String,
      enum: ["active", "closed"],
      default: "active",
    },

    // Soft archive
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Loan = mongoose.model("Loan", loanSchema);

export default Loan;
