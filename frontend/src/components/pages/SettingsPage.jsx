import { useEffect, useState } from "react";
import { Settings, Plus, X, Save, KeyRound, Trash2, User } from "lucide-react";

import "./pages.css";
import { PageHeader } from "./common";
import {
  updateStudentProfile, changePassword, deleteAccount, getRoles, logoutStudent
} from "../../services/api";

const LEVELS = ["Beginner", "Intermediate", "Advanced"];

export default function SettingsPage({ student, onProfileUpdated, onLoggedOut }) {
  const [form, setForm] = useState({
    name: student?.name || "",
    college: student?.college || "",
    degree: student?.degree || "",
    graduationYear: student?.graduationYear || "",
    experience: student?.experience || ""
  });
  const [skills, setSkills] = useState(student?.skills || []);
  const [newSkill, setNewSkill] = useState({ name: "", level: "Beginner" });
  const [targetRoles, setTargetRoles] = useState(student?.targetRoles || []);
  const [roles, setRoles] = useState([]);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [pwMsg, setPwMsg] = useState({ type: "", text: "" });

  const [deletePw, setDeletePw] = useState("");
  const [delMsg, setDelMsg] = useState("");

  useEffect(() => {
    getRoles().then((r) => setRoles(r.roles || [])).catch(() => {});
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const addSkill = () => {
    const name = newSkill.name.trim();
    if (!name) return;
    if (skills.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
      setMsg({ type: "error", text: `${name} is already in your skills` });
      return;
    }
    setSkills([...skills, { name, level: newSkill.level }]);
    setNewSkill({ name: "", level: "Beginner" });
  };

  const toggleRole = (title) =>
    setTargetRoles(targetRoles.includes(title)
      ? targetRoles.filter((r) => r !== title)
      : [...targetRoles, title].slice(0, 5));

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: "", text: "" });
    try {
      const res = await updateStudentProfile({ ...form, skills, targetRoles });
      onProfileUpdated(res.student);
      setSkills(res.student.skills || []);
      setMsg({ type: "success", text: "Profile saved. Your job matches and skill gap are updated." });
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (pw.newPassword !== pw.confirm) {
      setPwMsg({ type: "error", text: "New passwords do not match" });
      return;
    }
    try {
      const res = await changePassword(pw.currentPassword, pw.newPassword);
      setPw({ currentPassword: "", newPassword: "", confirm: "" });
      setPwMsg({ type: "success", text: res.message });
    } catch (err) {
      setPwMsg({ type: "error", text: err.message });
    }
  };

  const removeAccount = async () => {
    if (!window.confirm("Delete your account and ALL your data (resumes, progress, applications)? This cannot be undone.")) return;
    try {
      await deleteAccount(deletePw);
      logoutStudent();
      onLoggedOut();
    } catch (err) {
      setDelMsg(err.message);
    }
  };

  return (
    <div className="sf-page">
      <PageHeader
        eyebrow="ACCOUNT"
        title="Settings"
        subtitle={`Signed in as ${student?.email}. Your skills and target roles power job matching and the skill gap analysis.`}
        icon={Settings}
      />

      {/* -------- PROFILE -------- */}
      <form className="sf-card" onSubmit={saveProfile}>
        <div className="sf-row" style={{ marginBottom: 16 }}>
          <User size={18} color="var(--maroon)" />
          <h2 style={{ margin: 0 }}>Profile</h2>
        </div>

        {msg.text && <div className={msg.type === "error" ? "sf-error" : "sf-success"}>{msg.text}</div>}

        <div className="sf-form-grid">
          <label className="sf-field">Full name
            <input name="name" value={form.name} onChange={change} required maxLength={80} />
          </label>
          <label className="sf-field">College
            <input name="college" value={form.college} onChange={change} placeholder="e.g. St Francis Institute of Technology" />
          </label>
          <label className="sf-field">Degree / branch
            <input name="degree" value={form.degree} onChange={change} placeholder="e.g. B.E. Computer Engineering" />
          </label>
          <label className="sf-field">Graduation year
            <input name="graduationYear" type="number" min="1990" max="2040" value={form.graduationYear} onChange={change} placeholder="2027" />
          </label>
          <label className="sf-field full">Experience
            <input name="experience" value={form.experience} onChange={change} placeholder="e.g. Fresher, or 2-month web development internship" />
          </label>
        </div>

        {/* Skills */}
        <h2 style={{ marginTop: 26 }}>Skills</h2>
        <p className="sf-card-sub">Add every skill you can use in a project. Skills found in your resume are counted automatically too.</p>

        <div className="sf-chips" style={{ marginBottom: 14 }}>
          {skills.length === 0 && <span className="sf-muted">No skills added yet.</span>}
          {skills.map((s) => (
            <span key={s.name} className="sf-chip">
              {s.name}
              <select
                value={s.level}
                onChange={(e) => setSkills(skills.map((x) => (x.name === s.name ? { ...x, level: e.target.value } : x)))}
                style={{ border: "none", background: "none", fontSize: 10, color: "#888", fontFamily: "inherit" }}
              >
                {LEVELS.map((l) => <option key={l}>{l}</option>)}
              </select>
              <button type="button" title="Remove" onClick={() => setSkills(skills.filter((x) => x.name !== s.name))}>
                <X size={13} />
              </button>
            </span>
          ))}
        </div>

        <div className="sf-row">
          <input
            className="sf-input"
            style={{ maxWidth: 260 }}
            value={newSkill.name}
            onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSkill(); } }}
            placeholder="e.g. React, SQL, Python"
            maxLength={40}
          />
          <select className="sf-input" style={{ width: 140 }} value={newSkill.level}
            onChange={(e) => setNewSkill({ ...newSkill, level: e.target.value })}>
            {LEVELS.map((l) => <option key={l}>{l}</option>)}
          </select>
          <button type="button" className="sf-btn outline" onClick={addSkill}><Plus size={14} /> Add skill</button>
        </div>

        {/* Target roles */}
        <h2 style={{ marginTop: 26 }}>Target roles</h2>
        <p className="sf-card-sub">The first one is used by default in the Skill Gap Analyzer (up to 5).</p>
        <div className="sf-chips">
          {roles.map((r) => {
            const on = targetRoles.includes(r.title);
            return (
              <button
                type="button"
                key={r.key}
                className={`sf-chip ${on ? "have" : ""}`}
                style={{ cursor: "pointer" }}
                onClick={() => toggleRole(r.title)}
              >
                {on ? "✓ " : "+ "}{r.title}
                {on && targetRoles[0] === r.title && <span className="sf-badge green">MAIN</span>}
              </button>
            );
          })}
        </div>

        <div className="sf-row" style={{ marginTop: 24 }}>
          <button className="sf-btn" type="submit" disabled={saving}>
            <Save size={14} /> {saving ? "Saving…" : "Save profile"}
          </button>
        </div>
      </form>

      <div className="sf-grid-2">
        {/* -------- PASSWORD -------- */}
        <form className="sf-card" onSubmit={savePassword}>
          <div className="sf-row" style={{ marginBottom: 16 }}>
            <KeyRound size={18} color="var(--maroon)" />
            <h2 style={{ margin: 0 }}>Change password</h2>
          </div>
          {pwMsg.text && <div className={pwMsg.type === "error" ? "sf-error" : "sf-success"}>{pwMsg.text}</div>}
          <div style={{ display: "grid", gap: 12 }}>
            <label className="sf-field">Current password
              <input type="password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required />
            </label>
            <label className="sf-field">New password (min 8 characters)
              <input type="password" minLength={8} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required />
            </label>
            <label className="sf-field">Confirm new password
              <input type="password" minLength={8} value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required />
            </label>
            <div><button className="sf-btn" type="submit">Update password</button></div>
          </div>
        </form>

        {/* -------- DELETE -------- */}
        <div className="sf-card" style={{ borderTop: "3px solid #c0392b" }}>
          <div className="sf-row" style={{ marginBottom: 10 }}>
            <Trash2 size={18} color="#c0392b" />
            <h2 style={{ margin: 0 }}>Delete account</h2>
          </div>
          <p className="sf-card-sub">
            Permanently removes your profile, uploaded resumes, saved jobs and practice history.
          </p>
          {delMsg && <div className="sf-error">{delMsg}</div>}
          <div style={{ display: "grid", gap: 12 }}>
            <label className="sf-field">Enter your password to confirm
              <input type="password" value={deletePw} onChange={(e) => setDeletePw(e.target.value)} />
            </label>
            <div>
              <button className="sf-btn danger" disabled={!deletePw} onClick={removeAccount}>
                <Trash2 size={14} /> Delete my account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
