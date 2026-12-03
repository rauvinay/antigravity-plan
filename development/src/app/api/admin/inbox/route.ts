"use server";

/**
 * WebServicers — GET /api/admin/inbox
 * Canonical admin inbox — support tickets and messages.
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

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");

  const where: Record<string, unknown> = {};
  if (status) where.status = status;

  const tickets = await prisma.supportTicket.findMany({
    where,
    include: { user: { select: { email: true, name: true } }, messages: { take: 5, orderBy: { createdAt: "desc" } } },
    orderBy: { updatedAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ tickets });
}
