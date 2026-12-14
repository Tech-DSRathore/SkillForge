const express = require("express");

const protect = require("../middleware/authMiddleware");
const { ROLES } = require("../data/roles");
const { getStudentSkills, normalizeSkill } = require("../utils/skills");

const router = express.Router();
router.use(protect);

// GET /api/skills/roles  — list of career roles for the dropdown
router.get("/roles", (req, res) => {
  res.json({
    success: true,
    roles: Object.entries(ROLES).map(([key, r]) => ({
      key,
      title: r.title,
      description: r.description,
      skillCount: r.skills.length
    }))
  });
});

// Find a role by key ("frontend-developer") or by title ("Frontend Developer")
function findRoleKey(value) {
  if (!value) return null;
  if (ROLES[value]) return value;
  const wanted = String(value).toLowerCase();
  return Object.keys(ROLES).find((k) => ROLES[k].title.toLowerCase() === wanted) || null;
}

// GET /api/skills/gap?role=frontend-developer
// If no role is given, the student's first target role is used (or Full Stack Developer)
router.get("/gap", async (req, res) => {
  const { student, skillNames, skillSet, latestResume } = await getStudentSkills(req.user.id);

  const roleKey =
    findRoleKey(req.query.role) ||
    findRoleKey(student?.targetRoles?.[0]) ||
    "full-stack-developer";
  const role = ROLES[roleKey];

  const have = [];
  const missing = [];
  role.skills.forEach((skill) =>
    (skillSet.has(normalizeSkill(skill.name)) ? have : missing).push(skill)
  );

  // Readiness: core skills count double
  const weight = (s) => (s.type === "core" ? 2 : 1);
  const totalWeight = role.skills.reduce((sum, s) => sum + weight(s), 0);
  const haveWeight = have.reduce((sum, s) => sum + weight(s), 0);
  const readiness = Math.round((haveWeight / totalWeight) * 100);

  // Learning plan: core skills first
  const learningPlan = [...missing].sort((a, b) => weight(b) - weight(a));

  res.json({
    success: true,
    role: { key: roleKey, title: role.title, description: role.description },
    readiness,
    have,
    missing: learningPlan,
    coreMissing: learningPlan.filter((s) => s.type === "core").length,
    yourSkills: skillNames,
    resumeUsed: !!latestResume
  });
});

module.exports = router;
