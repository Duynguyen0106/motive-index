import { Suspense } from "react";
import type { Metadata } from "next";
import { MonitorSkeleton } from "@/components/MonitorSkeleton";
import { WorldMonitorClient } from "@/components/WorldMonitorClient";

export const metadata: Metadata = {
  title: "World crime monitor",
  description:
    "Live world map of forensic psychology cases and global crime news — filter by country, crime type, and period.",
};

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function HomePage({ searchParams }: Props) {
  const raw = await searchParams;
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === "string") query.set(key, value);
  }

  return (
    <div className="monitor-page">
      <Suspense fallback={<MonitorSkeleton />}>
        <WorldMonitorClient query={query.toString()} />
      </Suspense>
    </div>
  );
}
