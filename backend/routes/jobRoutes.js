
const express = require("express");

const Job = require("../models/Job");

const router = express.Router();

// GET ALL JOBS AND INTERNSHIPS
router.get("/", async (req, res) => {
    try {
        const { search, type } = req.query;

        const filter = {};

        if (type) {
            filter.jobType = type;
        }

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: "i" } },
                { company: { $regex: search, $options: "i" } },
                { requiredSkills: { $regex: search, $options: "i" } }
            ];
        }

        const jobs = await Job.find(filter)
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: jobs.length,
            jobs
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch jobs"
        });
    }
});


// GET SINGLE JOB
router.get("/:id", async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found"
            });
        }

        res.json({
            success: true,
            job
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Invalid job ID"
        });
    }
});

module.exports = router;
