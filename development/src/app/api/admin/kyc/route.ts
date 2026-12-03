"use server";

/**
 * WebServicers — GET/POST /api/admin/kyc
 * KYC document management.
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

  const where: Record<string, unknown> = {};
  if (status) where.status = status;

  const kycDocs = await prisma.kycDocument.findMany({
    where,
    include: { user: { select: { email: true, name: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ kycDocuments: kycDocs });
}

export async function POST(req: Request): Promise<NextResponse> {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { userId, documentType, documentNumber, status } = await req.json();

  if (!userId || !documentType) {
    return NextResponse.json({ error: "userId and documentType are required" }, { status: 400 });
  }

  const kyc = await prisma.kycDocument.create({
    data: {
      userId,
      documentType,
      documentNumber: documentNumber || null,
      status: status || "pending",
    },
  });

  return NextResponse.json({ kycDocument: kyc }, { status: 201 });
}
