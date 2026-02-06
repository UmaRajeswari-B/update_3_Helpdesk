const mongoose = require("mongoose");

const slaSchema = new mongoose.Schema({
  priority: {
    type: String,
    enum: ["Low", "Medium", "High"],
    required: true
  },
  responseTime: Number,
  resolutionTime: Number
});

module.exports = mongoose.model("SLA", slaSchema);
