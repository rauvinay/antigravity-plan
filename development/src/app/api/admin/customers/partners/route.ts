"use server";

/**
 * WebServicers — GET /api/admin/customers/partners
 * Customer partners (separate from affiliates).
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

  const partners = await prisma.user.findMany({
    where: { affiliatePartner: { isNot: null } },
    include: { affiliatePartner: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ partners });
}
