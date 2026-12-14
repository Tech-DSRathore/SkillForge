import { useCallback, useEffect, useState } from "react";
import { Target, CheckCircle2, X, ExternalLink, Sparkles } from "lucide-react";

import "./pages.css";
import { PageHeader } from "./common";
import { getRoles, getSkillGap } from "../../services/api";

export default function SkillGap({ onGoTo }) {
  const [roles, setRoles] = useState([]);
  const [roleKey, setRoleKey] = useState(""); // "" = use my target role
  const [gap, setGap] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getRoles().then((res) => setRoles(res.roles || [])).catch((e) => setError(e.message));
  }, []);

  const load = useCallback(async () => {
    try {
      setGap(await getSkillGap(roleKey));
    } catch (e) {
      setError(e.message);
    }
  }, [roleKey]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const readiness = gap?.readiness ?? 0;

  return (
    <div className="sf-page">
      <PageHeader
        eyebrow="CAREER PLANNING"
        title="Skill Gap Analyzer"
        subtitle="Choose a career role and see which skills you have and what to learn next."
        icon={Target}
      />

      {error && <div className="sf-error">{error}</div>}

      <div className="role-picker">
        {roles.map((r) => (
          <button
            key={r.key}
            className={`role-option ${gap?.role?.key === r.key ? "active" : ""}`}
            onClick={() => setRoleKey(r.key)}
          >
            <strong>{r.title}</strong>
            <span>{r.description}</span>
          </button>
        ))}
      </div>

      {!gap ? (
        <div className="sf-loading">Analysing your skills…</div>
      ) : (
        <>
          <div className="sf-grid-2">
            <div className="sf-card">
              <div className="sf-score">
                <div className="sf-score-ring" style={{ "--p": readiness }}>
                  <span>{readiness}%</span>
                </div>
                <div>
                  <h2>{gap.role.title} readiness</h2>
                  <p className="sf-card-sub" style={{ marginBottom: 8 }}>
                    You have {gap.have.length} of {gap.have.length + gap.missing.length} skills.
                    {gap.coreMissing > 0
                      ? ` ${gap.coreMissing} core skill${gap.coreMissing > 1 ? "s are" : " is"} missing.`
                      : " All core skills covered!"}
                  </p>
                  <span className="sf-muted">Core skills count double in this score.</span>
                </div>
              </div>
            </div>

            <div className="sf-card">
              <h2>Skills found</h2>
              <p className="sf-card-sub">
                From your profile{gap.resumeUsed ? " and latest resume" : ""}.
              </p>
              {gap.yourSkills.length ? (
                <div className="sf-chips">
                  {gap.yourSkills.map((s) => <span key={s} className="sf-chip">{s}</span>)}
                </div>
              ) : (
                <div className="sf-row">
                  <span className="sf-muted">No skills yet.</span>
                  <button className="sf-btn small" onClick={() => onGoTo("Settings")}>Add skills</button>
                  <button className="sf-btn outline small" onClick={() => onGoTo("Resume Analyzer")}>Upload resume</button>
                </div>
              )}
            </div>
          </div>

          <div className="sf-grid-2">
            <div className="sf-card">
              <h2>You have</h2>
              <p className="sf-card-sub">Skills for this role that you already know.</p>
              {gap.have.length ? (
                <div className="sf-chips">
                  {gap.have.map((s) => (
                    <span key={s.name} className="sf-chip have">
                      <CheckCircle2 size={12} />{s.name}
                      {s.type === "core" && <span className="sf-badge green">CORE</span>}
                    </span>
                  ))}
                </div>
              ) : <span className="sf-muted">None yet. Start with the learning plan.</span>}
            </div>

            <div className="sf-card">
              <h2>Missing</h2>
              <p className="sf-card-sub">Skills recruiters expect for this role.</p>
              {gap.missing.length ? (
                <div className="sf-chips">
                  {gap.missing.map((s) => (
                    <span key={s.name} className="sf-chip missing">
                      <X size={12} />{s.name}
                      {s.type === "core" && <span className="sf-badge maroon">CORE</span>}
                    </span>
                  ))}
                </div>
              ) : <span className="sf-muted">Nothing missing. Great work!</span>}
            </div>
          </div>

          {gap.missing.length > 0 && (
            <div className="sf-card">
              <div className="sf-row">
                <Sparkles size={18} color="var(--maroon)" />
                <h2 style={{ margin: 0 }}>Your learning plan</h2>
              </div>
              <p className="sf-card-sub" style={{ marginTop: 6 }}>
                Core skills first. After learning one, add it in Settings so your scores update.
              </p>
              <div className="plan-list">
                {gap.missing.map((s, i) => (
                  <div key={s.name} className="plan-item">
                    <span className="plan-step">{i + 1}</span>
                    <strong>{s.name}</strong>
                    <span className={`sf-badge ${s.type === "core" ? "maroon" : "grey"}`}>
                      {s.type === "core" ? "CORE" : "BONUS"}
                    </span>
                    <a href={s.url} target="_blank" rel="noreferrer">
                      Free resource <ExternalLink size={13} />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
