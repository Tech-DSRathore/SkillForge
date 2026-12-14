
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
  Search,
  Bell
} from "lucide-react";

import "./index.css";

import AuthPage from "./components/dashboard/AuthPage";
import ResumeAnalyzer from "./components/dashboard/ResumeAnalyzer";

import {
  getStudentProfile,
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

function Sidebar({
  active,
  setActive,
  open,
  setOpen,
  student,
  onLogout
}) {
  const initials = student?.name
    ? student.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "DS";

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

        <button
          className="close-menu"
          onClick={() => setOpen(false)}
        >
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
              className={`nav-item ${
                active === item.name ? "active" : ""
              }`}
              onClick={() => {
                setActive(item.name);
                setOpen(false);
              }}
            >
              <Icon size={19} />

              <span>{item.name}</span>

              {item.name === "AI Assistant" && (
                <span className="new-tag">AI</span>
              )}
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

          <p>
            Explore our career preparation resources.
          </p>

          <button
            onClick={() => {
              setActive("AI Assistant");
              setOpen(false);
            }}
          >
            Ask AI Assistant
            <ArrowUpRight size={15} />
          </button>
        </div>

        <button
          className={`nav-item settings-item ${
            active === "Settings" ? "active" : ""
          }`}
          onClick={() => {
            setActive("Settings");
            setOpen(false);
          }}
        >
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <div className="profile">
          <div className="avatar">
            {initials}
          </div>

          <div className="profile-info">
            <strong>
              {student?.name || "Student Name"}
            </strong>

            <span>
              {student?.college || "Engineering Student"}
            </span>
          </div>

          <ChevronDown size={17} />
        </div>

        <button
          className="logout-button"
          onClick={onLogout}
        >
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

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color
}) {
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

    </div>
  );
}

// =====================================
// DASHBOARD
// =====================================

function Dashboard({ student, setActive }) {

  const studentName =
    student?.name?.split(" ")[0] || "Student";

  const skillCount =
    student?.skills?.length || 0;

  return (
    <>

      {/* WELCOME */}

      <div className="welcome-section">

        <div>
          <span className="date-label">
            <CalendarDays size={15} />
            YOUR CAREER JOURNEY
          </span>

          <h1>
            Welcome back, {studentName}! 👋
          </h1>

          <p>
            Let's make today count. Your next opportunity
            is closer than you think.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => setActive("Jobs & Internships")}
        >
          <Sparkles size={17} />
          Explore Opportunities
        </button>

      </div>

      {/* STATISTICS */}

      <div className="stats-grid">

        <StatCard
          title="Resume ATS Score"
          value="-- / 100"
          description="Upload your resume to get started"
          icon={FileText}
          color="purple"
        />

        <StatCard
          title="Job Matches"
          value="0"
          description="Complete your profile to discover jobs"
          icon={BriefcaseBusiness}
          color="blue"
        />

        <StatCard
          title="Skills Identified"
          value={skillCount}
          description="Skills saved in your profile"
          icon={Target}
          color="green"
        />

        <StatCard
          title="Preparation Progress"
          value="0%"
          description="Start your preparation journey"
          icon={TrendingUp}
          color="orange"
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
              <Upload size={25} />
            </div>

            <h3>Upload your resume</h3>

            <p>
              Get your ATS score, skill analysis and
              personalized suggestions.
            </p>

            <button
              className="primary-button"
              onClick={() => setActive("Resume Analyzer")}
            >
              <Upload size={16} />
              Upload Resume
            </button>

            <span>
              PDF format supported · Maximum 5 MB
            </span>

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

            {[
              "Upload your resume",
              "Complete your skill profile",
              "Explore technical opportunities",
              "Practice interview questions",
              "Attempt aptitude tests"
            ].map((item, index) => (

              <div className="check-item" key={index}>
                <div className="empty-check"></div>
                <span>{item}</span>
              </div>

            ))}

          </div>

          <div className="check-footer">
            <span>0 of 5 completed</span>
            <span>Get started!</span>
          </div>

        </section>

        {/* OPPORTUNITIES */}

        <section className="panel">

          <div className="panel-heading">

            <div>
              <h3>Recommended Opportunities</h3>
              <p>Explore opportunities matching your career goals.</p>
            </div>

            <button
              className="text-button"
              onClick={() => setActive("Jobs & Internships")}
            >
              View all <ArrowUpRight size={15} />
            </button>

          </div>

          <div className="empty-state">

            <div className="empty-state-icon">
              <BriefcaseBusiness size={25} />
            </div>

            <h3>Opportunities coming soon</h3>

            <p>
              Complete your profile to discover relevant
              jobs and internships.
            </p>

            <button
              className="secondary-button"
              onClick={() => setActive("Jobs & Internships")}
            >
              Explore Jobs
            </button>

          </div>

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

          <div className="preparation-list">

            <button
              className="preparation-item"
              onClick={() => setActive("Skill Gap Analyzer")}
            >
              <div className="preparation-icon purple">
                <Target size={20} />
              </div>

              <div>
                <strong>Skill Gap Analyzer</strong>
                <span>Identify skills you need to improve.</span>
              </div>

              <ArrowUpRight size={17} />
            </button>

            <button
              className="preparation-item"
              onClick={() => setActive("Interview Preparation")}
            >
              <div className="preparation-icon green">
                <ClipboardCheck size={20} />
              </div>

              <div>
                <strong>Interview Preparation</strong>
                <span>Practice technical interview questions.</span>
              </div>

              <ArrowUpRight size={17} />
            </button>

            <button
              className="preparation-item"
              onClick={() => setActive("Aptitude Practice")}
            >
              <div className="preparation-icon orange">
                <Brain size={20} />
              </div>

              <div>
                <strong>Aptitude Practice</strong>
                <span>Improve your logical reasoning skills.</span>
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

          <h2>Build skills. Build confidence. Build your future.</h2>

          <p>
            Every small step brings you closer to your dream career.
          </p>
        </div>

        <button
          className="banner-button"
          onClick={() => setActive("AI Assistant")}
        >
          Get Started
          <ArrowUpRight size={17} />
        </button>

      </section>

    </>
  );
}

