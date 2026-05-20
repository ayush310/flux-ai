import ReactMarkdown from "react-markdown";

export function MessageBubble({ message, isStreaming }) {
  const isUser = message.role === "user";

  return (
    <div
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        marginBottom: 12,
      }}
    >
      <div
        style={{
          maxWidth: "72%",
          padding: "10px 14px",
          borderRadius: isUser ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
          background: isUser
            ? "var(--color-background-info)"
            : "var(--color-background-secondary)",
          color: isUser
            ? "var(--color-text-info)"
            : "var(--color-text-primary)",
          fontSize: 14,
          lineHeight: 1.65,
          border: "0.5px solid var(--color-border-tertiary)",
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
        }}
      >
        {message.content ? (
          <>
            {isUser ? (
              message.content
            ) : (
              <ReactMarkdown
                components={{
                  div: ({ node, ...props }) => (
                    <div className="markdown" {...props} />
                  ),
                  a: ({ node, ...props }) => (
                    <a {...props} target="_blank" rel="noreferrer" />
                  ),
                }}
              >
                {message.content}
              </ReactMarkdown>
            )}
            {isStreaming && <span className="blinking-cursor">▍</span>}
          </>
        ) : (
          <span className="blinking-cursor">▍</span>
        )}
      </div>
    </div>
  );
}
