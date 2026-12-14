const mongoose = require("mongoose");

// A student's saved or applied job
const applicationSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
    status: { type: String, enum: ["Saved", "Applied"], default: "Saved" },
    appliedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

// One entry per student per job
applicationSchema.index({ student: 1, job: 1 }, { unique: true });

module.exports = mongoose.model("Application", applicationSchema);
