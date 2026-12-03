"use server";

/**
 * WebServicers — GET /api/admin/billing
 * Billing overview — invoices, payments, wallet balances.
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

  const invoices = await prisma.invoice.findMany({
    include: { user: { select: { email: true, name: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const totalOutstanding = await prisma.invoice.aggregate({
    where: { status: { in: ["SENT", "OVERDUE"] } },
    _sum: { total: true },
  });

  return NextResponse.json({
    invoices,
    totalOutstanding: totalOutstanding._sum.total?.toNumber() ?? 0,
  });
}
