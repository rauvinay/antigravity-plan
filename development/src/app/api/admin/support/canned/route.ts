"use server";

/**
 * WebServicers — GET /api/admin/support/canned
 * Canned responses for support.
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

  const canned = await prisma.cannedResponse.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ canned });
}
