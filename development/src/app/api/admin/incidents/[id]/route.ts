"use server";

/**
 * WebServicers — GET/PATCH/DELETE /api/admin/incidents/[id]
 * Incident CRUD detail for admin.
 * Per 04-ADMIN-PANEL-SPEC.md Section 2.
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

  const incident = await prisma.incident.findUnique({ where: { id } });
  if (!incident) {
    return NextResponse.json({ error: "Incident not found" }, { status: 404 });
  }

  return NextResponse.json({ incident });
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
  const { title, severity, description, status } = await req.json();

  const incident = await prisma.incident.update({
    where: { id },
    data: {
      ...(title !== undefined && { title }),
      ...(severity !== undefined && { severity }),
      ...(description !== undefined && { description }),
      ...(status !== undefined && { status }),
    },
  });

  return NextResponse.json({ incident });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    await requirePermission("support_helpdesk", "manage");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;

  await prisma.incident.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
