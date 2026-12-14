const Job = require("../models/Job");
const Resume = require("../models/Resume");
const Application = require("../models/Application");
const InterviewProgress = require("../models/InterviewProgress");
const AptitudeAttempt = require("../models/AptitudeAttempt");
const { getStudentSkills, matchJob } = require("./skills");
const { QUESTIONS: INTERVIEW_QUESTIONS } = require("../data/interviewQuestions");

const MATCH_THRESHOLD = 50; // a job "matches" when you have at least half its skills

// Everything the dashboard (and the assistant) needs, in one place
async function buildSummary(studentId) {
  const [{ student, latestResume, skillNames, skillSet }, jobs, resumeCount, applications, practiced, attempts] =
    await Promise.all([
      getStudentSkills(studentId),
      Job.find({ isActive: true }).lean(),
      Resume.countDocuments({ student: studentId }),
      Application.find({ student: studentId }).lean(),
      InterviewProgress.countDocuments({ student: studentId }),
      AptitudeAttempt.find({ student: studentId }).sort({ createdAt: -1 }).limit(5).lean()
    ]);

  // Job matching
  const matched = jobs
    .map((job) => ({ job, ...matchJob(job, skillSet) }))
    .sort((a, b) => b.matchPercent - a.matchPercent);
  const jobMatches = matched.filter((m) => m.matchPercent >= MATCH_THRESHOLD).length;

  // Preparation progress = half interview coverage + half recent aptitude average
  const interviewTotal = INTERVIEW_QUESTIONS.length;
  const interviewPercent = Math.round((Math.min(practiced, interviewTotal) / interviewTotal) * 100);
  const aptitudeAverage = attempts.length
    ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length)
    : 0;
  const preparationPercent = Math.round(interviewPercent * 0.5 + aptitudeAverage * 0.5);

  // Profile is "complete" when the main fields are filled
  const profileChecks = {
    college: !!student?.college,
    degree: !!student?.degree,
    graduationYear: !!student?.graduationYear,
    skills: (student?.skills?.length || 0) >= 3,
    targetRoles: (student?.targetRoles?.length || 0) >= 1
  };
  const profileComplete = Object.values(profileChecks).every(Boolean);

  const checklist = [
    { key: "resume", label: "Upload your resume", done: resumeCount > 0, page: "Resume Analyzer" },
    { key: "profile", label: "Complete your skill profile", done: profileComplete, page: "Settings" },
    { key: "jobs", label: "Save or apply to an opportunity", done: applications.length > 0, page: "Jobs & Internships" },
    { key: "interview", label: "Practice 5 interview questions", done: practiced >= 5, page: "Interview Preparation" },
    { key: "aptitude", label: "Attempt an aptitude test", done: attempts.length > 0, page: "Aptitude Practice" }
  ];

  return {
    student,
    atsScore: latestResume?.atsScore ?? null,
    resumeCount,
    skillNames,
    skillsCount: skillNames.length,
    jobMatches,
    totalJobs: jobs.length,
    topJobs: matched.slice(0, 3).map((m) => ({
      _id: m.job._id,
      title: m.job.title,
      company: m.job.company,
      location: m.job.location,
      jobType: m.job.jobType,
      matchPercent: m.matchPercent,
      missingSkills: m.missingSkills
    })),
    applications: {
      saved: applications.filter((a) => a.status === "Saved").length,
      applied: applications.filter((a) => a.status === "Applied").length
    },
    preparation: {
      percent: preparationPercent,
      interviewPracticed: practiced,
      interviewTotal,
      interviewPercent,
      aptitudeAttempts: attempts.length,
      aptitudeAverage,
      lastAptitude: attempts[0] || null
    },
    profileChecks,
    checklist,
    checklistDone: checklist.filter((c) => c.done).length
  };
}

module.exports = { buildSummary, MATCH_THRESHOLD };
