// Career roles and the skills each one needs.
// core = must-have for interviews, bonus = makes you stand out.
// Each skill has a free official learning link.

const R = {
  html: { name: "HTML", url: "https://developer.mozilla.org/en-US/docs/Learn/HTML" },
  css: { name: "CSS", url: "https://developer.mozilla.org/en-US/docs/Learn/CSS" },
  javascript: { name: "JavaScript", url: "https://javascript.info/" },
  typescript: { name: "TypeScript", url: "https://www.typescriptlang.org/docs/handbook/intro.html" },
  react: { name: "React", url: "https://react.dev/learn" },
  next: { name: "Next.js", url: "https://nextjs.org/learn" },
  tailwind: { name: "Tailwind CSS", url: "https://tailwindcss.com/docs" },
  git: { name: "Git", url: "https://git-scm.com/book/en/v2" },
  restapi: { name: "REST API", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview" },
  node: { name: "Node.js", url: "https://nodejs.org/en/learn" },
  express: { name: "Express", url: "https://expressjs.com/en/starter/installing.html" },
  mongodb: { name: "MongoDB", url: "https://learn.mongodb.com/" },
  sql: { name: "SQL", url: "https://www.w3schools.com/sql/" },
  mysql: { name: "MySQL", url: "https://dev.mysql.com/doc/refman/8.0/en/tutorial.html" },
  postgresql: { name: "PostgreSQL", url: "https://www.postgresql.org/docs/current/tutorial.html" },
  docker: { name: "Docker", url: "https://docs.docker.com/get-started/" },
  aws: { name: "AWS", url: "https://aws.amazon.com/training/digital/" },
  java: { name: "Java", url: "https://dev.java/learn/" },
  python: { name: "Python", url: "https://docs.python.org/3/tutorial/" },
  dsa: { name: "Data Structures", url: "https://www.geeksforgeeks.org/data-structures/" },
  algorithms: { name: "Algorithms", url: "https://www.geeksforgeeks.org/fundamentals-of-algorithms/" },
  oop: { name: "OOP", url: "https://www.geeksforgeeks.org/introduction-of-object-oriented-programming/" },
  pandas: { name: "Pandas", url: "https://pandas.pydata.org/docs/getting_started/index.html" },
  numpy: { name: "NumPy", url: "https://numpy.org/learn/" },
  excel: { name: "Excel", url: "https://support.microsoft.com/en-us/excel" },
  powerbi: { name: "Power BI", url: "https://learn.microsoft.com/en-us/training/powerplatform/power-bi" },
  tableau: { name: "Tableau", url: "https://www.tableau.com/learn/training" },
  dataanalysis: { name: "Data Analysis", url: "https://www.kaggle.com/learn/pandas" },
  ml: { name: "Machine Learning", url: "https://www.kaggle.com/learn/intro-to-machine-learning" },
  dl: { name: "Deep Learning", url: "https://www.kaggle.com/learn/intro-to-deep-learning" },
  tensorflow: { name: "TensorFlow", url: "https://www.tensorflow.org/tutorials" },
  pytorch: { name: "PyTorch", url: "https://pytorch.org/tutorials/" },
  statistics: { name: "Statistics", url: "https://www.khanacademy.org/math/statistics-probability" },
  figma: { name: "Figma", url: "https://help.figma.com/hc/en-us/categories/360002051613" },
  communication: { name: "Communication", url: "https://www.coursera.org/learn/wharton-communication-skills" },
  problemsolving: { name: "Problem Solving", url: "https://leetcode.com/explore/" }
};

const core = (...keys) => keys.map((k) => ({ ...R[k], type: "core" }));
const bonus = (...keys) => keys.map((k) => ({ ...R[k], type: "bonus" }));

const ROLES = {
  "frontend-developer": {
    title: "Frontend Developer",
    description: "Builds the part of websites and apps that users see and click.",
    skills: [...core("html", "css", "javascript", "react", "git", "restapi"), ...bonus("typescript", "next", "tailwind", "figma")]
  },
  "backend-developer": {
    title: "Backend Developer",
    description: "Builds servers, APIs and databases behind applications.",
    skills: [...core("javascript", "node", "express", "restapi", "mongodb", "sql", "git"), ...bonus("docker", "aws", "postgresql", "typescript")]
  },
  "full-stack-developer": {
    title: "Full Stack Developer",
    description: "Works on both frontend and backend of web applications.",
    skills: [...core("html", "css", "javascript", "react", "node", "express", "mongodb", "restapi", "git"), ...bonus("typescript", "next", "docker", "sql")]
  },
  "software-engineer": {
    title: "Software Engineer (SDE)",
    description: "Solves problems with code; product and service company interviews focus on DSA.",
    skills: [...core("dsa", "algorithms", "oop", "java", "sql", "git", "problemsolving"), ...bonus("python", "javascript", "restapi", "communication")]
  },
  "data-analyst": {
    title: "Data Analyst",
    description: "Turns business data into reports, dashboards and decisions.",
    skills: [...core("sql", "excel", "python", "pandas", "dataanalysis", "statistics"), ...bonus("powerbi", "tableau", "numpy", "communication")]
  },
  "ml-engineer": {
    title: "Machine Learning Engineer",
    description: "Builds and trains models that learn from data.",
    skills: [...core("python", "numpy", "pandas", "ml", "statistics", "git"), ...bonus("dl", "tensorflow", "pytorch", "sql", "docker")]
  }
};

module.exports = { ROLES };
