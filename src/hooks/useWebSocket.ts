import { useEffect, useRef, useState } from "react";
import { useAuthStore } from "../store/authStore.ts";

interface WsMessage {
  type: string;
  [key: string]: unknown;
}

const WS_BASE = import.meta.env.VITE_WS_URL ?? "ws://localhost:8080";

export function useWebSocket(path: string) {
  const [messages, setMessages] = useState<WsMessage[]>([]);
  const [connected, setConnected] = useState(false);
  const ws = useRef<WebSocket | null>(null);
  const token = useAuthStore((s) => s.accessToken);

  useEffect(() => {
    if (!token) return;

    const url = `${WS_BASE}${path}?token=${encodeURIComponent(token)}`;
    ws.current = new WebSocket(url);

    ws.current.onopen = () => setConnected(true);
    ws.current.onclose = () => setConnected(false);
    ws.current.onerror = () => setConnected(false);
    ws.current.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data) as WsMessage;
        setMessages((prev) => [msg, ...prev].slice(0, 100));
      } catch {
        // ignore parse errors
      }
    };

    return () => {
      ws.current?.close();
    };
  }, [path, token]);

  return { messages, connected };
}
