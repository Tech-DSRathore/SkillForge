
const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            select: false
        },

        college: {
            type: String,
            default: ""
        },

        degree: {
            type: String,
            default: ""
        },

        graduationYear: {
            type: Number
        },

        skills: [
            {
                name: String,
                level: {
                    type: String,
                    enum: ["Beginner", "Intermediate", "Advanced"],
                    default: "Beginner"
                }
            }
        ],

        targetRoles: [{
            type: String
        }],

        experience: {
            type: String,
            default: "Fresher"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Student", studentSchema);
