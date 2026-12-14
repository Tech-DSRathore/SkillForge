
const express = require("express");

const Resume = require("../models/Resume");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// GET ALL RESUMES OF LOGGED-IN STUDENT
router.get("/", protect, async (req, res) => {
    try {
        const resumes = await Resume.find({
            student: req.user.id
        }).sort({ createdAt: -1 });

        res.json({
            success: true,
            count: resumes.length,
            resumes
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch resumes"
        });
    }
});

module.exports = router;
