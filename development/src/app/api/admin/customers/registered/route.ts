"use server";

/**
 * WebServicers — GET /api/admin/customers/registered
 * Registered customers (role: USER only) — isolated from staff.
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

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");

  const where: Record<string, unknown> = { role: "USER" };
  if (status) where.status = status;

  const users = await prisma.user.findMany({
    where,
    select: {
      id: true, email: true, name: true, status: true, role: true,
      walletBalance: true, currencyCode: true, createdAt: true, emailVerified: true,
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ customers: users });
}
