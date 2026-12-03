/**
 * WebServicers — SEO Waterfall Provider Client
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.4 (SEO Suite — OpenSEO Architecture)
 *
 * Queries SEO data providers (dataforseo, seranking, semrush, ahrefs, serper, mangools)
 * via Central Integration Hub credentials, with 15s timeouts, SHA-256 result caching,
 * and atomic SeoProviderBudget enforcement.
 *
 * Also enforces SeoPlanEntitlement / SeoUserCreditBalance gating and logs every
 * request to SeoRequestLog.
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
 * Log a SeoRequestLog entry for telemetry and billing.
 */
async function logSeoRequest({
  userId,
  projectId,
  endpoint,
  provider,
  statusCode,
  responseMs,
  costUsd,
}: {
  userId?: string;
  projectId?: string;
  endpoint: string;
  provider?: string;
  statusCode?: number;
  responseMs?: number;
  costUsd?: number;
}) {
  await prisma.seoRequestLog.create({
    data: {
      userId: userId ?? null,
      projectId: projectId ?? null,
      endpoint,
      provider: provider ?? null,
      statusCode: statusCode ?? null,
      responseMs: responseMs ?? null,
      costUsd: costUsd ? new Prisma.Decimal(costUsd) : new Prisma.Decimal(0),
    },
  }).catch(() => {}); // Best-effort logging; never fail the request
}

/**
 * Check plan entitlement and credit balance for a user/project before serving
 * an SEO endpoint. Returns { allowed, remainingCredits } or throws if not allowed.
 */
async function checkEntitlements({
  userId,
  endpoint,
  costCredits = 1,
}: {
  userId: string;
  endpoint: string;
  costCredits?: number;
}): Promise<{ allowed: boolean; remainingCredits: number }> {
  // Get the user's credit balance
  const creditBalance = await prisma.seoUserCreditBalance.findUnique({
    where: { userId },
  });

  if (!creditBalance) {
    // No balance record — create one with 0 credits
    await prisma.seoUserCreditBalance.create({
      data: { userId, balance: 0 },
    });
    return { allowed: false, remainingCredits: 0 };
  }

  if (creditBalance.balance < costCredits) {
    return { allowed: false, remainingCredits: creditBalance.balance };
  }

  // Check plan entitlement for this endpoint
  // We look up the user's plan via SeoPlanEntitlement; for now, any enabled
  // entitlement for the endpoint allows the request (plan key is resolved
  // from the user's subscription elsewhere). The credit balance is the hard gate.
  const entitlement = await prisma.seoPlanEntitlement.findFirst({
    where: {
      endpoint,
      isEnabled: true,
    },
  });

  if (!entitlement) {
    return { allowed: false, remainingCredits: creditBalance.balance };
  }

  // Deduct credits atomically
  await prisma.seoUserCreditBalance.update({
    where: { userId },
    data: { balance: { decrement: costCredits } },
  });

  return {
    allowed: true,
    remainingCredits: creditBalance.balance - costCredits,
  };
}

/**
 * Query SEO data through the waterfall of providers.
 * Tries each enabled SEO/AI integration in order until one succeeds.
 * Respects SeoProviderBudget and caches results in SeoResultCache.
 * Enforces entitlements + credit gating and logs SeoRequestLog.
 */
export async function querySeoWaterfall(
  endpoint: string,
  params: Record<string, string | number | boolean | undefined>,
  cacheTtlSeconds: number = 900,
  opts?: { userId?: string; projectId?: string; costCredits?: number }
): Promise<{ data: unknown; provider: string; cached: boolean }> {
  const userId = opts?.userId;
  const projectId = opts?.projectId;
  const costCredits = opts?.costCredits ?? 1;

  // Entitlement + credit gate (skip if no userId provided, e.g. internal worker)
  if (userId) {
    const entitlement = await checkEntitlements({ userId, endpoint, costCredits });
    if (!entitlement.allowed) {
      throw new Error(
        `SEO entitlement exceeded for ${endpoint}: ${entitlement.remainingCredits} credits remaining`
      );
    }
  }

  const clean = cleanParams(params);
  const cacheKeyInput = JSON.stringify({ endpoint, params: clean });
  const crypto = await import("crypto");
  const cacheKey = crypto.createHash("sha256").update(cacheKeyInput).digest("hex");

  const startTime = Date.now();

  // Check cache first
  const cached = await getCache(cacheKey);
  if (cached) {
    if (userId) {
      await logSeoRequest({
        userId,
        projectId,
        endpoint,
        provider: cached.provider ?? undefined,
        statusCode: 200,
        responseMs: Date.now() - startTime,
        costUsd: 0,
      });
    }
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

        if (userId) {
          await logSeoRequest({
            userId,
            projectId,
            endpoint,
            provider: integration.slug,
            statusCode: res.status,
            responseMs: Date.now() - startTime,
            costUsd: costEstimate,
          });
        }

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

  if (userId) {
    await logSeoRequest({
      userId,
      projectId,
      endpoint,
      provider: undefined,
      statusCode: undefined,
      responseMs: Date.now() - startTime,
      costUsd: 0,
    });
  }

  throw new Error(`All SEO providers failed for ${endpoint}: ${lastError ?? "unknown error"}`);
}
