const express = require("express");

const protect = require("../middleware/authMiddleware");
const AptitudeAttempt = require("../models/AptitudeAttempt");
const { QUESTIONS, CATEGORIES } = require("../data/aptitudeQuestions");

const router = express.Router();
router.use(protect);

const BY_ID = new Map(QUESTIONS.map((q) => [q.id, q])); // HASH MAP: id → question

// Fisher–Yates shuffle: every order is equally likely, O(n)
function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// GET /api/aptitude/test?category=Logical&count=10
// Returns questions WITHOUT answers
router.get("/test", (req, res) => {
  const category = CATEGORIES.includes(req.query.category) ? req.query.category : "Mixed";
  const pool = category === "Mixed" ? QUESTIONS : QUESTIONS.filter((q) => q.category === category);
  const count = Math.min(Math.max(parseInt(req.query.count, 10) || 10, 5), pool.length);

  const questions = shuffle(pool)
    .slice(0, count)
    .map(({ id, category: c, question, options }) => ({ id, category: c, question, options }));

  res.json({ success: true, category, timeLimit: count * 60, questions }); // 1 minute per question
});

// POST /api/aptitude/submit   body: { category, questionIds: [...], answers: { id: optionIndex }, timeTaken }
router.post("/submit", async (req, res) => {
  const { questionIds, answers = {}, timeTaken = 0 } = req.body;
  const category = CATEGORIES.includes(req.body.category) ? req.body.category : "Mixed";

  if (!Array.isArray(questionIds) || questionIds.length < 1 || questionIds.length > QUESTIONS.length) {
    return res.status(400).json({ success: false, message: "Invalid test" });
  }
  const ids = [...new Set(questionIds)];
  if (ids.some((id) => !BY_ID.has(id))) {
    return res.status(400).json({ success: false, message: "Unknown question in test" });
  }

  // Grade on the server (the browser never had the answers)
  const review = ids.map((id) => {
    const q = BY_ID.get(id);
    const chosen = Number.isInteger(answers[id]) ? answers[id] : null;
    return {
      id,
      question: q.question,
      options: q.options,
      chosen,
      answer: q.answer,
      correct: chosen === q.answer,
      explanation: q.explanation
    };
  });

  const correct = review.filter((r) => r.correct).length;
  const score = Math.round((correct / ids.length) * 100);

  const attempt = await AptitudeAttempt.create({
    student: req.user.id,
    category,
    total: ids.length,
    correct,
    score,
    timeTaken: Math.max(0, Math.round(Number(timeTaken) || 0))
  });

  res.status(201).json({ success: true, attempt, review });
});

// GET /api/aptitude/history
router.get("/history", async (req, res) => {
  const attempts = await AptitudeAttempt.find({ student: req.user.id }).sort({ createdAt: -1 }).limit(20).lean();

  const best = {};
  attempts.forEach((a) => {
    best[a.category] = Math.max(best[a.category] || 0, a.score);
  });

  res.json({ success: true, categories: CATEGORIES, attempts, best });
});

module.exports = router;
