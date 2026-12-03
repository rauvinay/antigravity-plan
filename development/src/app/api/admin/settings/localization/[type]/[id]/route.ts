"use server";

/**
 * WebServicers — DELETE /api/admin/settings/localization/[type]/[id]
 * Delete currency or language.
 * Per 04-ADMIN-PANEL-SPEC.md Section 6.
 */

import { NextResponse } from "next/server";
import { requirePermission } from "@/server/auth/rbac-server";
import { prisma } from "@/server/prisma";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ type: string; id: string }> },
): Promise<NextResponse> {
  try {
    await requirePermission("public_api", "manage");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { type, id } = await params;

  if (type === "currency") {
    await prisma.currency.delete({ where: { id } });
    return NextResponse.json({ success: true });
  }

  if (type === "language") {
    await prisma.language.delete({ where: { id } });
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "Invalid type" }, { status: 400 });
}
