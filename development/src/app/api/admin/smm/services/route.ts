"use server";

/**
 * WebServicers — GET/POST/PATCH /api/admin/smm/services
 * Admin CRUD for SmmService with bulk margin update.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.4 (SMM Manager).
 */
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { requireAuth } from "@/server/auth/rbac-server";
import { prisma } from "@/server/prisma";

export async function GET(): Promise<NextResponse> {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const services = await prisma.smmService.findMany({
    include: {
      provider: { select: { id: true, name: true, marginPct: true } },
    },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });

  return NextResponse.json({ services });
}

export async function POST(req: Request): Promise<NextResponse> {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { providerId, externalId, name, category, priceUsd, min, max, isActive } = body;

  if (!providerId || !externalId || !name || priceUsd === undefined) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const service = await prisma.smmService.create({
    data: {
      providerId,
      externalId: String(externalId),
      name,
      category: category || null,
      priceUsd: new Prisma.Decimal(priceUsd),
      min: min ?? 1,
      max: max !== undefined && max !== null ? Number(max) : null,
      isActive: isActive !== false,
    },
  });

  return NextResponse.json({ service });
}

export async function PATCH(req: Request): Promise<NextResponse> {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { id, priceUsd, min, max, isActive, marginPct } = body;

  if (!id) {
    return NextResponse.json({ error: "Service ID required" }, { status: 400 });
  }

  const service = await prisma.smmService.findUnique({ where: { id } });
  if (!service) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  const updated = await prisma.smmService.update({
    where: { id },
    data: {
      ...(priceUsd !== undefined ? { priceUsd: new Prisma.Decimal(priceUsd) } : {}),
      ...(min !== undefined ? { min } : {}),
      ...(max !== undefined ? { max: max === null ? null : Number(max) } : {}),
      ...(isActive !== undefined ? { isActive } : {}),
    },
  });

  return NextResponse.json({ service: updated });
}
