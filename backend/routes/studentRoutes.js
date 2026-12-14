const express = require("express");
const bcrypt = require("bcryptjs");
const fs = require("fs");

const Student = require("../models/Student");
const Resume = require("../models/Resume");
const Application = require("../models/Application");
const InterviewProgress = require("../models/InterviewProgress");
const AptitudeAttempt = require("../models/AptitudeAttempt");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

const LEVELS = ["Beginner", "Intermediate", "Advanced"];

// GET LOGGED-IN STUDENT PROFILE
router.get("/me", protect, async (req, res) => {
    const student = await Student.findById(req.user.id);

    if (!student) {
        return res.status(404).json({ success: false, message: "Student not found" });
    }

    res.json({ success: true, student });
});

// UPDATE STUDENT PROFILE
router.patch("/me", protect, async (req, res) => {
    const updates = {};
    const body = req.body;

    if (body.name !== undefined) {
        if (!String(body.name).trim()) {
            return res.status(400).json({ success: false, message: "Name cannot be empty" });
        }
        updates.name = String(body.name).trim().slice(0, 80);
    }
    ["college", "degree", "experience"].forEach((field) => {
        if (body[field] !== undefined) updates[field] = String(body[field]).trim().slice(0, 120);
    });

    if (body.graduationYear !== undefined) {
        if (body.graduationYear === "" || body.graduationYear === null) {
            updates.graduationYear = null;
        } else {
            const year = Number(body.graduationYear);
            if (!Number.isInteger(year) || year < 1990 || year > 2040) {
                return res.status(400).json({ success: false, message: "Graduation year must be between 1990 and 2040" });
            }
            updates.graduationYear = year;
        }
    }

    if (body.skills !== undefined) {
        if (!Array.isArray(body.skills)) {
            return res.status(400).json({ success: false, message: "Skills must be a list" });
        }
        // Clean, remove empty names and duplicates (case-insensitive)
        const seen = new Set();
        updates.skills = body.skills
            .map((s) => ({
                name: String(s?.name || "").trim().slice(0, 40),
                level: LEVELS.includes(s?.level) ? s.level : "Beginner"
            }))
            .filter((s) => s.name && !seen.has(s.name.toLowerCase()) && seen.add(s.name.toLowerCase()))
            .slice(0, 50);
    }

    if (body.targetRoles !== undefined) {
        if (!Array.isArray(body.targetRoles)) {
            return res.status(400).json({ success: false, message: "Target roles must be a list" });
        }
        updates.targetRoles = [...new Set(body.targetRoles.map((r) => String(r).trim()).filter(Boolean))].slice(0, 5);
    }

    const student = await Student.findByIdAndUpdate(
        req.user.id,
        { $set: updates },
        { new: true, runValidators: true }
    );

    if (!student) {
        return res.status(404).json({ success: false, message: "Student not found" });
    }

    res.json({ success: true, message: "Profile updated successfully", student });
});

// CHANGE PASSWORD
// PATCH /api/students/me/password   body: { currentPassword, newPassword }
router.patch("/me/password", protect, async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        return res.status(400).json({ success: false, message: "Enter your current and new password" });
    }
    if (String(newPassword).length < 8) {
        return res.status(400).json({ success: false, message: "New password must contain at least 8 characters" });
    }

    const student = await Student.findById(req.user.id).select("+password");
    if (!student) return res.status(404).json({ success: false, message: "Student not found" });

    if (!(await bcrypt.compare(currentPassword, student.password))) {
        return res.status(401).json({ success: false, message: "Current password is incorrect" });
    }
    if (await bcrypt.compare(newPassword, student.password)) {
        return res.status(400).json({ success: false, message: "New password must be different from the current one" });
    }

    student.password = await bcrypt.hash(newPassword, 12);
    await student.save();

    res.json({ success: true, message: "Password changed successfully" });
});

// DELETE ACCOUNT (and all the student's data)
// DELETE /api/students/me   body: { password }
router.delete("/me", protect, async (req, res) => {
    const student = await Student.findById(req.user.id).select("+password");
    if (!student) return res.status(404).json({ success: false, message: "Student not found" });

    if (!req.body?.password || !(await bcrypt.compare(req.body.password, student.password))) {
        return res.status(401).json({ success: false, message: "Password is incorrect" });
    }

    // Delete uploaded resume files from disk
    const resumes = await Resume.find({ student: student._id }).select("filePath").lean();
    resumes.forEach((r) => {
        if (r.filePath && fs.existsSync(r.filePath)) fs.unlinkSync(r.filePath);
    });

    await Promise.all([
        Resume.deleteMany({ student: student._id }),
        Application.deleteMany({ student: student._id }),
        InterviewProgress.deleteMany({ student: student._id }),
        AptitudeAttempt.deleteMany({ student: student._id })
    ]);
    await student.deleteOne();

    res.json({ success: true, message: "Your account has been deleted" });
});

module.exports = router;
