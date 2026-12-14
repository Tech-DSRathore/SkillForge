import { useCallback, useEffect, useState } from "react";
import {
  BriefcaseBusiness, Search, MapPin, Clock, IndianRupee,
  Bookmark, BookmarkCheck, Send, CheckCircle2, X, ExternalLink
} from "lucide-react";

import "./pages.css";
import { PageHeader } from "./common";
import { levelClass } from "./levels";
import {
  getRecommendedJobs, getMyApplications, saveJob, applyJob, removeSavedJob
} from "../../services/api";

const JOB_TYPES = ["Internship", "Full-time", "Part-time", "Remote"];

export default function JobsPage({ onGoTo, initialSearch = "" }) {
  const [tab, setTab] = useState("all"); // all | saved | applied
  const [filters, setFilters] = useState({ search: initialSearch, location: "", jobType: "", sort: "match" });
  const [query, setQuery] = useState(filters); // filters used for the request (search is debounced)
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [skillsKnown, setSkillsKnown] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Wait 350 ms after typing before searching (debounce)
  useEffect(() => {
    const timer = setTimeout(() => setQuery(filters), 350);
    return () => clearTimeout(timer);
  }, [filters]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [jobRes, appRes] = await Promise.all([getRecommendedJobs(query), getMyApplications()]);
      setJobs(jobRes.jobs || []);
      setSkillsKnown(jobRes.skillsKnown || 0);
      setApplications(appRes.applications || []);
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const change = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const act = async (job, action) => {
    setBusyId(job._id);
    setMessage({ type: "", text: "" });
    try {
      if (action === "apply" && job.applyLink) {
        window.open(job.applyLink, "_blank", "noopener"); // open the company's page
      }
      const res =
        action === "save" ? await saveJob(job._id)
        : action === "apply" ? await applyJob(job._id)
        : await removeSavedJob(job._id);
      setMessage({ type: "success", text: res.message });
      await load();
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setBusyId(null);
    }
  };

  const saved = applications.filter((a) => a.status === "Saved");
  const applied = applications.filter((a) => a.status === "Applied");

  // Saved / Applied tabs show the job with its match info from the main list
  const matchById = new Map(jobs.map((j) => [j._id, j]));
  const listFor = (apps) =>
    apps.map((a) => ({ ...a.job, ...(matchById.get(a.job._id) || {}), myStatus: a.status }));

  const shown = tab === "all" ? jobs : listFor(tab === "saved" ? saved : applied);

  return (
    <div className="sf-page">
      <PageHeader
        eyebrow="OPPORTUNITIES"
        title="Jobs & Internships"
        subtitle={`Matched against the ${skillsKnown} skills from your profile and latest resume.`}
        icon={BriefcaseBusiness}
      />

      {message.text && <div className={message.type === "error" ? "sf-error" : "sf-success"}>{message.text}</div>}

      {skillsKnown === 0 && !loading && (
        <div className="sf-card sf-row">
          <span className="sf-muted">Add skills or upload your resume to see how well you match each job.</span>
          <span className="sf-spacer" />
          <button className="sf-btn outline small" onClick={() => onGoTo("Resume Analyzer")}>Upload resume</button>
          <button className="sf-btn small" onClick={() => onGoTo("Settings")}>Add skills</button>
        </div>
      )}

      <div className="sf-tabs">
        <button className={tab === "all" ? "active" : ""} onClick={() => setTab("all")}>
          All opportunities<span className="count">{jobs.length}</span>
        </button>
        <button className={tab === "saved" ? "active" : ""} onClick={() => setTab("saved")}>
          Saved<span className="count">{saved.length}</span>
        </button>
        <button className={tab === "applied" ? "active" : ""} onClick={() => setTab("applied")}>
          Applied<span className="count">{applied.length}</span>
        </button>
      </div>

      {tab === "all" && (
        <div className="job-filters">
          <div className="job-search">
            <Search size={16} />
            <input className="sf-input" name="search" value={filters.search} onChange={change}
              placeholder="Search title, company or skill" />
          </div>
          <input className="sf-input" name="location" value={filters.location} onChange={change} placeholder="Location" />
          <select className="sf-input" name="jobType" value={filters.jobType} onChange={change}>
            <option value="">All types</option>
            {JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <select className="sf-input" name="sort" value={filters.sort} onChange={change}>
            <option value="match">Best match first</option>
            <option value="newest">Newest first</option>
          </select>
        </div>
      )}

      {loading ? (
        <div className="sf-loading">Loading opportunities…</div>
      ) : shown.length === 0 ? (
        <div className="sf-card sf-empty">
          <BriefcaseBusiness size={30} />
          <div>
            {tab === "all"
              ? "No jobs found. Try other filters, or ask the admin to add jobs (node seedJobs.js)."
              : `No ${tab} jobs yet.`}
          </div>
        </div>
      ) : (
        <div className="job-list">
          {shown.map((job) => (
            <JobCard key={job._id} job={job} busy={busyId === job._id} onAct={act} />
          ))}
        </div>
      )}
    </div>
  );
}

function JobCard({ job, busy, onAct }) {
  const percent = job.matchPercent ?? 0;

  return (
    <div className="job-card">
      <div>
        <div className="sf-row" style={{ marginBottom: 6 }}>
          <span className="sf-badge grey">{job.jobType}</span>
          {job.myStatus === "Applied" && <span className="sf-badge green"><CheckCircle2 size={11} /> APPLIED</span>}
          {job.myStatus === "Saved" && <span className="sf-badge gold"><Bookmark size={11} /> SAVED</span>}
        </div>

        <h3>{job.title}</h3>

        <div className="job-company">
          <strong>{job.company}</strong>
          <span><MapPin size={13} />{job.location}</span>
          <span><Clock size={13} />{job.experience}</span>
          <span><IndianRupee size={13} />{job.salary}</span>
        </div>

        <p className="job-desc">{job.description}</p>

        <div className="sf-chips">
          {(job.matchedSkills || []).map((s) => (
            <span key={s} className="sf-chip have"><CheckCircle2 size={12} />{s}</span>
          ))}
          {(job.missingSkills || []).map((s) => (
            <span key={s} className="sf-chip missing"><X size={12} />{s}</span>
          ))}
        </div>
      </div>

      <div className="job-side">
        <div className="job-match">
          <strong>{percent}%</strong>
          <span>SKILL MATCH</span>
          <div className={`sf-progress ${levelClass(percent) === "green" ? "green" : levelClass(percent) === "gold" ? "gold" : ""}`}
            style={{ width: 130, marginTop: 6 }}>
            <div style={{ width: `${percent}%` }} />
          </div>
        </div>

        <div className="job-actions">
          {job.myStatus ? (
            <button className="sf-btn ghost small" disabled={busy} onClick={() => onAct(job, "remove")}>
              Remove
            </button>
          ) : (
            <button className="sf-btn outline small" disabled={busy} onClick={() => onAct(job, "save")}>
              <BookmarkCheck size={14} /> Save
            </button>
          )}
          {job.myStatus !== "Applied" && (
            <button className="sf-btn small" disabled={busy} onClick={() => onAct(job, "apply")}>
              {job.applyLink ? <ExternalLink size={14} /> : <Send size={14} />} Apply
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
