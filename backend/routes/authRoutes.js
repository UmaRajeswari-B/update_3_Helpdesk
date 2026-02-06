const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();
const SECRET = "internship_secret_key";

/* =====================
   MODULE 1 – AUTH (NO CHANGE)
===================== */

// Register
router.post("/register", async (req, res) => {
  try {
    const { email, password, role } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      email,
      password: hashedPassword,
      role: role || "customer",
      department: "General",
      status: "active",
    });

    res
      .status(201)
      .json({ message: "Registered successfully", role: user.role });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Registration failed" });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user)
      return res.status(401).json({ message: "Invalid credentials" });
    if (user.status === "inactive")
      return res.status(403).json({ message: "User inactive" });

    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(401).json({ message: "Invalid credentials" });

    user.lastLogin = new Date();
    await user.save();

    const token = jwt.sign(
      { id: user._id, role: user.role },
      SECRET,
      { expiresIn: "1d" }
    );

    res.json({ token, role: user.role });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Login failed" });
  }
});

// Forgot Password
router.post("/forgot-password", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user)
      return res.status(404).json({ message: "User not found" });

    const token = crypto.randomBytes(32).toString("hex");

    user.resetPasswordToken = token;
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;
    await user.save();

    res.json({ resetToken: token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error generating token" });
  }
});

// Reset Password
router.post("/reset-password/:token", async (req, res) => {
  try {
    const user = await User.findOne({
      resetPasswordToken: req.params.token,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user)
      return res.status(400).json({ message: "Invalid or expired token" });

    user.password = await bcrypt.hash(req.body.password, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: "Password reset successful" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error resetting password" });
  }
});

/* =====================
   MODULE 2 – USER MANAGEMENT (FIXED)
===================== */

// Get all users (all logged-in roles can VIEW)
router.get(
  "/users",
  authMiddleware([
    "customer",
    "admin",
    "manager",
    "agent",
    "superadmin",
  ]),
  async (req, res) => {
    try {
      const users = await User.find().select(
        "-password -resetPasswordToken -resetPasswordExpires"
      );
      res.json(users);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error fetching users" });
    }
  }
);

// ✅ Update user
// ✅ ONLY admin, manager, superadmin
// ❌ role cannot be updated
router.put(
  "/user/:id",
  authMiddleware(["admin", "manager", "superadmin"]),
  async (req, res) => {
    try {
      const { department, status } = req.body;

      const user = await User.findById(req.params.id);
      if (!user)
        return res.status(404).json({ message: "User not found" });

      user.department = department || user.department;
      user.status = status || user.status;

      await user.save();
      res.json({ message: "User updated successfully" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error updating user" });
    }
  }
);

// ✅ Delete user
// ✅ ONLY admin, manager, superadmin
router.delete(
  "/user/:id",
  authMiddleware(["admin", "manager", "superadmin"]),
  async (req, res) => {
    try {
      await User.findByIdAndDelete(req.params.id);
      res.json({ message: "User deleted successfully" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Error deleting user" });
    }
  }
);

module.exports = router;