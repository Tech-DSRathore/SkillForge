import { useCallback, useEffect, useRef, useState } from "react";
import { Brain, Timer, ChevronLeft, ChevronRight, RotateCcw, Trophy } from "lucide-react";

import "./pages.css";
import { PageHeader } from "./common";
import { levelClass } from "./levels";
import { startAptitudeTest, submitAptitudeTest, getAptitudeHistory } from "../../services/api";

const CATEGORIES = [
  { key: "Mixed", text: "All topics" },
  { key: "Quantitative", text: "Numbers, percentages, speed, interest" },
  { key: "Logical", text: "Series, coding, directions, relations" },
  { key: "Verbal", text: "Synonyms, grammar, idioms, spelling" }
];
const LETTERS = ["A", "B", "C", "D"];
const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function AptitudePractice() {
  const [mode, setMode] = useState("home"); // home | test | result
  const [category, setCategory] = useState("Mixed");
  const [count, setCount] = useState(10);
  const [history, setHistory] = useState(null);
  const [test, setTest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [index, setIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const startedAt = useRef(0);
  const submitting = useRef(false);

  const loadHistory = useCallback(() => {
    getAptitudeHistory().then(setHistory).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const start = async () => {
    setError("");
    setBusy(true);
    try {
      const res = await startAptitudeTest(category, count);
      setTest(res);
      setAnswers({});
      setIndex(0);
      setTimeLeft(res.timeLimit);
      startedAt.current = Date.now();
      submitting.current = false;
      setMode("test");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const submit = useCallback(async () => {
    if (submitting.current || !test) return; // don't submit twice (button + timer)
    submitting.current = true;
    setBusy(true);
    try {
      const res = await submitAptitudeTest({
        category: test.category,
        questionIds: test.questions.map((q) => q.id),
        answers,
        timeTaken: Math.round((Date.now() - startedAt.current) / 1000)
      });
      setResult(res);
      setMode("result");
      loadHistory();
    } catch (e) {
      setError(e.message);
      submitting.current = false;
    } finally {
      setBusy(false);
    }
  }, [test, answers, loadHistory]);

  // Countdown; submits automatically at 00:00
  useEffect(() => {
    if (mode !== "test") return;
    if (timeLeft <= 0) {
      submit();
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [mode, timeLeft, submit]);

  // ---------------- TEST ----------------
  if (mode === "test" && test) {
    const q = test.questions[index];
    const answered = Object.keys(answers).length;
    const last = index === test.questions.length - 1;

    return (
      <div className="sf-page">
        <div className="apt-test-head">
          <div>
            <span className="sf-eyebrow">{test.category.toUpperCase()} TEST</span>
            <h2 style={{ margin: "4px 0 0" }}>Question {index + 1} of {test.questions.length}</h2>
          </div>
          <span className="sf-spacer" />
          <span className="sf-muted">{answered} answered</span>
          <span className={`apt-timer ${timeLeft <= 60 ? "low" : ""}`}><Timer size={16} />{fmtTime(timeLeft)}</span>
        </div>

        {error && <div className="sf-error">{error}</div>}

        <div className="apt-dots">
          {test.questions.map((item, i) => (
            <button
              key={item.id}
              className={`${i === index ? "current" : ""} ${answers[item.id] !== undefined ? "answered" : ""}`}
              onClick={() => setIndex(i)}
            >
              {i + 1}
            </button>
          ))}
        </div>

        <div className="sf-card">
          <span className="sf-badge grey" style={{ marginBottom: 12 }}>{q.category}</span>
          <p className="apt-question">{q.question}</p>

          <div className="apt-options">
            {q.options.map((opt, i) => (
              <button
                key={i}
                className={`apt-option ${answers[q.id] === i ? "selected" : ""}`}
                onClick={() => setAnswers({ ...answers, [q.id]: i })}
              >
                <span className="letter">{LETTERS[i]}</span>
                {opt}
              </button>
            ))}
          </div>

          <div className="sf-row">
            <button className="sf-btn outline" disabled={index === 0} onClick={() => setIndex(index - 1)}>
              <ChevronLeft size={15} /> Previous
            </button>
            <span className="sf-spacer" />
            {!last && (
              <button className="sf-btn outline" onClick={() => setIndex(index + 1)}>
                Next <ChevronRight size={15} />
              </button>
            )}
            <button
              className={`sf-btn ${last ? "" : "gold"}`}
              disabled={busy}
              onClick={() => {
                const left = test.questions.length - answered;
                if (left === 0 || window.confirm(`${left} question(s) unanswered. Submit anyway?`)) submit();
              }}
            >
              {busy ? "Submitting…" : "Submit test"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---------------- RESULT ----------------
  if (mode === "result" && result) {
    const a = result.attempt;
    return (
      <div className="sf-page">
        <PageHeader eyebrow="TEST RESULT" title="Your result" subtitle="Read the explanation for every question you got wrong." icon={Trophy} />

        <div className="sf-card">
          <div className="sf-score">
            <div className="sf-score-ring" style={{ "--p": a.score }}><span>{a.score}%</span></div>
            <div>
              <h2>{a.correct} of {a.total} correct</h2>
              <p className="sf-card-sub" style={{ marginBottom: 10 }}>
                {a.category} · {fmtTime(a.timeTaken)} taken ·{" "}
                {a.score >= 70 ? "Great job! 🎉" : a.score >= 40 ? "Good start. Review the explanations." : "Keep practicing. You'll improve."}
              </p>
              <div className="sf-row">
                <button className="sf-btn" onClick={start}><RotateCcw size={14} /> Try another test</button>
                <button className="sf-btn outline" onClick={() => setMode("home")}>Back</button>
              </div>
            </div>
          </div>
        </div>

        <div className="sf-card">
          <h2>Review answers</h2>
          {result.review.map((r, i) => (
            <div key={r.id} className="apt-review-item">
              <div className="sf-row" style={{ marginBottom: 10 }}>
                <span className={`sf-badge ${r.correct ? "green" : "maroon"}`}>{r.correct ? "CORRECT" : r.chosen === null ? "SKIPPED" : "WRONG"}</span>
                <strong style={{ fontSize: 13 }}>Q{i + 1}. {r.question}</strong>
              </div>
              <div className="apt-options" style={{ marginBottom: 10 }}>
                {r.options.map((opt, j) => (
                  <div
                    key={j}
                    className={`apt-option ${j === r.answer ? "correct" : j === r.chosen ? "wrong" : ""}`}
                    style={{ cursor: "default" }}
                  >
                    <span className="letter">{LETTERS[j]}</span>{opt}
                  </div>
                ))}
              </div>
              <div className="apt-explain"><strong>Why: </strong>{r.explanation}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ---------------- HOME ----------------
  return (
    <div className="sf-page">
      <PageHeader
        eyebrow="PLACEMENT PREP"
        title="Aptitude Practice"
        subtitle="Timed tests like the first round of campus placements: 1 minute per question."
        icon={Brain}
      />

      {error && <div className="sf-error">{error}</div>}

      <div className="sf-card">
        <h2>Start a test</h2>
        <p className="sf-card-sub">Choose a topic and the number of questions.</p>

        <div className="apt-start">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              className={`role-option ${category === c.key ? "active" : ""}`}
              onClick={() => setCategory(c.key)}
            >
              <strong>{c.key}</strong>
              <span>{c.text}</span>
              {history?.best?.[c.key] !== undefined && (
                <div style={{ marginTop: 8 }}>
                  <span className={`sf-badge ${levelClass(history.best[c.key])}`}>BEST {history.best[c.key]}%</span>
                </div>
              )}
            </button>
          ))}
        </div>

        <div className="sf-row">
          <label className="sf-field" style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            Questions
            <select className="sf-input" style={{ width: 90 }} value={count} onChange={(e) => setCount(Number(e.target.value))}>
              {[5, 10, 15].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <span className="sf-muted">Time limit: {count} minutes</span>
          <span className="sf-spacer" />
          <button className="sf-btn" disabled={busy} onClick={start}>
            {busy ? "Loading…" : "Start test"}
          </button>
        </div>
      </div>

      <div className="sf-card">
        <h2>Your attempts</h2>
        {!history ? (
          <div className="sf-loading">Loading…</div>
        ) : history.attempts.length === 0 ? (
          <p className="sf-muted">No tests yet. Your scores will appear here.</p>
        ) : (
          <table className="sf-table">
            <thead>
              <tr><th>DATE</th><th>TOPIC</th><th>SCORE</th><th>CORRECT</th><th>TIME</th></tr>
            </thead>
            <tbody>
              {history.attempts.map((a) => (
                <tr key={a._id}>
                  <td>{new Date(a.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</td>
                  <td>{a.category}</td>
                  <td><span className={`sf-badge ${levelClass(a.score)}`}>{a.score}%</span></td>
                  <td>{a.correct}/{a.total}</td>
                  <td>{fmtTime(a.timeTaken)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
