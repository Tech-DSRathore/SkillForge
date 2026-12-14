
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Job = require("./models/Job");

const sampleJobs = [
  {
    title: "Frontend Developer Intern",
    company: "TechNova Solutions",
    location: "Mumbai",
    jobType: "Internship",
    description: "Work on responsive web applications using React, JavaScript and CSS.",
    requiredSkills: ["HTML", "CSS", "JavaScript", "React"],
    experience: "Fresher",
    salary: "₹8,000/month",
  },
  {
    title: "React Developer Intern",
    company: "WebSphere Technologies",
    location: "Remote",
    jobType: "Internship",
    description: "Build reusable React components and integrate REST APIs.",
    requiredSkills: ["React", "JavaScript", "REST API", "Git"],
    experience: "Fresher",
    salary: "₹10,000/month",
  },
  {
    title: "UI/UX Design Intern",
    company: "Creative Pixel",
    location: "Mumbai",
    jobType: "Internship",
    description: "Design user-friendly interfaces and prototypes for web applications.",
    requiredSkills: ["Figma", "Wireframing", "Prototyping", "UI Design"],
    experience: "Fresher",
    salary: "₹7,000/month",
  },
  {
    title: "Python Developer Intern",
    company: "CodeCraft Labs",
    location: "Remote",
    jobType: "Internship",
    description: "Assist in Python development and backend API integration.",
    requiredSkills: ["Python", "MongoDB", "Express", "REST API"],
    experience: "Fresher",
    salary: "₹9,000/month",
  },
  {
    title: "Software Developer Intern",
    company: "InnovateX",
    location: "Pune",
    jobType: "Internship",
    description: "Develop and test software features with a development team.",
    requiredSkills: ["JavaScript", "React", "Node.js", "MongoDB"],
    experience: "Fresher",
    salary: "₹12,000/month",
  },
];

const seedJobs = async () => {
  try {
    await connectDB();

    await Job.deleteMany({ company: { $in: sampleJobs.map(job => job.company) } });

    await Job.insertMany(sampleJobs);

    console.log("Sample jobs inserted successfully!");

  } catch (error) {
    console.error("Job seeding error:", error.message);
  } finally {
    await mongoose.connection.close();
    process.exit();
  }
};

seedJobs();
