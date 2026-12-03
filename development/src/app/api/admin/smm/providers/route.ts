"use server";

/**
 * WebServicers — GET/POST/PATCH /api/admin/smm/providers
 * Manage SMM Providers directly (exempted from Central Integration Hub).
 * Fields: name, apiUrl, encrypted apiKeyEnc, balanceUsd, marginPct.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.4 (SMM Manager — Providers).
 */
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { requireAuth } from "@/server/auth/rbac-server";
import { prisma } from "@/server/prisma";
import { encrypt } from "@/server/crypto";

export async function GET(): Promise<NextResponse> {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const providers = await prisma.smmProvider.findMany({
    include: {
      _count: { select: { smmServices: true, smmOrders: true } },
    },
    orderBy: { name: "asc" },
  });

  // Mask apiKeyEnc for display (never return raw key)
  const result = providers.map((p) => ({
    id: p.id,
    name: p.name,
    apiUrl: p.apiUrl,
    apiKeyEnc: p.apiKeyEnc ? "••••••••" : null,
    hasApiKey: !!p.apiKeyEnc,
    balanceUsd: p.balanceUsd.toString(),
    isEnabled: p.isEnabled,
    marginPct: p.marginPct.toString(),
    serviceCount: p._count.smmServices,
    orderCount: p._count.smmOrders,
    updatedAt: p.updatedAt,
  }));

  return NextResponse.json({ providers: result });
}

export async function POST(req: Request): Promise<NextResponse> {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { name, apiUrl, apiKey, balanceUsd, marginPct } = body;

  if (!name || !apiUrl) {
    return NextResponse.json({ error: "Name and API URL are required" }, { status: 400 });
  }

  const apiKeyEnc = apiKey ? encrypt(apiKey) : null;

  const provider = await prisma.smmProvider.create({
    data: {
      name,
      apiUrl,
      apiKeyEnc,
      balanceUsd: balanceUsd ? new Prisma.Decimal(balanceUsd) : new Prisma.Decimal(0),
      marginPct: marginPct ? new Prisma.Decimal(marginPct) : new Prisma.Decimal(0),
      isEnabled: true,
    },
  });

  return NextResponse.json({ provider: { id: provider.id, name: provider.name, hasApiKey: !!provider.apiKeyEnc } });
}

export async function PATCH(req: Request): Promise<NextResponse> {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { id, name, apiUrl, apiKey, balanceUsd, marginPct, isEnabled } = body;

  if (!id) {
    return NextResponse.json({ error: "Provider ID required" }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (name !== undefined) data.name = name;
  if (apiUrl !== undefined) data.apiUrl = apiUrl;
  if (apiKey !== undefined) data.apiKeyEnc = encrypt(apiKey);
  if (balanceUsd !== undefined) data.balanceUsd = new Prisma.Decimal(balanceUsd);
  if (marginPct !== undefined) data.marginPct = new Prisma.Decimal(marginPct);
  if (isEnabled !== undefined) data.isEnabled = isEnabled;

  const provider = await prisma.smmProvider.update({
    where: { id },
    data,
  });

  return NextResponse.json({ provider: { id: provider.id, name: provider.name, hasApiKey: !!provider.apiKeyEnc } });
}
