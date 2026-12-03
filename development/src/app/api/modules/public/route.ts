"use server";

/**
 * WebServicers — GET /api/modules/public
 * Per 05 Section 3.2
 *
 * Returns enabled module keys for the public frontend.
 * Used by Navbar/Footer to conditionally render links.
 */

import { NextResponse } from "next/server";

import { prisma } from "@/server/prisma";

export async function GET(): Promise<NextResponse> {
  const modules = await prisma.appModule.findMany({
    where: { enabled: true },
    select: { key: true },
  });

  const enabledKeys = modules.map((m) => m.key);
  return NextResponse.json({ modules: enabledKeys });
}
