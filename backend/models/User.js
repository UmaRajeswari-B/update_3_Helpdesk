const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ["superadmin", "admin", "manager", "agent", "customer"],
    required: true,
    default: "customer",
  },
  department: { type: String, default: "General" },
  status: { type: String, enum: ["active", "inactive"], default: "active" },
  lastLogin: { type: Date },
  resetPasswordToken: String,
  resetPasswordExpires: Date,
});

module.exports = mongoose.model("User", userSchema);