const express = require("express");

const protect = require("../middleware/authMiddleware");
const InterviewProgress = require("../models/InterviewProgress");
const { QUESTIONS, CATEGORIES } = require("../data/interviewQuestions");

const router = express.Router();
router.use(protect);

const QUESTION_IDS = new Set(QUESTIONS.map((q) => q.id)); // HASH SET for O(1) checks

// GET /api/interview/questions?category=React
router.get("/questions", async (req, res) => {
  const { category } = req.query;
  const list = category ? QUESTIONS.filter((q) => q.category === category) : QUESTIONS;

  const done = await InterviewProgress.find({ student: req.user.id }).select("questionId").lean();
  const doneSet = new Set(done.map((d) => d.questionId));

  // Progress per category
  const stats = CATEGORIES.map((c) => {
    const inCat = QUESTIONS.filter((q) => q.category === c);
    return { category: c, total: inCat.length, practiced: inCat.filter((q) => doneSet.has(q.id)).length };
  });

  res.json({
    success: true,
    categories: CATEGORIES,
    stats,
    practicedTotal: [...doneSet].filter((id) => QUESTION_IDS.has(id)).length,
    total: QUESTIONS.length,
    questions: list.map((q) => ({ ...q, practiced: doneSet.has(q.id) }))
  });
});

// POST /api/interview/:questionId/practiced  → mark as practiced
router.post("/:questionId/practiced", async (req, res) => {
  const { questionId } = req.params;
  if (!QUESTION_IDS.has(questionId)) {
    return res.status(404).json({ success: false, message: "Question not found" });
  }
  await InterviewProgress.updateOne(
    { student: req.user.id, questionId },
    { $setOnInsert: { student: req.user.id, questionId } },
    { upsert: true }
  );
  res.json({ success: true, practiced: true });
});

// DELETE /api/interview/:questionId/practiced  → unmark
router.delete("/:questionId/practiced", async (req, res) => {
  await InterviewProgress.deleteOne({ student: req.user.id, questionId: req.params.questionId });
  res.json({ success: true, practiced: false });
});

module.exports = router;
