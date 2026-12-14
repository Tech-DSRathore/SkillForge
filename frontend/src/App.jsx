
import { useState } from "react";
import {
  LayoutDashboard,
  FileText,
  BriefcaseBusiness,
  Target,
  ClipboardCheck,
  Brain,
  MessageCircle,
  Settings,
  Bell,
  Search,
  ChevronDown,
  ArrowUpRight,
  Upload,
  Sparkles,
  Clock3,
  CheckCircle2,
  Menu,
  X,
  Code2,
  TrendingUp,
  CalendarDays,
  CircleHelp,
} from "lucide-react";
import "./index.css";
import BackendStatus from "./BackendStatus";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Resume Analyzer", icon: FileText },
  { name: "Jobs & Internships", icon: BriefcaseBusiness },
  { name: "Skill Gap Analyzer", icon: Target },
  { name: "Interview Preparation", icon: ClipboardCheck },
  { name: "Aptitude Practice", icon: Brain },
  { name: "AI Assistant", icon: MessageCircle },
];

function Sidebar({ active, setActive, open, setOpen }) {
  return (
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
      <div className="brand">
        <div className="brand-icon"><Code2 size={23} /></div>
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
          <div className="help-icon"><CircleHelp size={20} /></div>
          <h4>Need some help?</h4>
          <p>Explore our career preparation resources.</p>
          <button onClick={() => setActive("AI Assistant")}>
            Ask AI Assistant <ArrowUpRight size={15} />
          </button>
        </div>

        <button className="nav-item settings-item"
          onClick={() => setActive("Settings")}>
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <div className="profile">
          <div className="avatar">DS</div>
          <div className="profile-info">
            <strong>Student Name</strong>
            <span>Engineering Student</span>
          </div>
          <ChevronDown size={17} />
          <BackendStatus />
        </div>
      </div>
    </aside>
  );
}

function StatCard({ title, value, description, icon: Icon, color }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <div className={`stat-icon ${color}`}><Icon size={20} /></div>
      </div>
      <h2>{value}</h2>
      <p>{description}</p>
    </div>
  );
}

function Dashboard() {
  return (
    <>
      <div className="welcome-section">
        <div>
          <span className="date-label"><CalendarDays size={15} /> YOUR CAREER JOURNEY</span>
          <h1>Welcome back, Student! <span>👋</span></h1>
          <p>Let's make today count. Your next opportunity is closer than you think.</p>
        </div>
        <button className="primary-button">
          <Sparkles size={17} /> Explore Opportunities
        </button>
      </div>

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
          value="0"
          description="Your skills will appear here"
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

      <div className="main-grid">
        <section className="panel resume-panel">
          <div className="panel-heading">
            <div>
              <h3>Resume Analysis</h3>
              <p>Make your resume stand out to recruiters.</p>
            </div>
            <div className="heading-icon purple"><FileText size={20} /></div>
          </div>

          <div className="upload-area">
            <div className="upload-icon"><Upload size={25} /></div>
            <h3>Upload your resume</h3>
            <p>Get your ATS score, skill analysis and personalized suggestions.</p>
            <button className="primary-button">
              <Upload size={16} /> Upload Resume
            </button>
            <span>PDF format supported · Maximum 5 MB</span>
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Career Readiness</h3>
              <p>Your preparation checklist.</p>
            </div>
            <div className="heading-icon green"><CheckCircle2 size={20} /></div>
          </div>

          <div className="checklist">
            {[
              "Upload your resume",
              "Complete your skill profile",
              "Explore technical opportunities",
              "Practice interview questions",
              "Attempt aptitude tests",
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

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Recommended Opportunities</h3>
              <p>Technical roles matched to your interests.</p>
            </div>
            <div className="heading-icon blue"><BriefcaseBusiness size={20} /></div>
          </div>
          <div className="empty-state">
            <div className="empty-icon"><BriefcaseBusiness size={25} /></div>
            <h4>No recommendations yet</h4>
            <p>Upload your resume to discover relevant internships and jobs.</p>
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Preparation Zone</h3>
              <p>Build your technical confidence.</p>
            </div>
            <div className="heading-icon orange"><Brain size={20} /></div>
          </div>

          <div className="prep-list">
            <div className="prep-item">
              <div className="prep-icon purple"><Brain size={19} /></div>
              <div>
                <strong>Aptitude Practice</strong>
                <span>Quantitative & logical reasoning</span>
              </div>
              <ArrowUpRight size={17} />
            </div>
            <div className="prep-item">
              <div className="prep-icon blue"><ClipboardCheck size={19} /></div>
              <div>
                <strong>Interview Preparation</strong>
                <span>Technical & HR interview questions</span>
              </div>
              <ArrowUpRight size={17} />
            </div>
            <div className="prep-item">
              <div className="prep-icon green"><MessageCircle size={19} /></div>
              <div>
                <strong>AI Career Assistant</strong>
                <span>Get answers to your career doubts</span>
              </div>
              <ArrowUpRight size={17} />
            </div>
          </div>
        </section>
      </div>

      <div className="bottom-banner">
        <div className="banner-icon"><Sparkles size={24} /></div>
        <div>
          <h3>Your career journey starts here.</h3>
          <p>Analyze your resume, identify skill gaps and prepare for your dream technical role.</p>
        </div>
        <div className="banner-decoration">SKILLFORGE</div>
      </div>
    </>
  );
}

function App() {
  const [active, setActive] = useState("Dashboard");
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar
        active={active}
        setActive={setActive}
        open={menuOpen}
        setOpen={setMenuOpen}
      />

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMenuOpen(true)}>
            <Menu size={22} />
          </button>

          <div className="breadcrumb">
            <span>SkillForge</span>
            <span>/</span>
            <strong>{active}</strong>
          </div>

          <div className="topbar-actions">
            <div className="search-box">
              <Search size={17} />
              <input placeholder="Search anything..." />
              <span>⌘ K</span>
            </div>
            <button className="notification-button">
              <Bell size={19} />
              <span></span>
            </button>
            <div className="top-avatar">DS</div>
          </div>
        </header>

        <div className="page-content">
          {active === "Dashboard" ? (
            <Dashboard />
          ) : (
            <div className="coming-page">
              <div className="coming-icon"><Sparkles size={30} /></div>
              <span>SKILLFORGE MODULE</span>
              <h1>{active}</h1>
              <p>This module will be developed in the upcoming steps. Your dashboard is ready!</p>
              <button className="primary-button" onClick={() => setActive("Dashboard")}>
                Back to Dashboard
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
