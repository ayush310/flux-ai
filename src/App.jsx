import { useChatStore } from "./store/chatStore";
import { useDocumentStore } from "./store/documentStore";
import { useStream } from "./hooks/useStream";
import { SessionSidebar } from "./components/SessionSidebar";
import { MessageList } from "./components/MessageList";
import { InputBar } from "./components/InputBar";
import { TokenBar } from "./components/TokenBar";
import { DocumentUpload } from "./components/DocumentUpload";

export default function App() {
  const addMessage = useChatStore((s) => s.addMessage);
  const appendChunk = useChatStore((s) => s.appendChunk);
  const activeSessionId = useChatStore((s) => s.activeSessionId);
  const messages = useChatStore(
    (s) => s.sessions[s.activeSessionId]?.messages ?? [],
  );
  const { start, stop, isStreaming } = useStream();
  const getDoc = useDocumentStore((s) => s.getDoc);

  async function handleSend(text) {
    addMessage("user", text);
    addMessage("assistant", "");

    const doc = getDoc(activeSessionId);

    await start({
      messages: [...messages, { role: "user", content: text }],
      systemContext: doc?.text ?? null,
      onChunk: appendChunk,
    });
  }

  const doc = getDoc(activeSessionId);

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        background: "var(--color-background-primary)",
      }}
    >
      <SessionSidebar />
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            borderBottom: "0.5px solid var(--color-border-tertiary)",
            background: "var(--color-background-primary)",
          }}
        >
          <div style={{ flex: 1 }}>
            <TokenBar messages={messages} docText={doc?.text ?? null} />
          </div>
          <div style={{ padding: "0 16px 0 8px", flexShrink: 0 }}>
            <DocumentUpload />
          </div>
        </div>

        <MessageList messages={messages} isStreaming={isStreaming} />
        <InputBar onSend={handleSend} onStop={stop} isStreaming={isStreaming} />
      </div>
    </div>
  );
}
