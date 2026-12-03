"use server";

/**
 * WebServicers — GET /api/admin/health
 * Health check — /api/health/readiness equivalent for admin.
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

  let dbStatus = "connected";
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    dbStatus = "disconnected";
  }

  return NextResponse.json({
    status: dbStatus === "connected" ? "healthy" : "degraded",
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
}
