import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { ChatMessage } from "@skillx/shared-contracts";
import { API_BASE_URL } from "../services/mobileApiClient";
import { getToken } from "../services/authStorage";

const SOCKET_URL = API_BASE_URL.replace("/api/v1", "");

export function useMobileSocket(sessionId?: string) {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function initSocket() {
      const token = await getToken();
      if (!token || !isMounted) return;

      const socket = io(SOCKET_URL, {
        auth: { token },
        transports: ["websocket"],
        reconnection: true,
        reconnectionAttempts: 10,
        reconnectionDelay: 1000
      });

      socketRef.current = socket;

      socket.on("connect", () => {
        if (!isMounted) return;
        setIsConnected(true);
        setError(null);
        if (sessionId) {
          socket.emit("join_session", { sessionId });
        }
      });

      socket.on("disconnect", () => {
        if (isMounted) setIsConnected(false);
      });

      socket.on("chat_error", (data: { message: string }) => {
        if (isMounted) setError(data.message);
      });

      socket.on("new_message", (message: ChatMessage) => {
        if (!isMounted) return;
        setMessages((prev) => {
          if (prev.some((m) => m.id === message.id)) return prev;
          return [...prev, message];
        });
      });

      socket.on("typing", (data: { userName?: string; isTyping?: boolean }) => {
        if (!isMounted) return;
        if (data?.isTyping && data?.userName) {
          setTypingUser(data.userName);
          if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
          typingTimeoutRef.current = setTimeout(() => {
            if (isMounted) setTypingUser(null);
          }, 2500);
        } else {
          setTypingUser(null);
        }
      });
    }

    initSocket();

    return () => {
      isMounted = false;
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [sessionId]);

  const sendMessage = useCallback((targetSessionId: string, content: string) => {
    if (socketRef.current?.connected && content.trim()) {
      socketRef.current.emit("send_message", {
        sessionId: targetSessionId,
        content: content.trim()
      });
    }
  }, []);

  const sendTyping = useCallback((targetSessionId: string) => {
    if (socketRef.current?.connected && targetSessionId) {
      socketRef.current.emit("typing", {
        sessionId: targetSessionId,
        isTyping: true
      });
    }
  }, []);

  return {
    isConnected,
    messages,
    setMessages,
    typingUser,
    error,
    sendMessage,
    sendTyping
  };
}
