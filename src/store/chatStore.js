import { create } from "zustand";
import { persist } from "zustand/middleware";

function makeSession(id) {
  return { id, name: `Chat ${id}`, messages: [], createdAt: Date.now() };
}

export const useChatStore = create(
  persist(
    (set, get) => ({
      sessions: { 1: makeSession(1) },
      activeSessionId: 1,
      nextId: 2,

      activeSession: () => get().sessions[get().activeSessionId],
      activeMessages: () =>
        get().sessions[get().activeSessionId]?.messages ?? [],

      newSession() {
        const id = get().nextId;
        set((s) => ({
          sessions: { ...s.sessions, [id]: makeSession(id) },
          activeSessionId: id,
          nextId: id + 1,
        }));
      },

      switchSession(id) {
        set({ activeSessionId: id });
      },

      addMessage(role, content) {
        const id = get().activeSessionId;
        set((s) => ({
          sessions: {
            ...s.sessions,
            [id]: {
              ...s.sessions[id],
              messages: [
                ...s.sessions[id].messages,
                { role, content, id: Date.now() },
              ],
            },
          },
        }));
      },

      appendChunk(chunk) {
        const id = get().activeSessionId;
        set((s) => {
          const msgs = [...s.sessions[id].messages];
          const last = msgs[msgs.length - 1];
          if (last?.role === "assistant") {
            msgs[msgs.length - 1] = { ...last, content: last.content + chunk };
          }
          return {
            sessions: {
              ...s.sessions,
              [id]: { ...s.sessions[id], messages: msgs },
            },
          };
        });
      },

      deleteSession(id) {
        set((s) => {
          const sessions = { ...s.sessions };
          delete sessions[id];
          const remaining = Object.keys(sessions);
          return {
            sessions,
            activeSessionId: remaining.length ? Number(remaining[0]) : null,
          };
        });
      },
    }),
    { name: "flux-ai-store" },
  ),
);
