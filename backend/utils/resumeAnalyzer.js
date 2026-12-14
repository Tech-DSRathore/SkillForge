
const skillsDatabase = [
  // Programming languages
  "JavaScript",
  "Python",
  "Java",
  "C",
  "C++",
  "C#",
  "PHP",
  "TypeScript",
  "SQL",
  "HTML",
  "CSS",

  // Frameworks
  "React",
  "React.js",
  "Node.js",
  "Express",
  "Next.js",
  "Angular",
  "Vue",
  "Tailwind CSS",
  "Bootstrap",

  // Databases
  "MongoDB",
  "MySQL",
  "PostgreSQL",
  "Firebase",
  "Redis",

  // Tools
  "Git",
  "GitHub",
  "Docker",
  "AWS",
  "Azure",
  "Figma",
  "Postman",
  "VS Code",

  // AI and Data
  "Machine Learning",
  "Deep Learning",
  "Artificial Intelligence",
  "Data Analysis",
  "Pandas",
  "NumPy",
  "TensorFlow",
  "PyTorch",
  "Power BI",
  "Tableau",

  // Other technical skills
  "REST API",
  "API Development",
  "Data Structures",
  "Algorithms",
  "OOP",
  "Cloud Computing",

  // Soft skills
  "Communication",
  "Leadership",
  "Teamwork",
  "Problem Solving",
  "Project Management"
];

// =====================================
// IDENTIFY SKILLS
// =====================================

function identifySkills(text) {
  const normalizedText = text.toLowerCase();

  const identifiedSkills = skillsDatabase.filter((skill) => {
    const normalizedSkill = skill.toLowerCase();

    const escapedSkill = normalizedSkill.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const regex = new RegExp(
      `(^|[^a-z0-9+#.])${escapedSkill}(?=$|[^a-z0-9+#.])`,
      "i"
    );

    return regex.test(normalizedText);
  });

  return [...new Set(identifiedSkills)];
}

// =====================================
// ATS SCORE
// =====================================

function calculateATSScore(text, skills) {
  let score = 0;

  const normalizedText = text.toLowerCase();

  // Contact information
  const hasEmail = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(text);
  const hasPhone = /(\+?\d[\d\s()-]{8,}\d)/.test(text);

  if (hasEmail) score += 8;
  if (hasPhone) score += 7;

  // Important resume sections
  const sections = [
    "education",
    "experience",
    "projects",
    "skills",
    "certifications"
  ];

  const matchedSections = sections.filter((section) =>
    new RegExp(`\\b${section}\\b`, "i").test(normalizedText)
  );

  score += matchedSections.length * 4;

  // Identified skills
  score += Math.min(skills.length * 2, 25);

  // Experience or project information
  if (
    /\b(internship|intern|experience|employment|work experience)\b/i.test(text)
  ) {
    score += 10;
  }

  if (/\b(project|developed|implemented|built|created)\b/i.test(text)) {
    score += 10;
  }

  // Education
  if (
    /\b(bachelor|b\.tech|btech|degree|university|college|education)\b/i.test(text)
  ) {
    score += 10;
  }

  // Resume content length
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

  if (wordCount >= 200 && wordCount <= 1000) {
    score += 10;
  } else if (wordCount >= 100) {
    score += 5;
  }

  return Math.min(score, 100);
}

// =====================================
// GENERATE SUGGESTIONS
// =====================================

function generateSuggestions(text, skills, score) {
  const suggestions = [];

  const normalizedText = text.toLowerCase();

  if (!/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(text)) {
    suggestions.push(
      "Add a professional email address to your resume."
    );
  }

  if (!/(\+?\d[\d\s()-]{8,}\d)/.test(text)) {
    suggestions.push(
      "Include a contact number so recruiters can reach you."
    );
  }

  if (!/\beducation\b/i.test(normalizedText)) {
    suggestions.push(
      "Add a clearly labelled Education section."
    );
  }

  if (!/\bskills\b/i.test(normalizedText)) {
    suggestions.push(
      "Create a dedicated Technical Skills section."
    );
  }

  if (!/\bprojects?\b/i.test(normalizedText)) {
    suggestions.push(
      "Include practical projects to demonstrate your technical abilities."
    );
  }

  if (!/\bexperience\b/i.test(normalizedText)) {
    suggestions.push(
      "Add relevant internships, volunteering or practical experience."
    );
  }

  if (skills.length < 5) {
    suggestions.push(
      "Highlight relevant technical skills, programming languages and tools."
    );
  }

  if (!/\b(certifications?|courses?)\b/i.test(normalizedText)) {
    suggestions.push(
      "Consider adding relevant certifications and completed courses."
    );
  }

  if (score < 60) {
    suggestions.push(
      "Improve your resume structure and include more relevant information."
    );
  }

  if (suggestions.length === 0) {
    suggestions.push(
      "Your resume has a good basic structure. Keep your projects and achievements updated."
    );
  }

  return suggestions;
}

// =====================================
// MAIN ANALYZER
// =====================================

function analyzeResume(text) {
  const identifiedSkills = identifySkills(text);

  const atsScore = calculateATSScore(
    text,
    identifiedSkills
  );

  const suggestions = generateSuggestions(
    text,
    identifiedSkills,
    atsScore
  );

  return {
    atsScore,
    identifiedSkills,
    suggestions
  };
}

module.exports = {
  identifySkills,
  calculateATSScore,
  generateSuggestions,
  analyzeResume
};
