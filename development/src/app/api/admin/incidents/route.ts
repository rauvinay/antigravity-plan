"use server";

/**
 * WebServicers — GET/POST /api/admin/incidents
 * Incident CRUD for admin.
 * Per 04-ADMIN-PANEL-SPEC.md Section 2.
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
  const severity = searchParams.get("severity");

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (severity) where.severity = severity;

  const incidents = await prisma.incident.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ incidents });
}

export async function POST(req: Request): Promise<NextResponse> {
  try {
    await requirePermission("support_helpdesk", "manage");
  } catch {
    return NextResponse.json({ error: "Forbidden: requires manage permission on support_helpdesk" }, { status: 403 });
  }

  const { title, severity, description, status } = await req.json();

  if (!title) {
    return NextResponse.json({ error: "title is required" }, { status: 400 });
  }

  const incident = await prisma.incident.create({
    data: {
      title,
      severity: severity || "INFO",
      description: description || null,
      status: status || "OPEN",
    },
  });

  return NextResponse.json({ incident }, { status: 201 });
}
