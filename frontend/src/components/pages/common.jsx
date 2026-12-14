// Small pieces shared by the feature pages

export function PageHeader({ eyebrow, title, subtitle, icon: Icon, children }) {
  return (
    <div className="sf-header">
      <div>
        <span className="sf-eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {children}
      {Icon && (
        <div className="sf-header-icon">
          <Icon size={24} />
        </div>
      )}
    </div>
  );
}

// "**bold**" and links in assistant / guide text → React elements (no raw HTML)
export function RichText({ text }) {
  const parts = String(text || "").split(/(\*\*[^*]+\*\*|https?:\/\/[^\s)]+)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (/^https?:\/\//.test(part)) {
      return (
        <a key={i} href={part} target="_blank" rel="noreferrer">
          {part.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]}
        </a>
      );
    }
    return <span key={i}>{part}</span>;
  });
}
