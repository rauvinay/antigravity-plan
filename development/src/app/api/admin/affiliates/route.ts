"use server";

/**
 * WebServicers — GET /api/admin/affiliates
 * Affiliate partners list.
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

  const affiliates = await prisma.affiliatePartner.findMany({
    include: { user: { select: { email: true, name: true } }, payouts: true, referrals: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ affiliates });
}
