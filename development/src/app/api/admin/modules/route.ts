"use server";

/**
 * WebServicers — GET/PATCH /api/admin/modules
 * Per 04-ADMIN-PANEL-SPEC.md Section 2.2
 *
 * App & Modules Toggle System - enables/disables platform systems.
 * Backed by AppModule table.
 */

import { NextResponse } from "next/server";

import { requireAuth, requirePermission } from "@/server/auth/rbac-server";
import { prisma } from "@/server/prisma";

export async function GET(_req: Request): Promise<NextResponse> {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const modules = await prisma.appModule.findMany({
    select: {
      key: true,
      name: true,
      description: true,
      enabled: true,
      betaOnly: true,
      rolloutPercent: true,
      maintenanceMode: true,
      configJson: true,
      sortOrder: true,
    },
    orderBy: { sortOrder: "asc" },
  });

  return NextResponse.json({ modules });
}

export async function PATCH(req: Request): Promise<NextResponse> {
  try {
    await requirePermission("public_api", "manage");
  } catch {
    return NextResponse.json({ error: "Forbidden: requires manage permission on public_api" }, { status: 403 });
  }

  const { key, enabled, betaOnly, rolloutPercent, maintenanceMode } = await req.json();

  if (!key || typeof enabled !== "boolean") {
    return NextResponse.json({ error: "key and enabled (boolean) are required" }, { status: 400 });
  }

  const updatedModule = await prisma.appModule.update({
    where: { key },
    data: {
      enabled,
      ...(betaOnly !== undefined && { betaOnly }),
      ...(rolloutPercent !== undefined && { rolloutPercent }),
      ...(maintenanceMode !== undefined && { maintenanceMode }),
    },
  });

  return NextResponse.json({ success: true, module: updatedModule });
}
