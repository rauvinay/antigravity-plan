"use server";

/**
 * WebServicers — GET /api/admin/staff
 * Staff members (role: STAFF or ADMIN).
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.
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

  const staff = await prisma.user.findMany({
    where: { role: { in: ["STAFF", "ADMIN"] } },
    select: { id: true, email: true, name: true, role: true, status: true, createdAt: true, supportPin: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ staff });
}
