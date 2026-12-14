
const express = require("express");

const Student = require("../models/Student");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// GET LOGGED-IN STUDENT PROFILE
router.get("/me", protect, async (req, res) => {
    try {
        const student = await Student.findById(req.user.id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        res.json({
            success: true,
            student
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch student"
        });
    }
});


// UPDATE STUDENT PROFILE
router.patch("/me", protect, async (req, res) => {
    try {
        const allowedFields = [
            "name",
            "college",
            "degree",
            "graduationYear",
            "skills",
            "targetRoles",
            "experience"
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        const student = await Student.findByIdAndUpdate(
            req.user.id,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        res.json({
            success: true,
            message: "Profile updated successfully",
            student
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Profile update failed"
        });
    }
});

module.exports = router;
