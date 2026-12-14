import { useState, useEffect } from "react";

import {
  LayoutDashboard,
  FileText,
  BriefcaseBusiness,
  Target,
  ClipboardCheck,
  Brain,
  MessageCircle,
  Settings,
  ChevronDown,
  ArrowUpRight,
  Upload,
  Sparkles,
  CheckCircle2,
  Menu,
  X,
  Code2,
  TrendingUp,
  CalendarDays,
  CircleHelp,
  LogOut,
  Search
} from "lucide-react";

import "./index.css";

import AuthPage from "./components/dashboard/AuthPage";
import ResumeAnalyzer from "./components/dashboard/ResumeAnalyzer";
import JobsPage from "./components/pages/JobsPage";
import SkillGap from "./components/pages/SkillGap";
import InterviewPrep from "./components/pages/InterviewPrep";
import AptitudePractice from "./components/pages/AptitudePractice";
import Assistant from "./components/pages/Assistant";
import SettingsPage from "./components/pages/SettingsPage";

import {
  getStudentProfile,
  getDashboard,
  logoutStudent,
  isStudentLoggedIn
} from "./services/api";

// =====================================
// NAVIGATION
// =====================================

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Resume Analyzer", icon: FileText },
  { name: "Jobs & Internships", icon: BriefcaseBusiness },
  { name: "Skill Gap Analyzer", icon: Target },
  { name: "Interview Preparation", icon: ClipboardCheck },
  { name: "Aptitude Practice", icon: Brain },
  { name: "AI Assistant", icon: MessageCircle }
];

// =====================================
// SIDEBAR
// =====================================

function Sidebar({ active, setActive, open, setOpen, student, onLogout }) {
  const initials = student?.name
    ? student.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()
    : "SF";

  const go = (page) => {
    setActive(page);
    setOpen(false);
  };

  return (
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>

      <div className="brand">
        <div className="brand-icon">
          <Code2 size={23} />
        </div>

        <div>
          <h2>SkillForge</h2>
          <span>CAREER DEVELOPMENT</span>
        </div>

        <button className="close-menu" onClick={() => setOpen(false)}>
          <X size={20} />
        </button>
      </div>

      <div className="nav-label">MENU</div>

      <nav className="navigation">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={`nav-item ${active === item.name ? "active" : ""}`}
              onClick={() => go(item.name)}
            >
              <Icon size={19} />
              <span>{item.name}</span>
              {item.name === "AI Assistant" && <span className="new-tag">AI</span>}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">

        <div className="help-card">
          <div className="help-icon">
            <CircleHelp size={20} />
          </div>
          <h4>Need some help?</h4>
          <p>Ask the assistant about your resume, skills or jobs.</p>
          <button onClick={() => go("AI Assistant")}>
            Ask AI Assistant
            <ArrowUpRight size={15} />
          </button>
        </div>

        <button
          className={`nav-item settings-item ${active === "Settings" ? "active" : ""}`}
          onClick={() => go("Settings")}
        >
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <div className="profile" onClick={() => go("Settings")} style={{ cursor: "pointer" }}>
          <div className="avatar">{initials}</div>
          <div className="profile-info">
            <strong>{student?.name || "Student"}</strong>
            <span>{student?.college || "Add your college in Settings"}</span>
          </div>
          <ChevronDown size={17} />
        </div>

        <button className="logout-button" onClick={onLogout}>
          <LogOut size={17} />
          <span>Logout</span>
        </button>

      </div>
    </aside>
  );
}

// =====================================
// STAT CARD
// =====================================

function StatCard({ title, value, description, icon: Icon, color, percent }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <div className={`stat-icon ${color}`}>
          <Icon size={20} />
        </div>
      </div>

      <h2>{value}</h2>
      <p>{description}</p>

      {percent !== undefined && (
        <div className="stat-bar">
          <div style={{ width: `${Math.min(100, percent)}%` }} />
        </div>
      )}
    </div>
  );
}

const matchClass = (p) => (p >= 70 ? "match-high" : p >= 40 ? "match-mid" : "match-low");

