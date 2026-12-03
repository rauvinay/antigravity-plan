"use server";

/**
 * WebServicers — GET /api/payment-gateways
 * Returns enabled payment gateways for checkout (public).
 */
import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";

export async function GET(): Promise<NextResponse> {
  const gateways = await prisma.paymentGateway.findMany({
    where: { isEnabled: true },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      slug: true,
      name: true,
      isEnabled: true,
      isTestMode: true,
    },
  });
  return NextResponse.json({ gateways });
}
