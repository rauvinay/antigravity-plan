"use server";

/**
 * WebServicers — GET /api/admin/queues
 * Queue management — job depth, status, retry counts.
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

  const queueStats = await prisma.queueJob.groupBy({
    by: ["type", "status"],
    _count: { id: true },
  });

  return NextResponse.json({ queueStats });
}
