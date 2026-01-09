// models/Period.js
const mongoose = require("mongoose");

const periodSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User",
    required: true 
  },
  startDate: { type: Date, required: true },
  endDate: { type: Date },
  notes: { type: String },
  flowLevel: { type: String } // optional: light/medium/heavy
}, { timestamps: true });

module.exports = mongoose.model("Period", periodSchema);
