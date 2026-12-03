"use server";

/**
 * WebServicers — GET /api/currencies/public
 * Returns the list of enabled currencies for the Currency switcher.
 * No authentication required.
 */

import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";

export async function GET(): Promise<NextResponse> {
  const currencies = await prisma.currency.findMany({
    where: { isActive: true },
    select: { code: true, name: true, symbol: true, rateToUsd: true, isActive: true },
    orderBy: { code: "asc" },
  });

  return NextResponse.json({ currencies });
}
