import { useRef, useState } from "react";
import { useDocumentStore } from "../store/documentStore";
import { useChatStore } from "../store/chatStore";
import { extractTextFromFile } from "../utils/extractText";

export function DocumentUpload() {
  const inputRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const activeSessionId = useChatStore((s) => s.activeSessionId);
  const { setDoc, clearDoc, getDoc } = useDocumentStore();
  const doc = getDoc(activeSessionId);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setLoading(true);
    try {
      const text = await extractTextFromFile(file);
      setDoc(activeSessionId, { text, fileName: file.name });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      e.target.value = "";
    }
  }

  function handleClear() {
    clearDoc(activeSessionId);
    setError(null);
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.txt,.md,text/plain,application/pdf"
        onChange={handleFile}
        style={{ display: "none" }}
      />

      {doc ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "4px 10px",
            borderRadius: 6,
            background: "var(--color-background-success)",
            border: "0.5px solid var(--color-text-success)",
            fontSize: 12,
            color: "var(--color-text-success)",
            maxWidth: 200,
          }}
        >
          <span style={{ fontSize: 13 }}>📄</span>
          <span
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {doc.fileName}
          </span>
          <button
            onClick={handleClear}
            title="Remove document"
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "var(--color-text-success)",
              fontSize: 14,
              lineHeight: 1,
              padding: "0 0 0 2px",
              flexShrink: 0,
            }}
          >
            ×
          </button>
        </div>
      ) : (
        <button
          onClick={() => inputRef.current?.click()}
          disabled={loading}
          title="Upload PDF or text file for Q&A"
          style={{
            padding: "4px 12px",
            borderRadius: 6,
            border: "0.5px solid var(--color-border-secondary)",
            background: "var(--color-background-secondary)",
            color: loading
              ? "var(--color-text-tertiary)"
              : "var(--color-text-secondary)",
            fontSize: 12,
            cursor: loading ? "default" : "pointer",
            display: "flex",
            alignItems: "center",
            gap: 5,
          }}
        >
          {loading ? <>⏳ Extracting…</> : <>📎 Upload doc</>}
        </button>
      )}

      {error && (
        <span style={{ fontSize: 11, color: "var(--color-text-danger)" }}>
          {error}
        </span>
      )}
    </div>
  );
}
