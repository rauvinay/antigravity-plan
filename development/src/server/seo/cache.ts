/**
 * WebServicers — SEO Result Cache
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.4 (SEO Suite — OpenSEO Architecture)
 *
 * SHA-256 keyed cache backed by the SeoResultCache table.
 */

import { Prisma } from "@prisma/client";
import { prisma } from "@/server/prisma";

/**
 * Get a cached result by SHA-256 cache key. Returns null if missing or expired.
 */
export async function getCache(cacheKey: string): Promise<{ data: unknown; provider: string | null } | null> {
  const entry = await prisma.seoResultCache.findUnique({
    where: { cacheKey },
  });

  if (!entry) return null;
  if (entry.expiresAt && entry.expiresAt < new Date()) {
    // Expired — clean up
    await prisma.seoResultCache.delete({ where: { cacheKey } }).catch(() => {});
    return null;
  }

  return { data: entry.data, provider: entry.provider };
}

/**
 * Set a cached result with TTL in seconds.
 */
export async function setCache(
  cacheKey: string,
  value: { data: unknown; provider: string | null },
  ttlSeconds: number
): Promise<void> {
  const expiresAt = new Date(Date.now() + ttlSeconds * 1000);

  await prisma.seoResultCache.upsert({
    where: { cacheKey },
    update: {
      data: value.data as Prisma.InputJsonValue,
      provider: value.provider,
      expiresAt,
    },
    create: {
      cacheKey,
      data: value.data as Prisma.InputJsonValue,
      provider: value.provider,
      ttl: ttlSeconds,
      expiresAt,
    },
  });
}

/**
 * Clear expired cache entries.
 */
export async function clearExpiredCache(): Promise<number> {
  const result = await prisma.seoResultCache.deleteMany({
    where: {
      expiresAt: { lt: new Date() },
    },
  });
  return result.count;
}
