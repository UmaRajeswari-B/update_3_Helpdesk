const express = require("express");
const router = express.Router();
const Ticket = require("../models/Ticket");
const upload = require("../middleware/upload");
// 👈 ADD THIS

// =====================
// Create Ticket
// =====================
router.post("/", async (req, res) => {
  const ticket = new Ticket(req.body);
  await ticket.save();
  if (ticket.priority === "High") {
    setTimeout(async () => {
      ticket.slaBreached = true;
      ticket.escalatedTo = "Admin";
      await ticket.save();
    }, 60000); // 1 minute for testing
  }
  res.status(201).json(ticket);
});

// =====================
// Get All Tickets
// =====================
router.get("/", async (req, res) => {
  const tickets = await Ticket.find()
    .populate("createdBy", "name email")
    .populate("assignedTo", "name");
  res.json(tickets);
});

// =====================
// Update Status
// =====================
router.put("/:id", async (req, res) => {
  const updated = await Ticket.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );
  res.json(updated);
});

// =====================
// 🔥 ATTACHMENT UPLOAD (NEW)
// =====================
router.post(
  "/:id/attachment",
  upload.single("attachment"),
  async (req, res) => {
    try {
      const ticket = await Ticket.findById(req.params.id);

      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }

      ticket.attachment = req.file.filename;
      await ticket.save();

      res.json({
        message: "File uploaded successfully",
        attachment: req.file.filename
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

module.exports = router;
