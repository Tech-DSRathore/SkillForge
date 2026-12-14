const mongoose = require("mongoose");

// One row = "this student has practiced this interview question"
const interviewProgressSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    questionId: { type: String, required: true }
  },
  { timestamps: true }
);

interviewProgressSchema.index({ student: 1, questionId: 1 }, { unique: true });

module.exports = mongoose.model("InterviewProgress", interviewProgressSchema);
