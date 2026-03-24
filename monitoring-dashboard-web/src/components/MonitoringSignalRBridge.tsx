import { HubConnectionBuilder, HubConnectionState, type HubConnection } from "@microsoft/signalr";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { getToken } from "@/lib/authStorage";
import { useAuth } from "@/hooks/useAuth";

/** Keeps one SignalR connection while authenticated; invalidates TanStack Query when snapshots arrive. */
export function MonitoringSignalRBridge() {
  const { token } = useAuth();
  const qc = useQueryClient();
  const connRef = useRef<HubConnection | null>(null);

  useEffect(() => {
    if (!token) {
      void connRef.current?.stop();
      connRef.current = null;
      return;
    }

    const base = import.meta.env.VITE_API_URL ?? "";
    const url = `${base}/hubs/monitoring`;

    const conn = new HubConnectionBuilder()
      .withUrl(url, { accessTokenFactory: () => getToken() ?? "" })
      .withAutomaticReconnect()
      .build();

    conn.on(
      "snapshotUpdated",
      (payload: { sourceId?: string }) => {
        if (payload?.sourceId)
          void qc.invalidateQueries({ queryKey: ["ds-data", payload.sourceId] });
      }
    );

    conn.onreconnected(() => {
      void qc.invalidateQueries({ queryKey: ["ds-data"] });
    });

    connRef.current = conn;
    conn.start().catch(() => {
      /* dev: API may be down */
    });

    return () => {
      if (conn.state === HubConnectionState.Connected || conn.state === HubConnectionState.Connecting) {
        void conn.stop();
      }
      connRef.current = null;
    };
  }, [token, qc]);

  return null;
}
