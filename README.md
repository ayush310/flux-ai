# Flux

A production-grade AI chat interface built with React and the Gemini API. Features real-time streaming responses, multi-session history, token tracking, and markdown rendering — architected with a clean separation between the streaming layer, state management, and UI.

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-5-orange?style=flat)
![Gemini](https://img.shields.io/badge/Gemini_2.5_Flash-API-4285F4?style=flat&logo=google&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat&logo=vite&logoColor=white)

---

## Features

- **Streaming responses** — token-by-token rendering via the Gemini SSE API, with a live blinking cursor during generation
- **Stop generation** — cancel any in-flight request using `AbortController`
- **Multi-session chat** — create, switch between, and delete independent conversations from a persistent sidebar
- **Session persistence** — conversations survive page refresh via Zustand's `persist` middleware (localStorage)
- **Token counter** — live context usage bar showing estimated tokens vs. Gemini's 1M token context window
- **Markdown rendering** — bold, italics, code blocks, lists, and links rendered via `react-markdown`
- **Auto-scroll with override** — auto-scrolls during streaming, but respects manual scroll-up

---

## Architecture

The codebase is intentionally structured so each layer has a single responsibility:

```
src/
├── api/
│   └── gemini.js          # Only file that knows about the Gemini API
├── hooks/
│   ├── useStream.js        # Streaming logic — fetch, decode, abort, error
├── store/
│   ├── chatStore.js        # Zustand — sessions, messages, streaming state
├── utils/
│   └── tokens.js           # Pure token estimation functions
├── components/
│   ├── ChatWindow.jsx
│   ├── MessageList.jsx
│   ├── MessageBubble.jsx
│   ├── InputBar.jsx
│   ├── SessionSidebar.jsx
│   └── TokenBar.jsx
├── App.jsx
└── main.jsx
```

**Key design decisions:**

- `api/gemini.js` handles raw SSE parsing — including the buffer split, `TextDecoder({ stream: true })`, and the nested `candidates[0].content.parts[0].text` path
- `useStream` encapsulates the full async lifecycle (fetch → decode → abort → error) and exposes a clean `{ start, stop, isStreaming }` interface
- `chatStore` owns all message state. The `appendChunk` action patches the last assistant message in place, enabling live streaming updates without re-creating the message object
- Components are stateless — they read from the store and call hook actions

---

## Getting Started

### Prerequisites

- Node.js 18+
- A [Gemini API key](https://aistudio.google.com) (free tier)

### Installation

```bash
git clone https://github.com/yourusername/flux-ai.git
cd flux-ai
npm install
```

### Environment setup

Create a `.env` file in the root:

```bash
VITE_GEMINI_API_KEY=your_api_key_here
```

### Run locally

```bash
npm run dev
```

### Run tests

```bash
npx vitest
```

---

## How streaming works

Gemini's SSE endpoint returns newline-delimited `data:` events. Each event is a JSON blob with the response chunk nested at `candidates[0].content.parts[0].text`. The tricky parts:

- `alt=sse` must be in the URL — without it the API returns one large JSON response instead of a stream
- `TextDecoder` must be initialised with `{ stream: true }` to correctly handle multi-byte characters (e.g. non-ASCII text) split across chunks
- Each chunk is buffered and split on `\n` — the last line is held back in case it arrived incomplete

```js
// The core read loop in api/gemini.js
while (true) {
  const { done, value } = await reader.read();
  if (done) break;

  buffer += decoder.decode(value, { stream: true });
  const lines = buffer.split("\n");
  buffer = lines.pop(); // hold back potentially incomplete last line

  for (const line of lines) {
    if (!line.startsWith("data: ")) continue;
    const chunk = JSON.parse(line.slice(6))?.candidates?.[0]?.content
      ?.parts?.[0]?.text;
    if (chunk) onChunk(chunk);
  }
}
```

---

## Tech Stack

| Layer      | Technology                      |
| ---------- | ------------------------------- |
| UI         | React 18                        |
| State      | Zustand with persist middleware |
| Streaming  | Gemini 2.5 Flash (SSE)          |
| Markdown   | react-markdown                  |
| Build      | Vite                            |
| Testing    | Vitest + React Testing Library  |
| Deployment | Vercel                          |

---

## Roadmap

- [ ] Rename sessions inline
- [ ] Copy message to clipboard
- [ ] Context window trim — auto-remove oldest messages when approaching limit
- [ ] System prompt configuration per session
- [ ] Export conversation as markdown

---

## License

MIT
