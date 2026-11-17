import { useState } from "react";
import { App } from "antd";
import * as api from "@/lib/api";

function applyEvent(turn, event) {
  if (event.memories) return { ...turn, recalled: event.memories };
  if (event.saved) return { ...turn, saved: event.saved };
  return { ...turn, answer: turn.answer + event.token };
}

export function useChat({ onSaved }) {
  const { message } = App.useApp();
  const [turns, setTurns] = useState([]);
  const [busy, setBusy] = useState(false);

  async function send(question) {
    const turn = { id: crypto.randomUUID(), question, answer: "", recalled: null, saved: null };
    const update = (fn) => setTurns((prev) => prev.map((t) => (t.id === turn.id ? fn(t) : t)));
    setTurns((prev) => [...prev, turn]);
    setBusy(true);

    try {
      await api.streamChat(question, (event) => {
        update((t) => applyEvent(t, event));
        if (event.saved) onSaved();
      });
    } catch (err) {
      update((t) => ({ ...t, error: err.message }));
      message.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return { turns, send, busy, clear: () => setTurns([]) };
}
