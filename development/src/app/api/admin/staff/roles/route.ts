"use server";

/**
 * WebServicers — GET /api/admin/staff/roles
 * Staff role management.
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

  const roles = await prisma.rolePermission.findMany({
    select: { role: true, module: true, action: true },
    distinct: ["role"],
  });

  const uniqueRoles = [...new Set(roles.map((r) => r.role))];

  return NextResponse.json({ roles: uniqueRoles });
}
