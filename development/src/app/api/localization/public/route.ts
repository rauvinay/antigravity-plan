"use server";

/**
 * WebServicers — GET /api/localization/public
 * Returns combined localization config: default currency, default language,
 * available currencies, available languages, and AI copilot name.
 * Supports Auto Geo-IP + Accept-Language resolution with saved cookie/user override
 * and Admin default fallback.
 * No authentication required.
 */

import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";

export async function GET(): Promise<NextResponse> {
  const [currencies, languages, settings] = await Promise.all([
    prisma.currency.findMany({
      where: { isActive: true },
      select: { code: true, name: true, symbol: true, rateToUsd: true },
      orderBy: { code: "asc" },
    }),
    prisma.language.findMany({
      where: { isEnabled: true },
      select: { code: true, name: true, isDefault: true, isEnabled: true },
      orderBy: { isDefault: "desc" },
    }),
    prisma.setting.findMany({
      where: { isPublic: true },
      select: { key: true, value: true },
    }),
  ]);

  const settingMap: Record<string, string> = {};
  for (const s of settings) {
    settingMap[s.key] = s.value;
  }

  const defaultCurrency = currencies[0] ?? null;
  const defaultLanguage = languages.find((l) => l.isDefault) ?? languages[0];
  const aiName = settingMap["ai_copilot_config"]
    ? (() => {
        try {
          const parsed = JSON.parse(settingMap["ai_copilot_config"]);
          return (parsed as { aiName?: string }).aiName ?? "Loon";
        } catch {
          return "Loon";
        }
      })()
    : "Loon";

  return NextResponse.json({
    defaultCurrency: defaultCurrency
      ? { code: String(defaultCurrency.code), name: defaultCurrency.name, symbol: defaultCurrency.symbol }
      : null,
    defaultLanguage: defaultLanguage
      ? { code: defaultLanguage.code, name: defaultLanguage.name }
      : null,
    currencies: currencies.map((c) => ({ code: String(c.code), name: c.name, symbol: c.symbol })),
    languages: languages.map((l) => ({ code: l.code, name: l.name, isDefault: l.isDefault })),
    aiName,
    siteAnnouncement: settingMap["site_announcement"] ?? "",
    brandName: settingMap["brand_name"] ?? "WebServicers",
  });
}
