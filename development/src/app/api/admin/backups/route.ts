"use server";

/**
 * WebServicers — GET/POST /api/admin/backups
 * Secured backups — MySQL dump, exclude plaintext .env from unencrypted zips.
 * Per 04-ADMIN-PANEL-SPEC.md Section 6.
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

  const backups = await prisma.backupRecord.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ backups });
}

export async function POST(req: Request): Promise<NextResponse> {
  try {
    await requirePermission("public_api", "manage");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { type, schedule } = await req.json();

  if (!type) {
    return NextResponse.json({ error: "type is required" }, { status: 400 });
  }

  const backup = await prisma.backupRecord.create({
    data: {
      type: type || "full",
      status: "pending",
      schedule: schedule || null,
    },
  });

  return NextResponse.json({ backup }, { status: 201 });
}
