const express = require("express");

const protect = require("../middleware/authMiddleware");
const { buildSummary, MATCH_THRESHOLD } = require("../utils/summary");

const router = express.Router();

// GET /api/dashboard  — all numbers for the dashboard in one request
router.get("/", protect, async (req, res) => {
  const summary = await buildSummary(req.user.id);
  if (!summary.student) {
    return res.status(404).json({ success: false, message: "Student not found" });
  }

  const { student, ...data } = summary; // don't send the whole profile again
  res.json({ success: true, matchThreshold: MATCH_THRESHOLD, ...data });
});

module.exports = router;
