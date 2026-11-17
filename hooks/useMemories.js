import { useEffect, useState } from "react";
import { App } from "antd";
import * as api from "@/lib/api";

export function useMemories() {
  const { message } = App.useApp();
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    async function loadInitial() {
      try {
        const data = await api.fetchMemories();
        if (!ignore) setMemories(data.memories);
      } catch (err) {
        if (!ignore) message.error(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    loadInitial();
    return () => {
      ignore = true;
    };
  }, [message]);

  async function run(request) {
    setLoading(true);
    try {
      const data = await request();
      setMemories(data.memories);
    } catch (err) {
      message.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  return {
    memories,
    loading,
    refresh: () => run(api.fetchMemories),
    forget: () => run(api.forgetMemories),
    newPatient: () => run(api.newPatient),
  };
}
