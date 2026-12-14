# SkillForge

A career-development dashboard for students: sign up, upload a PDF resume, and get an **ATS score**, the **skills found** in it and **improvement suggestions**. Job listings are stored in MongoDB.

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

## How the ATS score works
`backend/utils/resumeAnalyzer.js` scores out of 100: contact details (15), standard sections (20), recognised skills (up to 25), experience (10), projects (10), education (10) and length (10). Skills are matched with word-boundary regular expressions so that, for example, "Java" is not found inside "JavaScript".

## Roadmap
Jobs page UI · Skill-gap analyzer · Interview preparation · Aptitude practice · AI assistant
