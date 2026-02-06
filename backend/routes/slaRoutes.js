const express = require("express");
const SLA = require("../models/SLA");

const router = express.Router();

// Create SLA rule
router.post("/create", async (req, res) => {
  try {
    const sla = await SLA.create(req.body);
    res.json(sla);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all SLA rules
router.get("/", async (req, res) => {
  try {
    const sla = await SLA.find();
    res.json(sla);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
