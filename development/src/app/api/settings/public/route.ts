"use server";

/**
 * WebServicers — GET /api/settings/public
 * Returns public-facing settings (brand_name, ai_copilot_config, site_announcement, etc.)
 * No authentication required — only isPublic: true settings are exposed.
 */

import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";

export async function GET(): Promise<NextResponse> {
  const settings = await prisma.setting.findMany({
    where: { isPublic: true },
    select: { key: true, value: true, type: true },
  });

  const map: Record<string, string> = {};
  for (const s of settings) {
    map[s.key] = s.value;
  }

  return NextResponse.json({ settings: map });
}
