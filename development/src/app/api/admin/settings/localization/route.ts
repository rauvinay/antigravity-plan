"use server";

/**
 * WebServicers — GET/POST/PATCH /api/admin/settings/localization
 * Localization settings — currency CRUD, language manager, Geo-IP detection.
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

  const [currencies, languages] = await Promise.all([
    prisma.currency.findMany({ orderBy: { code: "asc" } }),
    prisma.language.findMany({ orderBy: { code: "asc" } }),
  ]);

  const aiName = await prisma.setting.findUnique({
    where: { key: "ai_copilot_config" },
    select: { value: true },
  });

  return NextResponse.json({
    currencies,
    languages,
    aiName: aiName ? JSON.parse(aiName.value).aiName ?? "Loon" : "Loon",
  });
}

export async function POST(req: Request): Promise<NextResponse> {
  try {
    await requirePermission("public_api", "manage");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { type, ...data } = await req.json();

  if (type === "currency") {
    const currency = await prisma.currency.create({
      data: {
        code: data.code,
        name: data.name,
        symbol: data.symbol,
        rateToUsd: data.rateToUsd ?? 1.00,
        isActive: data.isActive !== false,
      },
    });
    return NextResponse.json({ currency }, { status: 201 });
  }

  if (type === "language") {
    const language = await prisma.language.create({
      data: {
        code: data.code,
        name: data.name,
        isEnabled: data.isEnabled !== false,
        isDefault: data.isDefault === true,
      },
    });
    return NextResponse.json({ language }, { status: 201 });
  }

  return NextResponse.json({ error: "Invalid type" }, { status: 400 });
}

export async function PATCH(req: Request): Promise<NextResponse> {
  try {
    await requirePermission("public_api", "manage");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { type, id, ...data } = await req.json();

  if (type === "currency" && id) {
    const currency = await prisma.currency.update({
      where: { id },
      data: {
        ...(data.code !== undefined && { code: data.code }),
        ...(data.name !== undefined && { name: data.name }),
        ...(data.symbol !== undefined && { symbol: data.symbol }),
        ...(data.rateToUsd !== undefined && { rateToUsd: data.rateToUsd }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
      },
    });
    return NextResponse.json({ currency });
  }

  if (type === "language" && id) {
    const language = await prisma.language.update({
      where: { id },
      data: {
        ...(data.code !== undefined && { code: data.code }),
        ...(data.name !== undefined && { name: data.name }),
        ...(data.isEnabled !== undefined && { isEnabled: data.isEnabled }),
        ...(data.isDefault !== undefined && { isDefault: data.isDefault }),
      },
    });
    return NextResponse.json({ language });
  }

  return NextResponse.json({ error: "Invalid type or missing id" }, { status: 400 });
}
