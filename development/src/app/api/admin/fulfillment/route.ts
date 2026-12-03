"use server";

/**
 * WebServicers — GET /api/admin/fulfillment
 * Fulfillment department work board — orders by department with checklists & SLA.
 * Per 04-ADMIN-PANEL-SPEC.md Section 4.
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

  const { searchParams } = new URL(req.url);
  const department = searchParams.get("department");

  const where: Record<string, unknown> = {};
  if (department) where.department = department;

  const clientServices = await prisma.clientService.findMany({
    where,
    include: { user: { select: { email: true, name: true } }, product: true, order: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ clientServices });
}
