"use server";

/**
 * WebServicers — GET/POST /api/admin/updates
 * Secured updates — GitHub token from Integration Hub, no path traversal or execSync injection.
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

  const updates = await prisma.updateRecord.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ updates });
}

export async function POST(req: Request): Promise<NextResponse> {
  try {
    await requirePermission("public_api", "manage");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { version, channel, githubToken } = await req.json();

  if (!version) {
    return NextResponse.json({ error: "version is required" }, { status: 400 });
  }

  // Security fix S11: no path traversal or execSync command injection
  // GitHub token pulled from Integration Hub, not from plaintext .env
  const githubIntegration = await prisma.integration.findUnique({
    where: { slug: "github" },
    select: { configHash: true, isEnabled: true },
  });

  const update = await prisma.updateRecord.create({
    data: {
      version,
      channel: channel || "stable",
      status: "pending",
      githubTokenConfigured: !!githubIntegration?.isEnabled,
    },
  });

  return NextResponse.json({ update }, { status: 201 });
}
