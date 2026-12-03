"use server";

/**
 * WebServicers — GET/PATCH /api/admin/customers/registered/[id]
 * Customer 360 detail — 12 tabs.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.
 */

import { NextResponse } from "next/server";
import { requireAuth, requirePermission } from "@/server/auth/rbac-server";
import { prisma } from "@/server/prisma";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const user = await prisma.user.findUnique({
    where: { id, role: "USER" },
    include: {
      orders: { take: 10, orderBy: { createdAt: "desc" } },
      tickets: { take: 10, orderBy: { createdAt: "desc" } },
      clientServices: { take: 10 },
      affiliatePartner: true,
    },
  });

  if (!user) {
    return NextResponse.json({ error: "Customer not found" }, { status: 404 });
  }

  return NextResponse.json({ customer: user });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    await requirePermission("support_helpdesk", "manage");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const { status, name, email, walletBalance } = await req.json();

  const user = await prisma.user.update({
    where: { id },
    data: {
      ...(status !== undefined && { status }),
      ...(name !== undefined && { name }),
      ...(email !== undefined && { email }),
      ...(walletBalance !== undefined && { walletBalance }),
    },
  });

  return NextResponse.json({ customer: user });
}
