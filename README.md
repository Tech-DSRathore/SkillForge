# SkillForge

A career-development platform for engineering students.

| Feature | What it does |
|---|---|
| **Dashboard** | Live ATS score, job matches, skills count, preparation progress and a 5-step readiness checklist |
| **Resume Analyzer** | Upload a PDF → ATS score out of 100, skills found, suggestions, history |
| **Jobs & Internships** | Every job shows your **skill match %** (matched / missing skills); search, filter, save and apply |
| **Skill Gap Analyzer** | Pick a role (Frontend, Backend, Full Stack, SDE, Data Analyst, ML) → readiness %, missing skills and a learning plan with free resources |
| **Interview Preparation** | 36 questions in 6 topics (JS, React, Node, DB, OOP & DSA, HR) with model answers and progress tracking |
| **Aptitude Practice** | Timed MCQ tests (Quantitative, Logical, Verbal); graded on the server, with explanations and history |
| **AI Assistant** | Career chat that answers from your own data; uses Claude if `ANTHROPIC_API_KEY` is set, otherwise a built-in guide |
| **Settings** | Profile, skills with levels, target roles, change password, delete account |

**Stack:** React 19 + Vite (frontend) · Node.js + Express 5 + MongoDB/Mongoose (backend) · JWT auth · Multer + pdf-parse for resume reading

```
SkillForge/
├── backend/    Express API  → http://localhost:5000
└── frontend/   React app    → http://localhost:5173
```

## Requirements
- Node.js 22 or newer (`node -v`)
- A MongoDB Atlas cluster (free tier is fine)

## 1. Backend
```bash
cd backend
npm install
copy .env.example .env      # Windows   (Mac/Linux: cp .env.example .env)
```
Open `backend/.env` and fill in `MONGO_URI` and `JWT_SECRET`. Then:
```bash
npm run dev                 # starts with nodemon
node seedJobs.js            # optional: adds 5 sample jobs
```
Check: http://localhost:5000/api/health → `{"success":true,...}`

## 2. Frontend (second terminal)
```bash
cd frontend
npm install
copy .env.example .env      # optional, defaults to http://localhost:5000
npm run dev
```
Open http://localhost:5173 → Register → Resume Analyzer → upload a PDF.

## API
| Method | Route | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | – | Create account (password ≥ 8 chars) |
| POST | `/api/auth/login` | – | Log in, returns a JWT |
| GET / PATCH | `/api/students/me` | ✔ | Read / update own profile |
| GET | `/api/jobs?search=&location=&jobType=` | – | List active jobs |
| GET | `/api/jobs/:id` | – | One job |
| POST | `/api/resumes/upload` | ✔ | Upload PDF (field `resume`, max 5 MB) → ATS analysis |
| GET | `/api/resumes` | ✔ | My resume history |
| GET | `/api/resumes/download/:id` | ✔ | Download my uploaded resume |
| GET | `/api/dashboard` | ✔ | All dashboard numbers in one request |
| GET | `/api/jobs/recommended` | ✔ | Jobs with match %, sorted by best match |
| POST / DELETE | `/api/jobs/:id/save`, `POST /api/jobs/:id/apply` | ✔ | Save / apply / remove |
| GET | `/api/jobs/my/applications` | ✔ | My saved and applied jobs |
| GET | `/api/skills/roles`, `/api/skills/gap?role=` | ✔ | Roles and skill-gap analysis |
| GET / POST / DELETE | `/api/interview/questions`, `/api/interview/:id/practiced` | ✔ | Questions and progress |
| GET / POST | `/api/aptitude/test`, `/api/aptitude/submit`, `/api/aptitude/history` | ✔ | Tests (answers hidden until submit) |
| POST | `/api/assistant/chat` | ✔ | Career assistant |
| PATCH / DELETE | `/api/students/me/password`, `/api/students/me` | ✔ | Change password, delete account |

## How the ATS score works
`backend/utils/resumeAnalyzer.js` scores out of 100: contact details (15), standard sections (20), recognised skills (up to 25), experience (10), projects (10), education (10) and length (10). Skills are matched with word-boundary regular expressions so that, for example, "Java" is not found inside "JavaScript".

## Design notes (DSA used)
- **Hash sets/maps** for O(1) skill matching (`utils/skills.js` normalises "React.js", "ReactJS" → `react`)
- **Fisher–Yates shuffle** for random aptitude tests; answers are graded on the server so they can't be seen in the browser
- **Debounced search** on the Jobs page (waits 350 ms after typing)
- Weighted readiness score: core skills count double
