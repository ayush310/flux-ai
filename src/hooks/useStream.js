import { useRef, useState } from "react";
import { streamCompletion } from "../api/gemini";

export function useStream() {
  const [status, setStatus] = useState("idle");
  const abortRef = useRef(null);

  async function start({ messages, onChunk, onDone }) {
    abortRef.current = new AbortController();
    setStatus("streaming");

    await streamCompletion({
      messages,
      signal: abortRef.current.signal,
      onChunk,
      onDone: () => {
        setStatus("idle");
        onDone?.();
      },
      onError: (msg) => {
        setStatus("error");
        console.error("Stream error:", msg);
      },
    });
  }

  function stop() {
    abortRef.current?.abort();
    setStatus("idle");
  }

  return { start, stop, status, isStreaming: status === "streaming" };
}