// =====================================
// DASHBOARD (live data from /api/dashboard)
// =====================================

function Dashboard({ student, setActive }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getDashboard().then(setData).catch((e) => setError(e.message));
  }, []);

  const studentName = student?.name?.split(" ")[0] || "Student";

  if (error) {
    return <div className="sf-error" style={{ marginTop: 30 }}>Could not load your dashboard: {error}</div>;
  }

  const d = data;
  const prep = d?.preparation;
  const nextStep = d?.checklist?.find((c) => !c.done);

  return (
    <>

      {/* WELCOME */}

      <div className="welcome-section">
        <div>
          <span className="date-label">
            <CalendarDays size={15} />
            YOUR CAREER JOURNEY
          </span>

          <h1>Welcome back, {studentName}! 👋</h1>

          <p>
            {d
              ? d.checklistDone === 5
                ? "Your checklist is complete. Keep practicing and applying!"
                : `You've completed ${d.checklistDone} of 5 steps. Next: ${nextStep?.label.toLowerCase()}.`
              : "Loading your progress…"}
          </p>
        </div>

        <button className="primary-button" onClick={() => setActive("Jobs & Internships")}>
          <Sparkles size={17} />
          Explore Opportunities
        </button>
      </div>

      {/* STATISTICS */}

      <div className="stats-grid">
        <StatCard
          title="Resume ATS Score"
          value={d?.atsScore != null ? `${d.atsScore} / 100` : "-- / 100"}
          description={
            d?.atsScore != null
              ? `From your latest of ${d.resumeCount} resume upload${d.resumeCount > 1 ? "s" : ""}`
              : "Upload your resume to get started"
          }
          icon={FileText}
          color="purple"
          percent={d?.atsScore ?? undefined}
        />

        <StatCard
          title="Job Matches"
          value={d ? d.jobMatches : "–"}
          description={
            d
              ? d.skillsCount
                ? `${d.matchThreshold}%+ skill match out of ${d.totalJobs} jobs`
                : "Add skills to discover matching jobs"
              : "Loading…"
          }
          icon={BriefcaseBusiness}
          color="blue"
        />

        <StatCard
          title="Skills Identified"
          value={d ? d.skillsCount : "–"}
          description="From your profile and latest resume"
          icon={Target}
          color="green"
        />

        <StatCard
          title="Preparation Progress"
          value={prep ? `${prep.percent}%` : "–"}
          description={
            prep
              ? `${prep.interviewPracticed}/${prep.interviewTotal} questions · aptitude avg ${prep.aptitudeAverage}%`
              : "Loading…"
          }
          icon={TrendingUp}
          color="orange"
          percent={prep?.percent}
        />
      </div>

      {/* MAIN GRID */}

      <div className="main-grid">

        {/* RESUME ANALYSIS */}

        <section className="panel resume-panel">
          <div className="panel-heading">
            <div>
              <h3>Resume Analysis</h3>
              <p>Make your resume stand out to recruiters.</p>
            </div>
            <div className="heading-icon purple">
              <FileText size={20} />
            </div>
          </div>

          <div className="upload-area">
            <div className="upload-icon">
              {d?.atsScore != null ? <CheckCircle2 size={25} /> : <Upload size={25} />}
            </div>

            {d?.atsScore != null ? (
              <>
                <h3>Latest ATS score: {d.atsScore}/100</h3>
                <p>
                  {d.atsScore >= 80
                    ? "Strong resume! Keep it updated with new projects."
                    : "Open the analyzer to see suggestions, update your resume and upload it again."}
                </p>
              </>
            ) : (
              <>
                <h3>Upload your resume</h3>
                <p>Get your ATS score, skill analysis and personalized suggestions.</p>
              </>
            )}

            <button className="primary-button" onClick={() => setActive("Resume Analyzer")}>
              <Upload size={16} />
              {d?.atsScore != null ? "Analyze Again" : "Upload Resume"}
            </button>

            <span>PDF format supported · Maximum 5 MB</span>
          </div>
        </section>

        {/* CAREER READINESS */}

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Career Readiness</h3>
              <p>Your preparation checklist.</p>
            </div>
            <div className="heading-icon green">
              <CheckCircle2 size={20} />
            </div>
          </div>

          <div className="checklist">
            {(d?.checklist || []).map((item) => (
              <button
                className={`check-item ${item.done ? "done" : ""}`}
                key={item.key}
                onClick={() => setActive(item.page)}
              >
                {item.done ? <CheckCircle2 className="done-check" /> : <div className="empty-check"></div>}
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <div className="check-footer">
            <span>{d ? d.checklistDone : 0} of 5 completed</span>
            <span>
              {d?.checklistDone === 5 ? "All done! 🎉" : d?.checklistDone ? "Keep going!" : "Get started!"}
            </span>
          </div>
        </section>

        {/* OPPORTUNITIES */}

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Recommended Opportunities</h3>
              <p>Best matches for your skills.</p>
            </div>
            <button className="text-button" onClick={() => setActive("Jobs & Internships")}>
              View all <ArrowUpRight size={15} />
            </button>
          </div>

          {d?.topJobs?.length && d.skillsCount ? (
            <div>
              {d.topJobs.map((job) => (
                <div className="dash-job" key={job._id}>
                  <div>
                    <strong>{job.title}</strong>
                    <span>{job.company} · {job.location} · {job.jobType}</span>
                  </div>
                  <span className={`match-pill ${matchClass(job.matchPercent)}`}>{job.matchPercent}% match</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <BriefcaseBusiness size={25} />
              </div>
              <h4>{d?.totalJobs ? "Add skills to see your matches" : "No opportunities yet"}</h4>
              <p>
                {d?.totalJobs
                  ? "Upload your resume or add skills in Settings to see which jobs fit you."
                  : "Jobs added to SkillForge will appear here."}
              </p>
              <button
                className="secondary-button"
                onClick={() => setActive(d?.totalJobs ? "Settings" : "Jobs & Internships")}
              >
                {d?.totalJobs ? "Add Skills" : "Explore Jobs"}
              </button>
            </div>
          )}
        </section>

        {/* PREPARATION ZONE */}

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Preparation Zone</h3>
              <p>Build your skills and get interview-ready.</p>
            </div>
            <div className="heading-icon blue">
              <Brain size={20} />
            </div>
          </div>

          <div className="prep-list">
            <button className="prep-item" onClick={() => setActive("Skill Gap Analyzer")}>
              <div className="prep-icon purple">
                <Target size={20} />
              </div>
              <div>
                <strong>Skill Gap Analyzer</strong>
                <span>See what to learn for your target role.</span>
              </div>
              <ArrowUpRight size={17} />
            </button>

            <button className="prep-item" onClick={() => setActive("Interview Preparation")}>
              <div className="prep-icon green">
                <ClipboardCheck size={20} />
              </div>
              <div>
                <strong>Interview Preparation</strong>
                <span>
                  {prep ? `${prep.interviewPracticed} of ${prep.interviewTotal} questions practiced` : "Practice technical and HR questions."}
                </span>
              </div>
              <ArrowUpRight size={17} />
            </button>

            <button className="prep-item" onClick={() => setActive("Aptitude Practice")}>
              <div className="prep-icon orange">
                <Brain size={20} />
              </div>
              <div>
                <strong>Aptitude Practice</strong>
                <span>
                  {prep?.lastAptitude
                    ? `Last test: ${prep.lastAptitude.score}% (${prep.lastAptitude.category})`
                    : "Timed quantitative, logical and verbal tests."}
                </span>
              </div>
              <ArrowUpRight size={17} />
            </button>
          </div>
        </section>

      </div>

      {/* BOTTOM BANNER */}

      <section className="bottom-banner">
        <div>
          <span className="banner-tag">
            <Sparkles size={14} /> YOUR NEXT STEP
          </span>
          <h2>{nextStep ? nextStep.label : "Build skills. Build confidence. Build your future."}</h2>
          <p>Every small step brings you closer to your dream career.</p>
        </div>

        <button className="banner-button" onClick={() => setActive(nextStep ? nextStep.page : "AI Assistant")}>
          {nextStep ? "Do it now" : "Ask the assistant"}
          <ArrowUpRight size={17} />
        </button>
      </section>

    </>
  );
}

// =====================================
// MAIN APP
// =====================================

const readProfile = (response) =>
  response?.data?.student || response?.student || response?.data || response;

function App() {
  const [student, setStudent] = useState(null);
  const [active, setActive] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);
  const [headerSearch, setHeaderSearch] = useState("");
  const [jobSearch, setJobSearch] = useState({ text: "", id: 0 });

  // =====================================
  // CHECK AUTHENTICATION
  // =====================================

  useEffect(() => {
    const checkAuthentication = async () => {
      try {
        if (!isStudentLoggedIn()) {
          setLoggedIn(false);
          return; // "finally" below still turns loading off
        }

        const response = await getStudentProfile();
        setStudent(readProfile(response));
        setLoggedIn(true);
      } catch (error) {
        console.error("Authentication error:", error);

        // Token is expired or invalid: remove it so the login page shows cleanly
        logoutStudent();
        setLoggedIn(false);
        setStudent(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuthentication();
  }, []);

  // =====================================
  // LOGIN / LOGOUT
  // =====================================

  const handleLogin = async () => {
    try {
      const response = await getStudentProfile();
      setStudent(readProfile(response));
      setLoggedIn(true);
      setActive("Dashboard");
    } catch (error) {
      console.error("Unable to load student profile:", error);
    }
  };

  const handleLogout = () => {
    logoutStudent();
    setStudent(null);
    setLoggedIn(false);
    setActive("Dashboard");
    setSidebarOpen(false);
  };

  // Header search → open Jobs page with that search
  const searchJobs = (e) => {
    e.preventDefault();
    setJobSearch({ text: headerSearch.trim(), id: Date.now() });
    setActive("Jobs & Internships");
  };

  // =====================================
  // LOADING SCREEN
  // =====================================

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-content">
          <Code2 size={35} />
          <h2>SkillForge</h2>
          <p>Preparing your dashboard...</p>
        </div>
      </div>
    );
  }

  // =====================================
  // AUTHENTICATION PAGE
  // =====================================

  if (!loggedIn) {
    return <AuthPage onLoginSuccess={handleLogin} />;
  }

  // =====================================
  // PAGE CONTENT
  // =====================================

  const renderContent = () => {
    switch (active) {
      case "Resume Analyzer":
        return <ResumeAnalyzer />;

      case "Jobs & Internships":
        return <JobsPage key={jobSearch.id} initialSearch={jobSearch.text} onGoTo={setActive} />;

      case "Skill Gap Analyzer":
        return <SkillGap onGoTo={setActive} />;

      case "Interview Preparation":
        return <InterviewPrep />;

      case "Aptitude Practice":
        return <AptitudePractice />;

      case "AI Assistant":
        return <Assistant student={student} />;

      case "Settings":
        return (
          <SettingsPage
            student={student}
            onProfileUpdated={setStudent}
            onLoggedOut={handleLogout}
          />
        );

      default:
        return <Dashboard student={student} setActive={setActive} />;
    }
  };

  // =====================================
  // MAIN LAYOUT
  // =====================================

  return (
    <div className="app-container">

      {/* MOBILE OVERLAY */}
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      <Sidebar
        active={active}
        setActive={setActive}
        open={sidebarOpen}
        setOpen={setSidebarOpen}
        student={student}
        onLogout={handleLogout}
      />

      <main className="main-content">

        {/* TOP BAR */}
        <header className="topbar">
          <div className="header-left">
            <button className="mobile-menu" onClick={() => setSidebarOpen(true)}>
              <Menu size={22} />
            </button>

            <div className="breadcrumb">
              <span>SkillForge</span>
              <span>/</span>
              <strong>{active}</strong>
            </div>
          </div>

          <div className="topbar-actions">
            <form className="search-box" onSubmit={searchJobs}>
              <Search size={17} />
              <input
                type="text"
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                placeholder="Search jobs, companies, skills…"
              />
            </form>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="page-content">
          {renderContent()}
        </div>

      </main>
    </div>
  );
}

export default App;
