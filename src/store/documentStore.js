import { create } from "zustand";

export const useDocumentStore = create((set, get) => ({
  docs: {},

  setDoc(sessionId, { text, fileName }) {
    set((s) => ({
      docs: { ...s.docs, [sessionId]: { text, fileName } },
    }));
  },

  clearDoc(sessionId) {
    set((s) => {
      const docs = { ...s.docs };
      delete docs[sessionId];
      return { docs };
    });
  },

  getDoc(sessionId) {
    return get().docs[sessionId] ?? null;
  },
}));
