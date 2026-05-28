const BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";
const MODEL = "gemini-2.5-flash";

function formatMessages(messages) {
  return messages.map((msg) => ({
    role: msg.role === "assistant" ? "model" : msg.role,
    parts: [{ text: msg.content }],
  }));
}

function buildContents(messages, systemContext) {
  const formatted = formatMessages(messages);
  if (!systemContext) return formatted;

  const contextTurns = [
    {
      role: "user",
      parts: [
        {
          text: `Here is the document the user wants to discuss. Use it to answer their questions accurately.\n\n---\n${systemContext}\n---`,
        },
      ],
    },
    {
      role: "model",
      parts: [
        {
          text: "Understood. I have read the document and will answer questions based on its content.",
        },
      ],
    },
  ];

  return [...contextTurns, ...formatted];
}

export async function streamCompletion({
  messages,
  systemContext = null,
  signal,
  onChunk,
  onDone,
  onError,
}) {
  const url = `${BASE_URL}/${MODEL}:streamGenerateContent?alt=sse&key=${import.meta.env.VITE_GEMINI_API_KEY}`;

  try {
    const res = await fetch(url, {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: buildContents(messages, systemContext),
        generationConfig: {
          temperature: 0.9,
          maxOutputTokens: 8192,
        },
      }),
    });

    if (!res.ok) {
      const err = await res.json();
      onError(err?.error?.message || "API error");
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop();

      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        const raw = line.slice(6).trim();
        if (raw === "[DONE]") continue;

        try {
          const parsed = JSON.parse(raw);
          const chunk = parsed?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (chunk) onChunk(chunk);
        } catch {}
      }
    }

    onDone();
  } catch (err) {
    if (err.name === "AbortError") return;
    onError(err.message);
  }
}
