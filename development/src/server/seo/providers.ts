/**
 * WebServicers — SEO Waterfall Provider Client
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.4 (SEO Suite — OpenSEO Architecture)
 *
 * Queries SEO data providers (dataforseo, seranking, semrush, ahrefs, serper, mangools)
 * via Central Integration Hub credentials, with 15s timeouts, SHA-256 result caching,
 * and atomic SeoProviderBudget enforcement.
 */

import { Prisma } from "@prisma/client";
import { decrypt } from "@/server/crypto";
import { prisma } from "@/server/prisma";
import { getCache, setCache } from "@/server/seo/cache";

const DEFAULT_TIMEOUT_MS = 15000;

export interface SeoProviderConfig {
  apiKey: string;
  apiUrl?: string;
}

/**
 * Check and atomically increment provider budget spend.
 * Returns false if the provider has exceeded its cap for the period.
 */
export async function checkAndSpendBudget(
  provider: string,
  period: "daily" | "monthly",
  costUsd: number
): Promise<boolean> {
  const now = new Date();
  const resetAt =
    period === "daily"
      ? new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      : new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const result = await prisma.$transaction(async (tx) => {
    const budget = await tx.seoProviderBudget.findUnique({
      where: { provider_period: { provider, period } },
    });

    if (!budget) {
      await tx.seoProviderBudget.create({
        data: {
          provider,
          period,
          spendUsd: new Prisma.Decimal(costUsd),
          capUsd: new Prisma.Decimal(100),
          resetAt,
        },
      });
      return true;
    }

    const newSpend = budget.spendUsd.toNumber() + costUsd;
    if (newSpend > budget.capUsd.toNumber()) {
      return false;
    }

    await tx.seoProviderBudget.update({
      where: { id: budget.id },
      data: { spendUsd: new Prisma.Decimal(newSpend) },
    });
    return true;
  });

  return result;
}

/**
 * Strip undefined values from a params object so all values match
 * `string | number | boolean` for the waterfall provider call.
 */
function cleanParams(params: Record<string, string | number | boolean | undefined>): Record<string, string | number | boolean> {
  const cleaned: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined) cleaned[k] = v;
  }
  return cleaned;
}

/**
 * Query SEO data through the waterfall of providers.
 * Tries each enabled SEO/AI integration in order until one succeeds.
 * Respects SeoProviderBudget and caches results in SeoResultCache.
 */
export async function querySeoWaterfall(
  endpoint: string,
  params: Record<string, string | number | boolean | undefined>,
  cacheTtlSeconds: number = 900
): Promise<{ data: unknown; provider: string; cached: boolean }> {
  const clean = cleanParams(params);
  const cacheKeyInput = JSON.stringify({ endpoint, params: clean });
  const crypto = await import("crypto");
  const cacheKey = crypto.createHash("sha256").update(cacheKeyInput).digest("hex");

  // Check cache first
  const cached = await getCache(cacheKey);
  if (cached) {
    return { data: cached.data, provider: cached.provider ?? "unknown", cached: true };
  }

  // Fetch enabled SEO and AI integrations from Central Hub
  const integrations = await prisma.integration.findMany({
    where: {
      category: { in: ["seo", "ai"] },
      isEnabled: true,
    },
    orderBy: { updatedAt: "asc" },
  });

  let lastError: string | null = null;

  for (const integration of integrations) {
    if (!integration.configEnc) continue;

    try {
      const config = decrypt(integration.configEnc);
      const cfg = JSON.parse(config) as SeoProviderConfig;

      // Check budget before calling
      const period = "daily";
      const costEstimate = 0.01;
      const allowed = await checkAndSpendBudget(integration.slug, period, costEstimate);
      if (!allowed) continue;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

      try {
        const apiUrl = cfg.apiUrl || "https://api.example.com";
        const res = await fetch(`${apiUrl}/${endpoint}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${cfg.apiKey}`,
          },
          body: JSON.stringify(params),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!res.ok) {
          lastError = `${integration.slug} returned ${res.status}`;
          continue;
        }

        const data = await res.json();

        // Cache the result
        await setCache(cacheKey, { data, provider: integration.slug }, cacheTtlSeconds);

        return { data, provider: integration.slug, cached: false };
      } catch (err) {
        clearTimeout(timeoutId);
        lastError = err instanceof Error ? err.message : String(err);
        continue;
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
      continue;
    }
  }

  throw new Error(`All SEO providers failed for ${endpoint}: ${lastError ?? "unknown error"}`);
}
