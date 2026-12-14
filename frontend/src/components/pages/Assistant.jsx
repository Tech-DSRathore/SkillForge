import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, Bot, Sparkles, RotateCcw } from "lucide-react";

import "./pages.css";
import { PageHeader, RichText } from "./common";
import { getAssistantInfo, sendAssistantMessage } from "../../services/api";

export default function Assistant({ student }) {
  const first = student?.name?.split(" ")[0] || "there";
  const greeting = {
    role: "assistant",
    content: `Hi ${first}! I'm your SkillForge career assistant. Ask me about your resume, skills to learn, job matches, interviews or aptitude.`
  };

  const [messages, setMessages] = useState([greeting]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [info, setInfo] = useState({ mode: "guide", quickPrompts: [] });
  const endRef = useRef(null);

  useEffect(() => {
    getAssistantInfo().then(setInfo).catch(() => {});
  }, []);

  // Keep the newest message in view
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const send = async (text) => {
    const message = (text ?? input).trim();
    if (!message || sending) return;

    const history = messages.slice(1); // the greeting is not part of the real conversation
    setMessages((prev) => [...prev, { role: "user", content: message }]);
    setInput("");
    setSending(true);

    try {
      const res = await sendAssistantMessage(message, history);
      setMessages((prev) => [...prev, { role: "assistant", content: res.reply }]);
    } catch (e) {
      setMessages((prev) => [...prev, { role: "assistant", content: `Sorry, something went wrong: ${e.message}` }]);
    } finally {
      setSending(false);
    }
  };

  const initials = (student?.name || "U").split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="sf-page">
      <PageHeader
        eyebrow="CAREER HELP"
        title="AI Assistant"
        subtitle={
          info.mode === "ai"
            ? "Powered by Claude, personalised with your SkillForge data."
            : "Built-in career guide that answers from your resume, skills and progress."
        }
        icon={MessageCircle}
      >
        <button className="sf-btn outline small" onClick={() => setMessages([greeting])}>
          <RotateCcw size={14} /> New chat
        </button>
      </PageHeader>

      <div className="chat-wrap">
        <div className="chat-messages">
          {messages.map((m, i) => (
            <div key={i} className={`chat-msg ${m.role}`}>
              <div className="chat-avatar">{m.role === "user" ? initials : <Bot size={17} />}</div>
              <div className="chat-bubble">
                {m.role === "assistant" ? <RichText text={m.content} /> : m.content}
              </div>
            </div>
          ))}

          {sending && (
            <div className="chat-msg assistant">
              <div className="chat-avatar"><Bot size={17} /></div>
              <div className="chat-bubble"><span className="chat-typing"><i /><i /><i /></span></div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="chat-quick">
          <Sparkles size={14} color="var(--maroon)" style={{ alignSelf: "center" }} />
          {info.quickPrompts.map((p) => (
            <button key={p} disabled={sending} onClick={() => send(p)}>{p}</button>
          ))}
        </div>

        <form
          className="chat-input"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <input
            className="sf-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your resume, skills, jobs, interviews…"
            maxLength={1000}
          />
          <button className="sf-btn" type="submit" disabled={sending || !input.trim()}>
            <Send size={15} /> Send
          </button>
        </form>
      </div>
    </div>
  );
}
