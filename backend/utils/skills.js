const Student = require("../models/Student");
const Resume = require("../models/Resume");

// Different spellings of the same skill → one key
// "React.js", "ReactJS", "react" → "react";  "Node.js" → "node"
const ALIASES = {
  reactjs: "react",
  nodejs: "node",
  node: "node",
  expressjs: "express",
  nextjs: "next",
  vuejs: "vue",
  js: "javascript",
  ts: "typescript",
  restapi: "restapi",
  restapis: "restapi",
  apidevelopment: "restapi",
  ml: "machinelearning",
  dl: "deeplearning",
  ai: "artificialintelligence",
  oops: "oop",
  dsa: "datastructures",
  postgres: "postgresql",
  tailwind: "tailwindcss",
  github: "git"
};

function normalizeSkill(name) {
  const key = String(name || "")
    .toLowerCase()
    .replace(/\+/g, "plus")
    .replace(/#/g, "sharp")
    .replace(/[^a-z0-9]/g, "");
  return ALIASES[key] || key;
}

// All skills of a student = profile skills ∪ skills found in their latest resume
async function getStudentSkills(studentId) {
  const [student, latestResume] = await Promise.all([
    Student.findById(studentId).lean(),
    Resume.findOne({ student: studentId, analysisStatus: "Completed" })
      .sort({ createdAt: -1 })
      .select("identifiedSkills atsScore createdAt")
      .lean()
  ]);

  const names = new Map(); // normalized key → display name (HASH MAP removes duplicates)
  (student?.skills || []).forEach((s) => s?.name && names.set(normalizeSkill(s.name), s.name));
  (latestResume?.identifiedSkills || []).forEach((s) => {
    const key = normalizeSkill(s);
    if (!names.has(key)) names.set(key, s);
  });

  return {
    student,
    latestResume,
    skillNames: [...names.values()],
    skillSet: new Set(names.keys()) // O(1) "does the student have this skill?"
  };
}

// How well does a job fit this student?
function matchJob(job, skillSet) {
  const required = job.requiredSkills || [];
  if (required.length === 0) return { matchPercent: 0, matchedSkills: [], missingSkills: [] };

  const matchedSkills = [];
  const missingSkills = [];
  required.forEach((skill) =>
    (skillSet.has(normalizeSkill(skill)) ? matchedSkills : missingSkills).push(skill)
  );

  return {
    matchPercent: Math.round((matchedSkills.length / required.length) * 100),
    matchedSkills,
    missingSkills
  };
}

module.exports = { normalizeSkill, getStudentSkills, matchJob };
