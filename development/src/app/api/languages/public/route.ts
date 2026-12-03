"use server";

/**
 * WebServicers — GET /api/languages/public
 * Returns the list of enabled languages for the Language switcher.
 * No authentication required.
 */

import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";

export async function GET(): Promise<NextResponse> {
  const languages = await prisma.language.findMany({
    where: { isEnabled: true },
    select: { code: true, name: true, isDefault: true, isEnabled: true },
    orderBy: { isDefault: "desc" },
  });

  return NextResponse.json({ languages });
}
