import { useState, useRef, useEffect } from "react";

export function InputBar({ onSend, onStop, isStreaming }) {
  const [text, setText] = useState("");
  const textareaRef = useRef(null);

  // Auto-resize textarea as user types
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [text]);

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }

  function submit() {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;
    onSend(trimmed);
    setText("");
  }

  return (
    <div
      style={{
        display: "flex",
        gap: 8,
        padding: "12px 16px",
        borderTop: "0.5px solid var(--color-border-tertiary)",
        background: "var(--color-background-primary)",
      }}
    >
      <textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Message... (Enter to send, Shift+Enter for newline)"
        rows={1}
        style={{
          flex: 1,
          resize: "none",
          overflow: "hidden",
          padding: "8px 12px",
          borderRadius: 8,
          border: "0.5px solid var(--color-border-secondary)",
          background: "var(--color-background-secondary)",
          color: "var(--color-text-primary)",
          fontSize: 14,
          lineHeight: 1.5,
          outline: "none",
          maxHeight: 160,
          overflowY: "auto",
        }}
      />
      {isStreaming ? (
        <button
          onClick={onStop}
          style={{
            padding: "8px 16px",
            borderRadius: 8,
            border: "0.5px solid var(--color-border-danger)",
            background: "var(--color-background-danger)",
            color: "var(--color-text-danger)",
            fontSize: 13,
            cursor: "pointer",
          }}
        >
          Stop
        </button>
      ) : (
        <button
          onClick={submit}
          disabled={!text.trim()}
          style={{
            padding: "8px 16px",
            borderRadius: 8,
            border: "0.5px solid var(--color-border-secondary)",
            background: text.trim()
              ? "var(--color-background-info)"
              : "var(--color-background-secondary)",
            color: text.trim()
              ? "var(--color-text-info)"
              : "var(--color-text-tertiary)",
            fontSize: 13,
            cursor: text.trim() ? "pointer" : "default",
          }}
        >
          Send
        </button>
      )}
    </div>
  );
}
