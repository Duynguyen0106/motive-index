import { NextResponse } from "next/server";
import { getUpdatesAsync, getUpdatesTotalAsync } from "@/lib/dataServer";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit")) || 50));
  return NextResponse.json({
    updates: await getUpdatesAsync(limit),
    total: await getUpdatesTotalAsync(),
  });
}
