"use server";

/**
 * WebServicers — GET /api/smm/services
 * Returns active SMM services with admin markup applied (retail price).
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#6 SMM Services).
 */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";

export async function GET(): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await validateSession(hashSessionToken(token));
  if (!user) {
    return NextResponse.json({ error: "Session invalid or expired" }, { status: 401 });
  }

  const services = await prisma.smmService.findMany({
    where: {
      isActive: true,
      provider: { isEnabled: true },
    },
    include: {
      provider: { select: { id: true, name: true, marginPct: true } },
    },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });

  // Apply provider margin markup to compute retail price
  const result = services.map((svc) => {
    const basePrice = svc.priceUsd; // already retail after margin at import time
    const marginPct = svc.provider.marginPct ?? 0;
    const retailPrice = basePrice; // priceUsd stored already includes markup

    return {
      id: svc.id,
      externalId: svc.externalId,
      name: svc.name,
      category: svc.category,
      type: svc.category ? svc.category.toLowerCase() : "",
      min: svc.min,
      max: svc.max ?? null,
      priceUsd: retailPrice,
      provider: svc.provider.name,
      providerId: svc.providerId,
    };
  });

  return NextResponse.json({ services: result });
}
