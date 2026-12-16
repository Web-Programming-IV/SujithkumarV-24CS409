
import Loan from "../models/Loan.js";
import Contact from "../models/Contact.js";

// CREATE A NEW LOAN
export const createLoan = async (req, res) => {
  try {
    const {
      contactId,
      loanDirection,
      principalAmount,
      interestRate,
      interestPeriod,
      loanDate,
      dueDate,
      notes,
    } = req.body;

    // Validate required fields
    if (
      !contactId ||
      !loanDirection ||
      principalAmount === undefined ||
      interestRate === undefined ||
      !interestPeriod ||
      !loanDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required loan details",
      });
    }

    // Validate loan direction
    if (!["given", "taken"].includes(loanDirection)) {
      return res.status(400).json({
        success: false,
        message: "Loan direction must be given or taken",
      });
    }

    // Validate interest period
    if (!["monthly", "yearly"].includes(interestPeriod)) {
      return res.status(400).json({
        success: false,
        message: "Interest period must be monthly or yearly",
      });
    }

    // Validate amounts
    const amount = Number(principalAmount);
    const rate = Number(interestRate);

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Principal amount must be greater than zero",
      });
    }

    if (!Number.isFinite(rate) || rate < 0) {
      return res.status(400).json({
        success: false,
        message: "Interest rate cannot be negative",
      });
    }

    // Validate dates
    const startDate = new Date(loanDate);
    const repaymentDate = dueDate ? new Date(dueDate) : null;

    if (Number.isNaN(startDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid loan date",
      });
    }

    if (
      repaymentDate &&
      (Number.isNaN(repaymentDate.getTime()) ||
        repaymentDate < startDate)
    ) {
      return res.status(400).json({
        success: false,
        message: "Due date must be valid and cannot be before loan date",
      });
    }

    // Verify contact belongs to the logged-in workspace
    const contact = await Contact.findOne({
      _id: contactId,
      workspaceId: req.user.workspaceId,
      isActive: true,
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact not found in your workspace",
      });
    }

    // Create loan
    const loan = await Loan.create({
      workspaceId: req.user.workspaceId,
      contactId,
      loanDirection,
      principalAmount: amount,
      interestRate: rate,
      interestPeriod,
      loanDate: startDate,
      dueDate: repaymentDate,
      notes,
    });

    const populatedLoan = await Loan.findById(loan._id)
      .populate("contactId", "fullName phone email");

    return res.status(201).json({
      success: true,
      message: "Loan created successfully",
      loan: populatedLoan,
    });
  } catch (error) {
    console.error("Create loan error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create loan",
    });
  }
};


// GET ALL ACTIVE LOANS
export const getLoans = async (req, res) => {
  try {
    const loans = await Loan.find({
      workspaceId: req.user.workspaceId,
      isActive: true,
    })
      .populate("contactId", "fullName phone email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: loans.length,
      loans,
    });
  } catch (error) {
    console.error("Get loans error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch loans",
    });
  }
};

// UPDATE AN EXISTING LOAN
export const updateLoan = async (req, res) => {
  try {
    const { id } = req.params;

    const loan = await Loan.findOne({
      _id: id,
      workspaceId: req.user.workspaceId,
      isActive: true,
    });

    if (!loan) {
      return res.status(404).json({
        success: false,
        message: "Loan not found",
      });
    }

    const {
      contactId,
      loanDirection,
      principalAmount,
      interestRate,
      interestPeriod,
      loanDate,
      dueDate,
      notes,
      loanStatus,
    } = req.body;

    // Verify a replacement contact belongs to this workspace
    if (contactId !== undefined) {
      const contact = await Contact.findOne({
        _id: contactId,
        workspaceId: req.user.workspaceId,
        isActive: true,
      });

      if (!contact) {
        return res.status(404).json({
          success: false,
          message: "Contact not found in your workspace",
        });
      }

      loan.contactId = contactId;
    }

    if (loanDirection !== undefined) {
      if (!["given", "taken"].includes(loanDirection)) {
        return res.status(400).json({
          success: false,
          message: "Loan direction must be given or taken",
        });
      }
      loan.loanDirection = loanDirection;
    }

    if (principalAmount !== undefined) {
      const amount = Number(principalAmount);

      if (!Number.isFinite(amount) || amount <= 0) {
        return res.status(400).json({
          success: false,
          message: "Principal amount must be greater than zero",
        });
      }

      loan.principalAmount = amount;
    }

    if (interestRate !== undefined) {
      const rate = Number(interestRate);

      if (!Number.isFinite(rate) || rate < 0) {
        return res.status(400).json({
          success: false,
          message: "Interest rate cannot be negative",
        });
      }

      loan.interestRate = rate;
    }

    if (interestPeriod !== undefined) {
      if (!["monthly", "yearly"].includes(interestPeriod)) {
        return res.status(400).json({
          success: false,
          message: "Interest period must be monthly or yearly",
        });
      }

      loan.interestPeriod = interestPeriod;
    }

    if (loanDate !== undefined) {
      const date = new Date(loanDate);

      if (Number.isNaN(date.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid loan date",
        });
      }

      loan.loanDate = date;
    }

    if (dueDate !== undefined) {
      if (dueDate === null || dueDate === "") {
        loan.dueDate = null;
      } else {
        const date = new Date(dueDate);

        if (Number.isNaN(date.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid due date",
          });
        }

        loan.dueDate = date;
      }
    }

    // Due date cannot be before loan date
    if (loan.dueDate && loan.dueDate < loan.loanDate) {
      return res.status(400).json({
        success: false,
        message: "Due date cannot be before loan date",
      });
    }

    if (notes !== undefined) {
      loan.notes = notes;
    }

    if (loanStatus !== undefined) {
      if (!["active", "closed"].includes(loanStatus)) {
        return res.status(400).json({
          success: false,
          message: "Loan status must be active or closed",
        });
      }

      loan.loanStatus = loanStatus;
    }

    await loan.save();

    const updatedLoan = await Loan.findById(loan._id)
      .populate("contactId", "fullName phone email");

    return res.status(200).json({
      success: true,
      message: "Loan updated successfully",
      loan: updatedLoan,
    });
  } catch (error) {
    console.error("Update loan error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update loan",
    });
  }
};


// ARCHIVE A LOAN
export const deleteLoan = async (req, res) => {
  try {
    const { id } = req.params;

    const loan = await Loan.findOneAndUpdate(
      {
        _id: id,
        workspaceId: req.user.workspaceId,
        isActive: true,
      },
      {
        isActive: false,
      },
      {
        new: true,
      }
    );

    if (!loan) {
      return res.status(404).json({
        success: false,
        message: "Loan not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Loan archived successfully",
    });
  } catch (error) {
    console.error("Archive loan error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to archive loan",
    });
  }
};

