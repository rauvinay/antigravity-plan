"use server";

/**
 * WebServicers — GET/POST /api/admin/billing/approvals
 * Financial approval requests — dual-authorization queue.
 * Per 04-ADMIN-PANEL-SPEC.md Section 4.
 */

import { NextResponse } from "next/server";
import { requireAuth, requirePermission } from "@/server/auth/rbac-server";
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

  const approvals = await prisma.financialApprovalRequest.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ approvals });
}

export async function POST(req: Request): Promise<NextResponse> {
  try {
    await requirePermission("billing_wallet", "manage");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { requestType, amountUsd, currencyCode, targetId, targetType, reason, requestedBy } = await req.json();

  if (!requestType || !amountUsd || !targetId || !targetType || !reason || !requestedBy) {
    return NextResponse.json({ error: "All fields are required" }, { status: 400 });
  }

  const approval = await prisma.financialApprovalRequest.create({
    data: {
      requestType,
      amountUsd,
      currencyCode: currencyCode || "USD",
      targetId,
      targetType,
      reason,
      requestedBy,
    },
  });

  return NextResponse.json({ approval }, { status: 201 });
}
