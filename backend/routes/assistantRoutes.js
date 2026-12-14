const express = require("express");

const protect = require("../middleware/authMiddleware");
const Resume = require("../models/Resume");
const { buildSummary } = require("../utils/summary");
const { normalizeSkill } = require("../utils/skills");
const { ROLES } = require("../data/roles");
const { CATEGORIES: INTERVIEW_CATEGORIES } = require("../data/interviewQuestions");

const router = express.Router();
router.use(protect);

const QUICK_PROMPTS = [
  "How is my resume?",
  "Which skills should I learn next?",
  "Show my best job matches",
  "How do I prepare for interviews?",
  "How am I doing overall?"
];

// ---------- Built-in career guide (works without any API key) ----------
function roleGap(summary) {
  const roleTitle = summary.student?.targetRoles?.[0];
  const key =
    Object.keys(ROLES).find((k) => ROLES[k].title.toLowerCase() === String(roleTitle || "").toLowerCase()) ||
    "full-stack-developer";
  const have = new Set(summary.skillNames.map(normalizeSkill));
  const missing = ROLES[key].skills.filter((s) => !have.has(normalizeSkill(s.name)));
  const coreFirst = (a, b) => (b.type === "core") - (a.type === "core");
  return { role: ROLES[key], missing: [...missing].sort(coreFirst) };
}

async function guideReply(message, summary, studentId) {
  const text = message.toLowerCase();
  const first = summary.student?.name?.split(" ")[0] || "there";
  const has = (...words) => words.some((w) => text.includes(w));

  if (has("resume", "cv", "ats")) {
    if (!summary.resumeCount) {
      return "You haven't uploaded a resume yet. Open **Resume Analyzer** and upload a PDF. You'll get an ATS score out of 100, the skills found and a list of improvements.";
    }
    const latest = await Resume.findOne({ student: studentId, analysisStatus: "Completed" })
      .sort({ createdAt: -1 }).select("atsScore suggestions identifiedSkills").lean();
    const tips = (latest?.suggestions || []).slice(0, 3).map((s, i) => `${i + 1}. ${s}`).join("\n");
    const level = latest.atsScore >= 80 ? "strong" : latest.atsScore >= 60 ? "decent" : "below what most ATS filters accept";
    return `Your latest resume scored **${latest.atsScore}/100**, which is ${level}. I found ${latest.identifiedSkills.length} skills in it.\n\nTop things to improve:\n${tips}\n\nAfter editing, upload it again to see the new score.`;
  }

  if (has("skill", "learn", "gap", "roadmap", "improve")) {
    const { role, missing } = roleGap(summary);
    if (!missing.length) return `You already have every skill on the **${role.title}** list. Build one more project that uses them together and add it to your resume.`;
    const next = missing.slice(0, 3).map((s) => `- **${s.name}** (${s.type}) – ${s.url}`).join("\n");
    return `For **${role.title}**, you're missing ${missing.length} skill(s). Learn these next:\n${next}\n\nAfter learning a skill, add it in **Settings → Skills** so your job matches update. Open **Skill Gap Analyzer** to see the full list or choose another role.`;
  }

  if (has("job", "internship", "opportunit", "apply", "company")) {
    if (!summary.totalJobs) return "There are no jobs in the database yet. The admin can add sample jobs with `node seedJobs.js` in the backend folder.";
    const list = summary.topJobs.map((j) => `- **${j.title}** at ${j.company} – ${j.matchPercent}% match${j.missingSkills.length ? ` (missing: ${j.missingSkills.join(", ")})` : ""}`).join("\n");
    return `You match **${summary.jobMatches}** of ${summary.totalJobs} jobs (50%+ of the required skills). Your top matches:\n${list}\n\nOpen **Jobs & Internships** to save or apply.`;
  }

  if (has("interview", "hr", "question")) {
    const p = summary.preparation;
    return `You've practiced **${p.interviewPracticed} of ${p.interviewTotal}** interview questions. Topics available: ${INTERVIEW_CATEGORIES.join(", ")}.\n\nTips:\n1. Say the answer out loud before revealing the model answer.\n2. For HR questions use **STAR**: Situation, Task, Action, Result.\n3. Link every answer to a project from your resume.\n\nOpen **Interview Preparation** to continue.`;
  }

  if (has("aptitude", "quant", "reasoning", "logical", "verbal", "test")) {
    const p = summary.preparation;
    if (!p.aptitudeAttempts) return "You haven't taken an aptitude test yet. Start with a **10-question Mixed test** in **Aptitude Practice** (10 minutes). Most campus drives have an aptitude round first.";
    return `Your recent aptitude average is **${p.aptitudeAverage}%** over ${p.aptitudeAttempts} test(s). Last test: ${p.lastAptitude.category}, ${p.lastAptitude.correct}/${p.lastAptitude.total}. Aim for 70%+ consistently, and read the explanation for every wrong answer.`;
  }

  if (has("progress", "doing", "status", "overall", "summary", "dashboard")) {
    const s = summary;
    return `Here's where you stand, ${first}:\n- Resume ATS score: **${s.atsScore ?? "not uploaded"}**${s.atsScore != null ? "/100" : ""}\n- Skills known: **${s.skillsCount}**\n- Job matches: **${s.jobMatches}** of ${s.totalJobs}\n- Preparation progress: **${s.preparation.percent}%**\n- Checklist: **${s.checklistDone}/5** done\n\nNext step: ${s.checklist.find((c) => !c.done)?.label || "keep practicing and applying!"}`;
  }

  if (/\b(hi|hello|hey|namaste)\b/.test(text)) {
    return `Hi ${first}! I'm your SkillForge career assistant. Ask me about your resume, skills to learn, job matches, interviews or aptitude.`;
  }

  return "I can help with:\n- your **resume** and ATS score\n- **skills** to learn for your target role\n- **jobs** that match you\n- **interview** and **aptitude** preparation\n- your overall **progress**\n\nTry one of the buttons below.";
}

