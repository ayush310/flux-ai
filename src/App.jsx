import { useChatStore } from "./store/chatStore";
import { useStream } from "./hooks/useStream";
import { SessionSidebar } from "./components/SessionSidebar";
import { MessageList } from "./components/MessageList";
import { InputBar } from "./components/InputBar";
import { TokenBar } from "./components/TokenBar";

export default function App() {
  const addMessage = useChatStore((s) => s.addMessage);
  const appendChunk = useChatStore((s) => s.appendChunk);
  const messages = useChatStore(
    (s) => s.sessions[s.activeSessionId]?.messages ?? [],
  );
  const { start, stop, isStreaming } = useStream();

  async function handleSend(text) {
    addMessage("user", text);
    addMessage("assistant", "");

    await start({
      messages: [...messages, { role: "user", content: text }],
      onChunk: appendChunk,
    });
  }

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
        <TokenBar messages={messages} />
        <MessageList messages={messages} isStreaming={isStreaming} />
        <InputBar onSend={handleSend} onStop={stop} isStreaming={isStreaming} />
      </div>
    </div>
  );
}
