"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getWsSubscribeToken } from "@/lib/api";

const RECONNECT_DELAY_MS = 3000;
const TOKEN_REFRESH_MARGIN_MS = 30_000;

function resolveWsBaseUrl(wsUrlFromApi?: string): string {
  if (typeof window === "undefined") {
    return wsUrlFromApi || "ws://localhost:3001";
  }

  const envUrl = process.env.NEXT_PUBLIC_WS_URL;
  if (envUrl) return envUrl.replace(/\/$/, "");

  if (wsUrlFromApi) {
    try {
      const parsed = new URL(wsUrlFromApi);
      if (parsed.hostname === "localhost") {
        return `ws://${window.location.hostname}:${parsed.port || "3001"}`;
      }
      return wsUrlFromApi.replace(/\/$/, "");
    } catch {
      return wsUrlFromApi;
    }
  }

  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${window.location.hostname}:3001`;
}

export function useCreneauxWebSocket(
  salleId: number | null,
  onCreneauxUpdated: () => void
) {
  const [connected, setConnected] = useState(false);
  const onUpdateRef = useRef(onCreneauxUpdated);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tokenRef = useRef<string | null>(null);
  const wsBaseRef = useRef<string>("ws://localhost:3001");
  const tokenExpiresAtRef = useRef(0);
  const cancelledRef = useRef(false);

  useEffect(() => {
    onUpdateRef.current = onCreneauxUpdated;
  }, [onCreneauxUpdated]);

  const disconnect = useCallback(() => {
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setConnected(false);
  }, []);

  const ensureToken = useCallback(async () => {
    const now = Date.now();
    if (tokenRef.current && now < tokenExpiresAtRef.current - TOKEN_REFRESH_MARGIN_MS) {
      return tokenRef.current;
    }

    const result = await getWsSubscribeToken(salleId!);
    if (!result.success || !result.data?.token) {
      throw new Error("Synchronisation temps réel indisponible.");
    }

    tokenRef.current = result.data.token;
    tokenExpiresAtRef.current = result.data.expires_at * 1000;
    wsBaseRef.current = resolveWsBaseUrl(result.data.ws_url);
    return tokenRef.current;
  }, [salleId]);

  const connect = useCallback(async () => {
    if (!salleId || cancelledRef.current) return;

    try {
      const token = await ensureToken();
      disconnect();

      const params = new URLSearchParams({
        salle_id: String(salleId),
        token,
      });

      const ws = new WebSocket(`${wsBaseRef.current}/ws?${params.toString()}`);
      wsRef.current = ws;

      ws.onopen = () => setConnected(true);
      ws.onclose = () => {
        setConnected(false);
        wsRef.current = null;
        if (!cancelledRef.current) {
          reconnectTimerRef.current = setTimeout(() => {
            connect();
          }, RECONNECT_DELAY_MS);
        }
      };
      ws.onerror = () => ws.close();
      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.event === "creneaux_updated") {
            onUpdateRef.current();
          }
        } catch {
          onUpdateRef.current();
        }
      };
    } catch {
      setConnected(false);
      if (!cancelledRef.current) {
        reconnectTimerRef.current = setTimeout(() => {
          connect();
        }, RECONNECT_DELAY_MS);
      }
    }
  }, [disconnect, ensureToken, salleId]);

  useEffect(() => {
    cancelledRef.current = false;
    tokenRef.current = null;
    tokenExpiresAtRef.current = 0;

    if (!salleId) {
      disconnect();
      return;
    }

    connect();

    return () => {
      cancelledRef.current = true;
      disconnect();
    };
  }, [salleId, connect, disconnect]);

  return { connected };
}