const express = require("express");
const Event = require("../models/Event");
const Registration = require("../models/Registration");
const { protect, adminOnly } = require("../middleware/auth");
const { todayStr, dateStr } = require("../utils/date");

const router = express.Router();

// GET /api/registrations/my
router.get("/my", protect, async (req, res) => {
  try {
    const regs = await Registration.find({ user: req.user._id, status: "registered" })
      .populate("event")
      .sort({ createdAt: -1 });
    res.json(regs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/registrations/event/:eventId  (admin)
router.get("/event/:eventId", protect, adminOnly, async (req, res) => {
  try {
    const regs = await Registration.find({
      event: req.params.eventId,
      status: "registered",
    }).populate("user", "name email department");
    res.json(regs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/registrations/:eventId
router.post("/:eventId", protect, async (req, res) => {
  try {
    if (req.user.role === "admin")
      return res.status(403).json({ message: "Admin cannot register for events." });

    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });

    if (dateStr(event.date) < todayStr())
      return res.status(400).json({ message: "This event has already ended." });

    const filled = await Registration.countDocuments({
      event: event._id,
      status: "registered",
    });
    if (filled >= event.seats)
      return res.status(400).json({ message: "Seats are full." });

    let reg = await Registration.findOne({ user: req.user._id, event: event._id });
    if (reg) {
      if (reg.status === "registered")
        return res.status(400).json({ message: "You are already registered for this event." });
      reg.status = "registered";
      await reg.save();
    } else {
      reg = await Registration.create({ user: req.user._id, event: event._id });
    }
    res.status(201).json({ message: "Registration successful!", registration: reg });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/registrations/:eventId  (cancel)
router.delete("/:eventId", protect, async (req, res) => {
  try {
    const reg = await Registration.findOneAndUpdate(
      { user: req.user._id, event: req.params.eventId, status: "registered" },
      { status: "cancelled" },
      { new: true }
    );
    if (!reg) return res.status(404).json({ message: "Registration not found" });
    res.json({ message: "Registration cancelled" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
