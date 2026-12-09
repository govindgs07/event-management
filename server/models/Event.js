const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: ["Technical", "Cultural", "Sports", "Workshop", "Seminar", "Other"],
      default: "Other",
    },
    date: { type: Date, required: true },
    time: { type: String, default: "10:00 AM" },
    venue: { type: String, required: true },
    seats: { type: Number, required: true, min: 1 },
    image: { type: String, default: "" },
    rules: { type: [String], default: [] },
    requirements: { type: [String], default: [] },
    tools: { type: [String], default: [] },
    skills: { type: [String], default: [] },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);
