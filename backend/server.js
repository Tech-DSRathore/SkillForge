
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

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
app.use("/api/jobs", require("./routes/jobRoutes"));

console.log("🔥 RESUME API MOUNTED");

app.get("/api/resumes/test", (req, res) => {
    res.json({
        success: true,
        message: "Resume routes are working!"
    });
});

// Start server only after MongoDB connects
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`SkillForge Backend running on port ${PORT}`);
            console.log("Resume routes registered at /api/resumes");
        });
    } catch (error) {
        console.error("Backend startup failed:", error);
        process.exit(1);
    }
};

startServer();
