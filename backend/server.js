const express = require("express");
const cors = require("cors");
const multer = require("multer");
require("dotenv").config();

const connectDB = require("./config/db");

// Stop early with a clear message if the .env file is incomplete
const REQUIRED_ENV = ["MONGO_URI", "JWT_SECRET"];
const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
if (missing.length) {
    console.error(`Missing in backend/.env: ${missing.join(", ")}`);
    console.error("Copy backend/.env.example to backend/.env and fill in the values.");
    process.exit(1);
}

const app = express();

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json({ limit: "10mb" }));

// Home route
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to SkillForge Backend!",
        status: "Server is running successfully"
    });
});

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "SkillForge API is working!",
        timestamp: new Date()
    });
});

// API Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/students", require("./routes/studentRoutes"));
app.use("/api/jobs", require("./routes/jobRoutes"));
app.use("/api/resumes", require("./routes/resumeRoutes"));
app.use("/api/dashboard", require("./routes/dashboardRoutes"));
app.use("/api/skills", require("./routes/skillRoutes"));
app.use("/api/interview", require("./routes/interviewRoutes"));
app.use("/api/aptitude", require("./routes/aptitudeRoutes"));
app.use("/api/assistant", require("./routes/assistantRoutes"));

// Unknown API route → JSON 404 (instead of an HTML page)
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });
});

// Error handler → always JSON, so the frontend can show the message
app.use((err, req, res, next) => {
    // Upload errors (e.g. file larger than 5 MB)
    if (err instanceof multer.MulterError) {
        const message = err.code === "LIMIT_FILE_SIZE"
            ? "File size cannot exceed 5 MB."
            : err.message;
        return res.status(400).json({ success: false, message });
    }

    // Wrong file type (thrown by the PDF file filter)
    if (err.message === "Only PDF files are allowed.") {
        return res.status(400).json({ success: false, message: err.message });
    }

    // Invalid MongoDB id, e.g. /api/jobs/abc
    if (err.name === "CastError") {
        return res.status(400).json({ success: false, message: "Invalid ID" });
    }

    console.error(err);
    res.status(err.status || 500).json({
        success: false,
        message: process.env.NODE_ENV === "production"
            ? "Something went wrong on the server"
            : err.message
    });
});

// Start server only after MongoDB connects
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`SkillForge Backend running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Backend startup failed:", error);
        process.exit(1);
    }
};

startServer();
