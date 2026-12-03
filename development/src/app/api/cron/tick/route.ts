"use server";

/**
 * WebServicers — POST /api/cron/tick
 * Cron tick endpoint protected by CRON_SECRET. Delegates to
 * src/server/cron/tick.ts handleTick.
 */
import { NextResponse } from "next/server";
import { handleTick } from "@/server/cron/tick";

export async function POST(req: Request): Promise<NextResponse> {
  return handleTick(req);
}

export async function GET(req: Request): Promise<NextResponse> {
  return handleTick(req);
}