// =====================================
// MAIN APP
// =====================================

function App() {

  const [student, setStudent] = useState(null);

  const [active, setActive] = useState("Dashboard");

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [loading, setLoading] = useState(true);

  const [loggedIn, setLoggedIn] = useState(false);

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

        const profile = response?.data?.student
          || response?.data
          || response?.student
          || response;

        setStudent(profile);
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
  // LOGIN HANDLER
  // =====================================

  const handleLogin = async () => {

    try {

      const response = await getStudentProfile();

      const profile = response?.data?.student
        || response?.data
        || response?.student
        || response;

      setStudent(profile);
      setLoggedIn(true);
      setActive("Dashboard");

    } catch (error) {

      console.error("Unable to load student profile:", error);

    }

  };

  // =====================================
  // LOGOUT HANDLER
  // =====================================

  const handleLogout = async () => {

    try {

      await logoutStudent();

    } catch (error) {

      console.error("Logout error:", error);

    } finally {

      setStudent(null);
      setLoggedIn(false);
      setActive("Dashboard");
      setSidebarOpen(false);

    }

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

      case "Dashboard":
        return (
          <Dashboard
            student={student}
            setActive={setActive}
          />
        );

      case "Resume Analyzer":
        return <ResumeAnalyzer />;

      case "Jobs & Internships":
        return (
          <div className="page-placeholder">
            <BriefcaseBusiness size={35} />
            <h2>Jobs & Internships</h2>
            <p>Discover opportunities that match your skills.</p>
          </div>
        );

      case "Skill Gap Analyzer":
        return (
          <div className="page-placeholder">
            <Target size={35} />
            <h2>Skill Gap Analyzer</h2>
            <p>Identify and improve your technical skills.</p>
          </div>
        );

      case "Interview Preparation":
        return (
          <div className="page-placeholder">
            <ClipboardCheck size={35} />
            <h2>Interview Preparation</h2>
            <p>Prepare for your next technical interview.</p>
          </div>
        );

      case "Aptitude Practice":
        return (
          <div className="page-placeholder">
            <Brain size={35} />
            <h2>Aptitude Practice</h2>
            <p>Practice aptitude and logical reasoning.</p>
          </div>
        );

      case "AI Assistant":
        return (
          <div className="page-placeholder">
            <MessageCircle size={35} />
            <h2>AI Assistant</h2>
            <p>Your personal career preparation assistant.</p>
          </div>
        );

      case "Settings":
        return (
          <div className="page-placeholder">
            <Settings size={35} />
            <h2>Settings</h2>
            <p>Manage your account and preferences.</p>
          </div>
        );

      default:
        return (
          <Dashboard
            student={student}
            setActive={setActive}
          />
        );

    }

  };

  // =====================================
  // MAIN LAYOUT
  // =====================================

  return (

    <div className="app-container">

      {/* MOBILE OVERLAY */}

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}

      <Sidebar
        active={active}
        setActive={setActive}
        open={sidebarOpen}
        setOpen={setSidebarOpen}
        student={student}
        onLogout={handleLogout}
      />

      {/* MAIN CONTENT */}

      <main className="main-content">

        {/* TOP HEADER */}

        <header className="top-header">

          <div className="header-left">

            <button
              className="menu-toggle"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={22} />
            </button>

            <div className="breadcrumb">
              <span>SkillForge</span>
              <span>/</span>
              <strong>{active}</strong>
            </div>

          </div>

          <div className="header-right">

            <div className="search-box">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search anything..."
              />
            </div>

            <button className="notification-button">
              <Bell size={19} />
              <span className="notification-dot"></span>
            </button>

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
