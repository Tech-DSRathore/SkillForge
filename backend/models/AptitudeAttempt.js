const mongoose = require("mongoose");

// One finished aptitude test
const aptitudeAttemptSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    category: { type: String, required: true }, // Quantitative | Logical | Verbal | Mixed
    total: { type: Number, required: true },
    correct: { type: Number, required: true },
    score: { type: Number, required: true, min: 0, max: 100 }, // percentage
    timeTaken: { type: Number, default: 0 } // seconds
  },
  { timestamps: true }
);

aptitudeAttemptSchema.index({ student: 1, createdAt: -1 });

module.exports = mongoose.model("AptitudeAttempt", aptitudeAttemptSchema);
