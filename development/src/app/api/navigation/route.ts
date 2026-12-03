"use server";

/**
 * WebServicers — GET /api/navigation
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.2
 * Returns NavigationItem + Setting for Navbar/Footer (DB-driven public chrome).
 */

import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";

export async function GET(): Promise<NextResponse> {
  const [navItems, settings] = await Promise.all([
    prisma.navigationItem.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.setting.findMany({
      where: { isPublic: true },
    }),
  ]);

  const settingMap: Record<string, string> = {};
  for (const s of settings) {
    settingMap[s.key] = s.value;
  }

  return NextResponse.json({
    navigation: navItems,
    settings: settingMap,
  });
}
