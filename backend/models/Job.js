
const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true
        },

        company: {
            type: String,
            required: true
        },

        location: {
            type: String,
            default: "Not specified"
        },

        jobType: {
            type: String,
            enum: ["Internship", "Full-time", "Part-time"],
            default: "Internship"
        },

        description: {
            type: String,
            default: ""
        },

        requiredSkills: [{
            type: String
        }],

        experience: {
            type: String,
            default: "Fresher"
        },

        applicationLink: {
            type: String,
            default: ""
        },

        deadline: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Job", jobSchema);
