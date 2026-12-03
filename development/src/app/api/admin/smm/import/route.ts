"use server";

/**
 * WebServicers — POST /api/admin/smm/import
 * Fetch live PerfectPanel catalog (action=services), preview margin markup,
 * and bulk-upsert into SmmService.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.4 (Import Services & Pricing).
 */
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { requireAuth } from "@/server/auth/rbac-server";
import { prisma } from "@/server/prisma";
import { getServices } from "@/server/smm/perfectpanel";

export async function POST(req: Request): Promise<NextResponse> {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { providerId, marginPct } = body;

  if (!providerId) {
    return NextResponse.json({ error: "Provider ID required" }, { status: 400 });
  }

  const provider = await prisma.smmProvider.findUnique({
    where: { id: providerId },
  });

  if (!provider) {
    return NextResponse.json({ error: "Provider not found" }, { status: 404 });
  }

  const markup = marginPct !== undefined ? Number(marginPct) : Number(provider.marginPct);

  // Fetch live catalog from PerfectPanel
  const { services, error } = await getServices(providerId);
  if (error) {
    return NextResponse.json({ error: `PerfectPanel error: ${error}` }, { status: 400 });
  }

  // Preview: compute retail price with markup
  const preview = services.map((s) => {
    const wholesalePrice = s.price; // PerfectPanel price
    const retailPrice = wholesalePrice * (1 + markup / 100);
    return {
      externalId: s.service,
      name: s.name,
      category: s.category,
      min: s.min,
      max: s.max || null,
      retailPrice: Math.round(retailPrice * 100) / 100,
      wholesalePrice,
      markup,
    };
  });

  // Bulk upsert
  const upserted = await prisma.$transaction(
    preview.map((p) =>
      prisma.smmService.upsert({
        where: {
          providerId_externalId: { providerId, externalId: p.externalId },
        },
        update: {
          name: p.name,
          category: p.category,
          priceUsd: new Prisma.Decimal(p.retailPrice),
          min: p.min,
          max: p.max,
          isActive: true,
        },
        create: {
          providerId,
          externalId: p.externalId,
          name: p.name,
          category: p.category,
          priceUsd: new Prisma.Decimal(p.retailPrice),
          min: p.min,
          max: p.max,
          isActive: true,
        },
      })
    )
  );

  return NextResponse.json({
    imported: upserted.length,
    preview,
    marginPct: markup,
  });
}
