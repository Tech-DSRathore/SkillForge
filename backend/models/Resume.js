
const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema(
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Student",
            required: true
        },

        fileName: {
            type: String,
            required: true
        },

        fileUrl: {
            type: String,
            default: ""
        },

        atsScore: {
            type: Number,
            min: 0,
            max: 100,
            default: null
        },

        extractedText: {
            type: String,
            default: ""
        },

        identifiedSkills: [{
            type: String
        }],

        analysisStatus: {
            type: String,
            enum: ["Pending", "Processing", "Completed", "Failed"],
            default: "Pending"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Resume", resumeSchema);
