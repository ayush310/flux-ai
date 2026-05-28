import { estimateTokens, contextPercent } from "../utils/tokens";

const CONTEXT_LIMIT = 1_000_000;

export function TokenBar({ messages, docText = null }) {
  const msgTokens = estimateTokens(messages);
  const docTokens = docText ? Math.ceil(docText.length / 4) : 0;
  const totalTokens = msgTokens + docTokens;

  const percent = Math.min((totalTokens / CONTEXT_LIMIT) * 100, 100);
  const isWarning = percent > 70;
  const isDanger = percent > 90;

  const barColor = isDanger
    ? "var(--color-text-danger)"
    : isWarning
      ? "var(--color-text-warning)"
      : "var(--color-text-success)";

  return (
    <div
      style={{
        padding: "6px 20px",
        display: "flex",
        alignItems: "center",
        gap: 10,
        background: "var(--color-background-primary)",
      }}
    >
      <div
        style={{
          flex: 1,
          height: 3,
          borderRadius: 2,
          background: "var(--color-border-tertiary)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${percent.toFixed(1)}%`,
            height: "100%",
            background: barColor,
            borderRadius: 2,
            transition: "width 0.3s ease",
          }}
        />
      </div>
      <span
        style={{
          fontSize: 11,
          color: "var(--color-text-tertiary)",
          whiteSpace: "nowrap",
        }}
      >
        ~{totalTokens.toLocaleString()} / 1M tokens
        {docTokens > 0 && (
          <span style={{ color: "var(--color-text-success)" }}>
            {" "}
            (doc: ~{docTokens.toLocaleString()})
          </span>
        )}
      </span>
      {isDanger && (
        <span style={{ fontSize: 11, color: "var(--color-text-danger)" }}>
          Context nearly full
        </span>
      )}
    </div>
  );
}
