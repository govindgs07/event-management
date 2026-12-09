const express = require("express");
const Event = require("../models/Event");
const Registration = require("../models/Registration");
const { protect, adminOnly } = require("../middleware/auth");
const { uploadImage, removeImage } = require("../middleware/upload");
const { todayStr, dateStr } = require("../utils/date");

const router = express.Router();

// textarea text (one point per line) -> array of strings
const LIST_FIELDS = ["rules", "requirements", "tools", "skills"];
const toList = (v) =>
  (Array.isArray(v) ? v : String(v || "").split(/\r?\n/)).map((x) => String(x).trim()).filter(Boolean);
const parseLists = (body) =>
  LIST_FIELDS.forEach((f) => { if (body[f] !== undefined) body[f] = toList(body[f]); });

const PAST_MSG = "Event date cannot be in the past. Please select today or a future date.";

// a rejected request should not leave an orphan image behind
const reject = (req, res, status, message) => {
  if (req.file) removeImage(`/uploads/${req.file.filename}`);
  return res.status(status).json({ message });
};

// GET /api/events?q=hackathon&category=Technical
router.get("/", async (req, res) => {
  try {
    const { q, category } = req.query;
    const filter = {};
    if (q) filter.title = { $regex: q, $options: "i" };
    if (category && category !== "All") filter.category = category;

    const events = await Event.find(filter).sort({ date: 1 }).lean();

    const counts = await Registration.aggregate([
      { $match: { status: "registered" } },
      { $group: { _id: "$event", count: { $sum: 1 } } },
    ]);
    const map = {};
    counts.forEach((c) => (map[c._id.toString()] = c.count));

    res.json(
      events.map((e) => {
        const registered = map[e._id.toString()] || 0;
        return { ...e, registered, seatsLeft: e.seats - registered };
      })
    );
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/events/:id
router.get("/:id", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).lean();
    if (!event) return res.status(404).json({ message: "Event not found" });
    const registered = await Registration.countDocuments({
      event: event._id,
      status: "registered",
    });
    res.json({ ...event, registered, seatsLeft: event.seats - registered });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/events  (admin) - multipart/form-data with optional "image"
router.post("/", protect, adminOnly, uploadImage, async (req, res) => {
  try {
    const { date } = req.body;
    if (!date || isNaN(new Date(date)))
      return reject(req, res, 400, "Please select a valid date.");
    if (dateStr(date) < todayStr()) return reject(req, res, 400, PAST_MSG);

    parseLists(req.body);
    const event = await Event.create({
      ...req.body,
      image: req.file ? `/uploads/${req.file.filename}` : "",
      createdBy: req.user._id,
    });
    res.status(201).json(event);
  } catch (err) {
    reject(req, res, 400, err.message);
  }
});

// PUT /api/events/:id  (admin)
router.put("/:id", protect, adminOnly, uploadImage, async (req, res) => {
  try {
    const existing = await Event.findById(req.params.id);
    if (!existing) return reject(req, res, 404, "Event not found");
    parseLists(req.body);

    if (req.body.date) {
      if (isNaN(new Date(req.body.date)))
        return reject(req, res, 400, "Please select a valid date.");
      const changed = dateStr(req.body.date) !== dateStr(existing.date);
      if (changed && dateStr(req.body.date) < todayStr())
        return reject(req, res, 400, PAST_MSG);
    }

    if (req.body.seats !== undefined) {
      const registered = await Registration.countDocuments({
        event: existing._id,
        status: "registered",
      });
      if (Number(req.body.seats) < registered)
        return reject(
          req, res, 400,
          `Seats cannot be less than the ${registered} students already registered.`
        );
    }

    const oldImage = existing.image;
    const { image, ...fields } = req.body; // image sirf upload se badalti hai
    Object.assign(existing, fields);
    if (req.file) {
      existing.image = `/uploads/${req.file.filename}`;
      removeImage(oldImage);
    }
    await existing.save();
    res.json(existing);
  } catch (err) {
    reject(req, res, 400, err.message);
  }
});

// DELETE /api/events/:id  (admin)
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (event) removeImage(event.image);
    await Registration.deleteMany({ event: req.params.id });
    res.json({ message: "Event deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
