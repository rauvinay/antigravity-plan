"use server";

/**
 * WebServicers — GET/POST /api/admin/gdpr
 * GDPR data erasure and consent management.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.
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

  const users = await prisma.user.findMany({
    where: { role: "USER" },
    select: { id: true, email: true, name: true, gdprConsent: true, gdprConsentedAt: true, status: true, createdAt: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ users });
}

export async function POST(req: Request): Promise<NextResponse> {
  try {
    await requirePermission("public_api", "manage");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { userId, action } = await req.json();

  if (!userId || !action) {
    return NextResponse.json({ error: "userId and action are required" }, { status: 400 });
  }

  if (action === "erase") {
    // GDPR erasure — anonymize user data
    await prisma.user.update({
      where: { id: userId },
      data: {
        email: `deleted_${userId}@example.invalid`,
        name: "Deleted User",
        passwordHash: null,
        gdprConsent: false,
        status: "SUSPENDED",
      },
    });
    return NextResponse.json({ success: true, action: "erased" });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
