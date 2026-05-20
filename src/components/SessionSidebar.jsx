import { useChatStore } from "../store/chatStore";
import { estimateTokens } from "../utils/tokens";

export function SessionSidebar() {
  const {
    sessions,
    activeSessionId,
    newSession,
    switchSession,
    deleteSession,
  } = useChatStore();
  const sessionList = Object.values(sessions).sort(
    (a, b) => a.createdAt - b.createdAt,
  );

  return (
    <div
      style={{
        width: 220,
        flexShrink: 0,
        borderRight: "0.5px solid var(--color-border-tertiary)",
        background: "var(--color-background-secondary)",
        display: "flex",
        flexDirection: "column",
        height: "100vh",
      }}
    >
      <div style={{ padding: "16px 12px 8px" }}>
        <button
          onClick={newSession}
          style={{
            width: "100%",
            padding: "8px 0",
            borderRadius: 8,
            border: "0.5px solid var(--color-border-secondary)",
            background: "var(--color-background-primary)",
            color: "var(--color-text-primary)",
            fontSize: 13,
            cursor: "pointer",
          }}
        >
          + New chat
        </button>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "4px 8px" }}>
        {sessionList.map((session) => {
          const isActive = session.id === activeSessionId;
          const tokenCount = estimateTokens(session.messages);

          return (
            <div
              key={session.id}
              onClick={() => switchSession(session.id)}
              style={{
                padding: "8px 10px",
                borderRadius: 8,
                marginBottom: 2,
                background: isActive
                  ? "var(--color-background-primary)"
                  : "transparent",
                border: isActive
                  ? "0.5px solid var(--color-border-secondary)"
                  : "0.5px solid transparent",
                cursor: "pointer",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div style={{ overflow: "hidden" }}>
                <div
                  style={{
                    fontSize: 13,
                    color: "var(--color-text-primary)",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {session.messages[0]?.content?.slice(0, 28) || session.name}
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: "var(--color-text-tertiary)",
                    marginTop: 2,
                  }}
                >
                  ~{tokenCount.toLocaleString()} tokens
                </div>
              </div>
              {sessionList.length > 1 && (
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteSession(session.id);
                  }}
                  style={{
                    fontSize: 14,
                    color: "var(--color-text-tertiary)",
                    padding: "0 4px",
                    cursor: "pointer",
                    flexShrink: 0,
                  }}
                >
                  ×
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
