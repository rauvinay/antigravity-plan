"use server";

/**
 * WebServicers — GET /api/admin/cron
 * Cron job management — scheduled tasks and execution history.
 * Per 04-ADMIN-PANEL-SPEC.md Section 5.
 */

import { NextResponse } from "next/server";
import { requireAuth } from "@/server/auth/rbac-server";
import { prisma } from "@/server/prisma";

export async function GET(req: Request): Promise<NextResponse> {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cronJobs = await prisma.cronJob.findMany({
    orderBy: { nextRunAt: "asc" },
    take: 200,
  });

  return NextResponse.json({ cronJobs });
}