// ---------- Claude (only if ANTHROPIC_API_KEY is set) ----------
async function claudeReply(message, history, summary) {
  const context = {
    name: summary.student?.name,
    college: summary.student?.college,
    degree: summary.student?.degree,
    targetRoles: summary.student?.targetRoles,
    skills: summary.skillNames,
    atsScore: summary.atsScore,
    jobMatches: summary.jobMatches,
    topJobs: summary.topJobs,
    preparation: summary.preparation,
    checklist: summary.checklist
  };

  const messages = [
    ...history
      .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) })),
    { role: "user", content: message }
  ];
  // The API needs the conversation to start with a user message
  while (messages.length && messages[0].role !== "user") messages.shift();

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
      max_tokens: 700,
      system:
        "You are SkillForge's career assistant for Indian engineering students. Be practical, encouraging and concise (under 200 words). " +
        "Use the student's data below to personalise advice. Use **bold** for key points and short lists.\n\nStudent data: " +
        JSON.stringify(context),
      messages
    }),
    signal: AbortSignal.timeout(30000)
  });

  if (!response.ok) throw new Error(`Claude API error ${response.status}`);
  const data = await response.json();
  return data.content?.filter((c) => c.type === "text").map((c) => c.text).join("\n").trim();
}

// POST /api/assistant/chat   body: { message, history: [{role, content}] }
router.post("/chat", async (req, res) => {
  const message = String(req.body.message || "").trim().slice(0, 1000);
  if (!message) return res.status(400).json({ success: false, message: "Type a message first" });

  const history = Array.isArray(req.body.history) ? req.body.history : [];
  const summary = await buildSummary(req.user.id);

  if (process.env.ANTHROPIC_API_KEY) {
    try {
      const reply = await claudeReply(message, history, summary);
      if (reply) return res.json({ success: true, source: "ai", reply, quickPrompts: QUICK_PROMPTS });
    } catch (error) {
      console.error("Assistant AI error, using built-in guide:", error.message);
    }
  }

  const reply = await guideReply(message, summary, req.user.id);
  res.json({ success: true, source: "guide", reply, quickPrompts: QUICK_PROMPTS });
});

// GET /api/assistant/info → which mode is active
router.get("/info", (req, res) => {
  res.json({ success: true, mode: process.env.ANTHROPIC_API_KEY ? "ai" : "guide", quickPrompts: QUICK_PROMPTS });
});

module.exports = router;
