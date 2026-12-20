"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { MonitorSkeleton } from "@/components/MonitorSkeleton";
import type { MonitorPayload } from "@/lib/monitor";

const WorldMonitor = dynamic(
  () => import("@/components/WorldMonitor").then((m) => m.WorldMonitor),
  { loading: () => <MonitorSkeleton />, ssr: false },
);

type Props = {
  initial?: MonitorPayload;
  query?: string;
};

/** Code-splits Leaflet and monitor UI for faster first paint on home. */
export function WorldMonitorClient({ initial, query = "" }: Props) {
  const [payload, setPayload] = useState<MonitorPayload | null>(initial ?? null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initial) return;
    let cancelled = false;
    const qs = query ? `?${query}` : "";
    fetch(`/api/monitor${qs}`, { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error(`Monitor payload failed (${res.status})`);
        return (await res.json()) as MonitorPayload;
      })
      .then((data) => {
        if (!cancelled) setPayload(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Monitor failed");
      });
    return () => {
      cancelled = true;
    };
  }, [initial, query]);

  if (error) {
    return (
      <div className="card p-6" role="alert">
        <p className="text-sm text-[var(--muted)]">{error}</p>
      </div>
    );
  }

  if (!payload) return <MonitorSkeleton />;
  return <WorldMonitor initial={payload} />;
}
