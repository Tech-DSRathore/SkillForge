const express = require("express");
const router = express.Router();

const multer = require("multer");
const { PDFParse } = require("pdf-parse");

const fs = require("fs");
const path = require("path");



const Resume = require("../models/Resume");
const authMiddleware = require("../middleware/authMiddleware");

const { analyzeResume } = require("../utils/resumeAnalyzer");

// =====================================
// UPLOAD DIRECTORY
// =====================================

const uploadDirectory = path.join(
  __dirname,
  "../uploads/resumes"
);

fs.mkdirSync(uploadDirectory, {
  recursive: true
});

// =====================================
// MULTER CONFIGURATION
// =====================================

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, uploadDirectory);
  },

  filename: (req, file, callback) => {
    const uniqueName =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      ".pdf";

    callback(null, uniqueName);
  }
});

const upload = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024
  },

  fileFilter: (req, file, callback) => {
    const isPDF =
      file.mimetype === "application/pdf" &&
      path.extname(file.originalname).toLowerCase() === ".pdf";

    if (!isPDF) {
      return callback(
        new Error("Only PDF files are allowed.")
      );
    }

    callback(null, true);
  }
});

// =====================================
// UPLOAD AND ANALYZE RESUME
// POST /api/resumes/upload
// =====================================

router.post(
  "/upload",
  authMiddleware,
  upload.single("resume"),

  async (req, res) => {
    let savedResume = null;

    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please upload a PDF resume."
        });
      }

      // Extract text from PDF

      const pdfBuffer = fs.readFileSync(
        req.file.path
      );

      // pdf-parse v2: create a parser, read the text, then free memory
      const parser = new PDFParse({ data: pdfBuffer });
      let extractedText = "";
      try {
        const pdfData = await parser.getText();
        extractedText = pdfData.text.trim();
      } catch {
        throw new Error("This file is not a readable PDF. Please upload a valid PDF resume.");
      } finally {
        await parser.destroy();
      }

      if (extractedText.length < 30) {
        throw new Error(
          "Could not extract sufficient text. Please upload a text-based PDF."
        );
      }

      // Analyze resume

      const analysis = analyzeResume(
        extractedText
      );

      // Save to MongoDB

      savedResume = await Resume.create({
        student: req.user.id,

        fileName: req.file.originalname,

        filePath: req.file.path,

        fileUrl: "",

        extractedText,

        atsScore: analysis.atsScore,

        identifiedSkills: analysis.identifiedSkills,

        suggestions: analysis.suggestions,

        analysisStatus: "Completed"
      });

      return res.status(201).json({
        success: true,
        message: "Resume uploaded and analyzed successfully.",

        resume: {
          _id: savedResume._id,
          fileName: savedResume.fileName,
          atsScore: savedResume.atsScore,
          identifiedSkills: savedResume.identifiedSkills,
          suggestions: savedResume.suggestions,
          analysisStatus: savedResume.analysisStatus,
          createdAt: savedResume.createdAt
        }
      });

    } catch (error) {
      console.error("Resume analysis error:", error);

      if (savedResume) {
        await Resume.findByIdAndDelete(savedResume._id);
      }

      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

      const isUserError =
        error.message.startsWith("This file is not") ||
        error.message.startsWith("Could not extract");

      return res.status(isUserError ? 400 : 500).json({
        success: false,
        message: error.message || "Resume analysis failed."
      });
    }
  }
);

// =====================================
// GET RESUME HISTORY
// GET /api/resumes
// =====================================

router.get(
  "/",
  authMiddleware,

  async (req, res) => {
    try {
      const resumes = await Resume.find({
        student: req.user.id
      })
        .select("-extractedText -filePath")
        .sort({ createdAt: -1 });

      res.status(200).json({
        success: true,
        resumes
      });

    } catch (error) {
      console.error("Resume history error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to fetch resume history."
      });
    }
  }
);

// =====================================
// DOWNLOAD RESUME
// GET /api/resumes/download/:id
// =====================================

router.get(
  "/download/:id",
  authMiddleware,

  async (req, res) => {
    try {
      const resume = await Resume.findOne({
        _id: req.params.id,
        student: req.user.id
      });

      if (!resume) {
        return res.status(404).json({
          success: false,
          message: "Resume not found."
        });
      }

      if (
        !resume.filePath ||
        !fs.existsSync(resume.filePath)
      ) {
        return res.status(404).json({
          success: false,
          message: "Resume file is unavailable."
        });
      }

      return res.download(
        resume.filePath,
        resume.fileName
      );

    } catch (error) {
      console.error("Resume download error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to download resume."
      });
    }
  }
);

module.exports = router;
