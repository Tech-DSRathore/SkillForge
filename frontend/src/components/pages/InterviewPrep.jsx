import { useCallback, useEffect, useState } from "react";
import { ClipboardCheck, ChevronDown, CheckCircle2, Circle, Eye } from "lucide-react";

import "./pages.css";
import { PageHeader } from "./common";
import { getInterviewQuestions, setQuestionPracticed } from "../../services/api";

const LEVEL_BADGE = { easy: "green", medium: "gold", hard: "maroon" };

export default function InterviewPrep() {
  const [category, setCategory] = useState(""); // "" = all
  const [data, setData] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [shown, setShown] = useState(() => new Set()); // answers revealed (HASH SET)
  const [hidePracticed, setHidePracticed] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setData(await getInterviewQuestions(category));
    } catch (e) {
      setError(e.message);
    }
  }, [category]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const reveal = (id) => setShown((prev) => new Set(prev).add(id));

  const toggleDone = async (q) => {
    try {
      await setQuestionPracticed(q.id, !q.practiced);
      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  if (!data) return <div className="sf-page"><div className="sf-loading">Loading questions…</div></div>;

  const percent = Math.round((data.practicedTotal / data.total) * 100);
  const list = hidePracticed ? data.questions.filter((q) => !q.practiced) : data.questions;

  return (
    <div className="sf-page">
      <PageHeader
        eyebrow="PRACTICE"
        title="Interview Preparation"
        subtitle="Think of your answer first, then reveal the model answer and mark it practiced."
        icon={ClipboardCheck}
      />

      {error && <div className="sf-error">{error}</div>}

      <div className="sf-card">
        <div className="sf-row" style={{ marginBottom: 10 }}>
          <h2 style={{ margin: 0 }}>Overall progress</h2>
          <span className="sf-spacer" />
          <strong style={{ color: "var(--maroon)" }}>{data.practicedTotal} / {data.total} practiced</strong>
        </div>
        <div className="sf-progress"><div style={{ width: `${percent}%` }} /></div>
      </div>

      <div className="topic-grid">
        {data.stats.map((s) => {
          const p = Math.round((s.practiced / s.total) * 100);
          return (
            <button
              key={s.category}
              className={`topic-card ${category === s.category ? "active" : ""}`}
              onClick={() => setCategory(category === s.category ? "" : s.category)}
            >
              <strong>{s.category}</strong>
              <div className="sf-progress gold"><div style={{ width: `${p}%` }} /></div>
              <small>{s.practiced}/{s.total} done</small>
            </button>
          );
        })}
      </div>

      <div className="sf-row" style={{ marginBottom: 14 }}>
        <h2 style={{ margin: 0, fontSize: 16 }}>{category || "All topics"}</h2>
        {category && <button className="sf-btn ghost small" onClick={() => setCategory("")}>Show all</button>}
        <span className="sf-spacer" />
        <label className="sf-row sf-muted" style={{ gap: 6, cursor: "pointer" }}>
          <input type="checkbox" checked={hidePracticed} onChange={(e) => setHidePracticed(e.target.checked)} />
          Hide practiced
        </label>
      </div>

      {list.length === 0 ? (
        <div className="sf-card sf-empty">
          <CheckCircle2 size={30} />
          <div>All questions here are practiced. Well done!</div>
        </div>
      ) : (
        <div className="qa-list">
          {list.map((q) => {
            const open = openId === q.id;
            return (
              <div key={q.id} className={`qa-item ${open ? "open" : ""} ${q.practiced ? "done" : ""}`}>
                <button className="qa-question" onClick={() => setOpenId(open ? null : q.id)}>
                  {q.practiced
                    ? <CheckCircle2 size={18} color="#22744a" />
                    : <Circle size={18} color="#bbb" />}
                  <span>{q.question}</span>
                  <span className={`sf-badge ${LEVEL_BADGE[q.level]}`}>{q.level.toUpperCase()}</span>
                  {!category && <span className="sf-badge grey">{q.category}</span>}
                  <ChevronDown size={18} className="chev" />
                </button>

                {open && (
                  <div className="qa-body">
                    {shown.has(q.id) ? (
                      <div className="qa-answer">{q.answer}</div>
                    ) : (
                      <button className="sf-btn outline small" style={{ marginBottom: 12 }} onClick={() => reveal(q.id)}>
                        <Eye size={14} /> Show model answer
                      </button>
                    )}
                    <div className="sf-row">
                      <button className={`sf-btn small ${q.practiced ? "outline" : ""}`} onClick={() => toggleDone(q)}>
                        {q.practiced ? "Mark as not practiced" : <><CheckCircle2 size={14} /> Mark as practiced</>}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
