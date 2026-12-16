
import User from "../models/User.js";
import Workspace from "../models/Workspace.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

// USER REGISTRATION
export const registerUser = async (req, res) => {
  let workspaceId;

  try {
    const { fullName, email, password, accountType } = req.body;

    // 1. Validate input
    if (!fullName || !email || !password || !accountType) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters"
      });
    }

    if (!["individual", "business"].includes(accountType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid account type"
      });
    }

    // 2. Check whether email already exists
    const existingUser = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered"
      });
    }

    // 3. Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // 4. Generate IDs for user and workspace
    const userId = new mongoose.Types.ObjectId();
    workspaceId = new mongoose.Types.ObjectId();

    // 5. Create workspace
    const workspace = await Workspace.create({
      _id: workspaceId,
      workspaceName:
        accountType === "business"
          ? `${fullName.trim()}'s Business`
          : `${fullName.trim()}'s Workspace`,
      accountType,
      ownerId: userId
    });

    // 6. Create user
    const user = await User.create({
      _id: userId,
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      accountType,
      workspaceId
    });

    // 7. Generate JWT
    const token = jwt.sign(
      {
        userId: user._id,
        workspaceId: user.workspaceId
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // 8. Send response
    return res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        accountType: user.accountType,
        workspaceId: user.workspaceId
      }
    });

  } catch (error) {
    // Remove workspace if user creation failed
    if (workspaceId) {
      await Workspace.findByIdAndDelete(workspaceId).catch(() => {});
    }

    console.error("Registration error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Registration failed"
    });
  }
};

// USER LOGIN
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    // 2. Find user and retrieve password hash
    const user = await User.findOne({
      email: email.toLowerCase().trim()
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    // 3. Check account status
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive"
      });
    }

    // 4. Verify password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    // 5. Generate JWT
    const token = jwt.sign(
      {
        userId: user._id,
        workspaceId: user.workspaceId
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // 6. Send response
    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        accountType: user.accountType,
        workspaceId: user.workspaceId
      }
    });

  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Login failed"
    });
  }
};


