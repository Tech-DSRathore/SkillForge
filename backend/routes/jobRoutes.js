const express = require("express");
const mongoose = require("mongoose");

const Job = require("../models/Job");
const Application = require("../models/Application");
const protect = require("../middleware/authMiddleware");
const { getStudentSkills, matchJob } = require("../utils/skills");

const router = express.Router();

// Escape user text before using it in a RegExp (so "C++" doesn't break the search)
const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function buildFilter({ search, location, jobType }) {
  const filter = { isActive: true };

  if (search) {
    const rx = { $regex: escapeRegex(search), $options: "i" };
    filter.$or = [{ title: rx }, { company: rx }, { requiredSkills: rx }];
  }
  if (location) filter.location = { $regex: escapeRegex(location), $options: "i" };
  if (jobType) filter.jobType = jobType;

  return filter;
}

// =====================================
// PERSONALISED LIST (logged in)
// GET /api/jobs/recommended?search=&location=&jobType=&sort=match|newest
// Every job gets: matchPercent, matchedSkills, missingSkills, myStatus
// =====================================
router.get("/recommended", protect, async (req, res) => {
  const [jobs, { skillSet }, applications] = await Promise.all([
    Job.find(buildFilter(req.query)).sort({ createdAt: -1 }).lean(),
    getStudentSkills(req.user.id),
    Application.find({ student: req.user.id }).lean()
  ]);

  // HASH MAP: jobId → my status (Saved / Applied)
  const statusMap = new Map(applications.map((a) => [String(a.job), a.status]));

  const result = jobs.map((job) => ({
    ...job,
    ...matchJob(job, skillSet),
    myStatus: statusMap.get(String(job._id)) || null
  }));

  if (req.query.sort !== "newest") {
    result.sort((a, b) => b.matchPercent - a.matchPercent);
  }

  res.json({ success: true, count: result.length, skillsKnown: skillSet.size, jobs: result });
});

// =====================================
// MY SAVED / APPLIED JOBS
// GET /api/jobs/my/applications
// =====================================
router.get("/my/applications", protect, async (req, res) => {
  const applications = await Application.find({ student: req.user.id })
    .populate("job")
    .sort({ updatedAt: -1 })
    .lean();

  res.json({
    success: true,
    applications: applications.filter((a) => a.job) // skip jobs that were deleted
  });
});

// =====================================
// SAVE or APPLY
// POST /api/jobs/:id/save     → status Saved
// POST /api/jobs/:id/apply    → status Applied
// =====================================
async function setStatus(req, res, status) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid job ID" });
  }

  const job = await Job.findOne({ _id: req.params.id, isActive: true }).lean();
  if (!job) return res.status(404).json({ success: false, message: "Job not found" });

  const existing = await Application.findOne({ student: req.user.id, job: job._id });

  // Saving a job you already applied to should not "downgrade" it
  if (existing?.status === "Applied" && status === "Saved") {
    return res.json({ success: true, message: "You have already applied to this job", status: "Applied" });
  }

  await Application.findOneAndUpdate(
    { student: req.user.id, job: job._id },
    { $set: { status, appliedAt: status === "Applied" ? new Date() : null } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  res.json({
    success: true,
    status,
    message: status === "Applied"
      ? `Marked as applied: ${job.title} at ${job.company}`
      : `Saved: ${job.title}`,
    applyLink: job.applyLink || ""
  });
}

router.post("/:id/save", protect, (req, res) => setStatus(req, res, "Saved"));
router.post("/:id/apply", protect, (req, res) => setStatus(req, res, "Applied"));

// DELETE /api/jobs/:id/save  → remove from my list
router.delete("/:id/save", protect, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid job ID" });
  }
  await Application.deleteOne({ student: req.user.id, job: req.params.id });
  res.json({ success: true, message: "Removed from your list" });
});

// =====================================
// PUBLIC LIST
// GET /api/jobs?search=&location=&jobType=
// =====================================
router.get("/", async (req, res) => {
  try {
    const jobs = await Job.find(buildFilter(req.query)).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: jobs.length, jobs });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to fetch jobs", error: error.message });
  }
});

// =====================================
// ONE JOB
// GET /api/jobs/:id
// =====================================
router.get("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid job ID" });
  }
  try {
    const job = await Job.findOne({ _id: req.params.id, isActive: true });
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });
    res.status(200).json({ success: true, job });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to fetch job", error: error.message });
  }
});

module.exports = router;
