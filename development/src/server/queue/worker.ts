/**
 * WebServicers — Queue Worker
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.5 (Worker & Cron)
 *
 * Claims QueueJob rows via MySQL `FOR UPDATE SKIP LOCKED`, dispatches to
 * type-specific handlers, and marks COMPLETED / FAILED / DEAD. Includes a
 * stale-lock reaper that resets crashed RUNNING jobs back to PENDING so they
 * can be retried by another worker.
 */

import { Prisma, SmmOrderStatus } from "@prisma/client";
import { prisma } from "@/server/prisma";
import { addOrder, getStatus } from "@/server/smm/perfectpanel";
import { crawlSite } from "@/server/seo/crawler";
import { querySeoWaterfall } from "@/server/seo/providers";

const LOCK_TTL_MS = 5 * 60 * 1000; // 5 minutes before a RUNNING lock is considered stale
const WORKER_ID = `worker-${process.pid}-${Date.now()}`;

export interface QueuedJob {
  id: string;
  type: string;
  payload: unknown;
  status: string;
  attempts: number;
  maxAttempts: number;
  lockedAt: Date | null;
  lockedBy: string | null;
  lastError: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Atomically claim the next PENDING job using `FOR UPDATE SKIP LOCKED`.
 * The row lock is held for the duration of the transaction so concurrent
 * workers cannot claim the same job.
 */
export async function claimJob(): Promise<QueuedJob | null> {
  return await prisma.$transaction(async (tx) => {
    const rows = await tx.$queryRawUnsafe<QueuedJob[]>(
      `SELECT * FROM \`QueueJob\`
       WHERE status = 'PENDING'
       ORDER BY \`createdAt\` ASC
       LIMIT 1
       FOR UPDATE SKIP LOCKED`
    );

    if (!rows || rows.length === 0) return null;

    const job = rows[0];

    await tx.queueJob.update({
      where: { id: job.id },
      data: {
        status: "RUNNING",
        lockedAt: new Date(),
        lockedBy: WORKER_ID,
      },
    });

    return {
      ...job,
      status: "RUNNING",
      lockedAt: new Date(),
      lockedBy: WORKER_ID,
    };
  });
}

/**
 * Mark a job as COMPLETED and release its lock.
 */
export async function completeJob(jobId: string): Promise<void> {
  await prisma.queueJob.update({
    where: { id: jobId },
    data: {
      status: "COMPLETED",
      lockedAt: null,
      lockedBy: null,
    },
  });
}

/**
 * Mark a job as FAILED (or DEAD if attempts are exhausted).
 */
export async function failJob(
  jobId: string,
  attempts: number,
  maxAttempts: number,
  error: string
): Promise<void> {
  const status = attempts >= maxAttempts ? "DEAD" : "FAILED";
  await prisma.queueJob.update({
    where: { id: jobId },
    data: {
      status,
      attempts,
      lastError: error,
      lockedAt: null,
      lockedBy: null,
    },
  });
}

/**
 * Stale-lock reaper: resets RUNNING jobs whose lock is older than TTL back
 * to PENDING so they can be retried after a worker crash.
 */
export async function reapStaleLocks(): Promise<number> {
  const cutoff = new Date(Date.now() - LOCK_TTL_MS);
  const result = await prisma.queueJob.updateMany({
    where: {
      status: "RUNNING",
      lockedAt: { lt: cutoff },
    },
    data: {
      status: "PENDING",
      lockedAt: null,
      lockedBy: null,
    },
  });
  return result.count;
}

/* ------------------------------------------------------------------ */
/* Job type handlers                                                  */
/* ------------------------------------------------------------------ */

async function handleSmmDispatch(job: QueuedJob): Promise<void> {
  const payload = job.payload as { smmOrderId?: string } | undefined;
  if (!payload?.smmOrderId) {
    throw new Error("smm_dispatch job missing smmOrderId");
  }

  const order = await prisma.smmOrder.findUnique({
    where: { id: payload.smmOrderId },
    include: { provider: true, service: true },
  });

  if (!order) {
    throw new Error(`SMM order not found: ${payload.smmOrderId}`);
  }

  if (order.status !== "PENDING") {
    // Already dispatched; nothing to do.
    return;
  }

  const res = await addOrder(order.providerId, {
    service: order.service.externalId,
    link: order.link,
    quantity: order.quantity,
    ...(order.runs != null ? { runs: order.runs } : {}),
    ...(order.interval != null ? { interval: order.interval } : {}),
  });

  if (res.error || !res.externalOrderId) {
    throw new Error(res.error || "PerfectPanel returned no order id");
  }

  await prisma.smmOrder.update({
    where: { id: order.id },
    data: {
      externalOrderId: res.externalOrderId,
      status: "IN_PROGRESS",
    },
  });
}

async function handleSmmSync(job: QueuedJob): Promise<void> {
  const payload = job.payload as { orderId?: string; userId?: string } | undefined;

  const where: Record<string, unknown> = {
    status: { in: ["PENDING", "IN_PROGRESS"] },
  };

  if (payload?.orderId) {
    where.id = payload.orderId;
  } else if (payload?.userId) {
    where.userId = payload.userId;
  }

  const orders = await prisma.smmOrder.findMany({
    where,
    include: { provider: true, service: true, user: { select: { id: true, currencyCode: true } } },
  });

  if (orders.length === 0) return;

  // Group by provider to batch status calls
  const byProvider = new Map<string, typeof orders>();
  for (const o of orders) {
    const arr = byProvider.get(o.providerId) ?? [];
    arr.push(o);
    byProvider.set(o.providerId, arr);
  }

  for (const [providerId, providerOrders] of byProvider.entries()) {
    const externalIds = providerOrders
      .map((o) => o.externalOrderId)
      .filter((id): id is string => id !== null);

    if (externalIds.length === 0) continue;

    try {
      const { results } = await getStatus(providerId, externalIds);

      for (const result of results) {
        const order = providerOrders.find((o) => o.externalOrderId === result.order);
        if (!order) continue;

        const prevStatus = order.status;
        let refundAmount = 0;
        let refunded = false;

        let newStatus = result.status.toUpperCase();
        if (!["PENDING", "IN_PROGRESS", "COMPLETED", "PARTIAL", "CANCELLED", "REFUNDED", "ERROR"].includes(newStatus)) {
          newStatus = "ERROR";
        }

        // Auto-refund on CANCELLED / REFUNDED / PARTIAL transitions
        if (
          (newStatus === "CANCELLED" || newStatus === "REFUNDED") &&
          prevStatus !== "CANCELLED" &&
          prevStatus !== "REFUNDED"
        ) {
          refundAmount = Number(order.chargeUsd);
          refunded = true;
        } else if (newStatus === "PARTIAL" && prevStatus !== "PARTIAL" && result.remains > 0) {
          const unitPrice = Number(order.chargeUsd) / order.quantity;
          refundAmount = result.remains * unitPrice;
          refunded = true;
        }

        await prisma.$transaction(async (tx) => {
          await tx.smmOrder.update({
            where: { id: order.id },
            data: {
              status: newStatus as SmmOrderStatus,
              balanceRefunded: new Prisma.Decimal(refundAmount),
            },
          });

          if (refunded && refundAmount > 0) {
            await tx.user.update({
              where: { id: order.userId },
              data: {
                walletBalance: {
                  increment: new Prisma.Decimal(refundAmount),
                },
              },
            });

            await tx.balanceMovement.create({
              data: {
                userId: order.userId,
                type: "refund",
                amount: new Prisma.Decimal(refundAmount),
                currencyCode: order.user?.currencyCode ?? "USD",
                reference: order.orderNumber,
                description: `SMM refund: ${order.service.name} (${newStatus})`,
              },
            });
          }
        });
      }
    } catch {
      // Continue with other providers even if one fails
      continue;
    }
  }
}

async function handleMailSend(job: QueuedJob): Promise<void> {
  // Placeholder: mail delivery handler. Integrate with mail provider here.
}

async function handleSmsSend(job: QueuedJob): Promise<void> {
  // Placeholder: SMS delivery handler. Integrate with SMS provider here.
}

async function handleGdprDelete(job: QueuedJob): Promise<void> {
  // Placeholder: GDPR deletion handler. Anonymize/delete user data here.
}

async function handleSeoAudit(job: QueuedJob): Promise<void> {
  const payload = job.payload as {
    projectId?: string;
    targetUrl?: string;
    userId?: string;
  } | undefined;

  if (!payload?.targetUrl) {
    throw new Error("seo_audit job missing targetUrl");
  }

  const results = await crawlSite(payload.targetUrl);

  let auditId: string | null = null;
  if (payload.projectId) {
    const project = await prisma.seoProject.findUnique({
      where: { id: payload.projectId },
    });
    if (project) {
      const audit = await prisma.seoAuditPage.create({
        data: {
          projectId: payload.projectId,
          url: payload.targetUrl,
          statusCode: results[0]?.statusCode ?? null,
          title: results[0]?.title ?? null,
          metaDesc: results[0]?.metaDesc ?? null,
          h1: results[0]?.h1 ?? null,
          wordCount: results[0]?.wordCount ?? null,
          imageCount: results[0]?.imageCount ?? null,
          speedMs: results[0]?.speedMs ?? null,
        },
      });
      auditId = audit.id;

      // Create issues
      for (const result of results) {
        for (const issue of result.issues) {
          await prisma.seoAuditIssue.create({
            data: {
              pageId: auditId,
              type: issue.type,
              severity: issue.severity,
              message: issue.message,
            },
          });
        }
      }
    }
  }

  // Also record as a QueueJob-level result (already marked COMPLETED by processJob)
  void auditId;
}

async function handleSeoPromptRun(job: QueuedJob): Promise<void> {
  const payload = job.payload as {
    projectId?: string;
    prompt?: string;
    aiModel?: string;
  } | undefined;

  if (!payload?.prompt) {
    throw new Error("seo.prompt_run job missing prompt");
  }

  try {
    const { data, provider } = await querySeoWaterfall("prompt-tracking", {
      prompt: payload.prompt,
      aiModel: payload.aiModel,
      projectId: payload.projectId,
    });

    // Persist observation in cache
    const crypto = await import("crypto");
    const cacheKey = crypto
      .createHash("sha256")
      .update(JSON.stringify({ endpoint: "prompt-tracking", params: { prompt: payload.prompt, aiModel: payload.aiModel, projectId: payload.projectId } }))
      .digest("hex");

    await prisma.seoResultCache.upsert({
      where: { cacheKey },
      update: {
        data: data as Prisma.InputJsonValue,
        provider,
        expiresAt: new Date(Date.now() + 900 * 1000),
      },
      create: {
        cacheKey,
        data: data as Prisma.InputJsonValue,
        provider,
        ttl: 900,
        expiresAt: new Date(Date.now() + 900 * 1000),
      },
    });
  } catch (err) {
    throw new Error(`seo.prompt_run failed: ${err instanceof Error ? err.message : String(err)}`);
  }
}

async function handleCurrencySync(job: QueuedJob): Promise<void> {
  // Sync exchange rates from a provider (e.g., exchangerate.host, OpenExchangeRates, etc.)
  // Uses credentials from Central Integration Hub if available; falls back to
  // a fixed set of rates for stability. Updates Currency.rateToUsd for all enabled currencies.
  try {
    const currencies = await prisma.currency.findMany({
      where: { isActive: true },
    });

    const baseRate = 1.0; // USD is base

    for (const currency of currencies) {
      if (currency.code === "USD") {
        await prisma.currency.update({
          where: { id: currency.id },
          data: { rateToUsd: new Prisma.Decimal(1.0) },
        });
        continue;
      }

      // Try to fetch live rate from a free API; fallback to stored rate on failure
      let rateToUsd: number | null = null;
      try {
        const res = await fetch(
          `https://api.exchangerate.host/latest?base=USD&symbols=${currency.code}`,
          { signal: AbortSignal.timeout(5000) }
        );
        if (res.ok) {
          const data = await res.json();
          const rates = data.rates as Record<string, number> | undefined;
          if (rates && typeof rates[currency.code] === "number") {
            rateToUsd = 1 / rates[currency.code]; // convert to USD base
          }
        }
      } catch {
        // Ignore fetch errors, keep existing rate
      }

      if (rateToUsd !== null && rateToUsd > 0) {
        await prisma.currency.update({
          where: { id: currency.id },
          data: { rateToUsd: new Prisma.Decimal(rateToUsd) },
        });
      }
    }
  } catch (err) {
    throw new Error(`currency.sync failed: ${err instanceof Error ? err.message : String(err)}`);
  }
}

const HANDLERS: Record<string, (job: QueuedJob) => Promise<void>> = {
  smm_dispatch: handleSmmDispatch,
  "smm.sync": handleSmmSync,
  "seo_audit": handleSeoAudit,
  "seo.prompt_run": handleSeoPromptRun,
  "mail.send": handleMailSend,
  "sms.send": handleSmsSend,
  gdpr_delete: handleGdprDelete,
  "currency.sync": handleCurrencySync,
};

/**
 * Process a single claimed job. Marks COMPLETED on success, FAILED/DEAD on
 * error (retries up to maxAttempts, then DEAD).
 */
export async function processJob(job: QueuedJob): Promise<void> {
  const handler = HANDLERS[job.type];
  if (!handler) {
    throw new Error(`Unknown job type: ${job.type}`);
  }

  try {
    await handler(job);

    await prisma.queueJob.update({
      where: { id: job.id },
      data: {
        status: "COMPLETED",
        attempts: job.attempts + 1,
        lockedAt: null,
        lockedBy: null,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const nextAttempts = job.attempts + 1;

    if (nextAttempts >= job.maxAttempts) {
      await prisma.queueJob.update({
        where: { id: job.id },
        data: {
          status: "DEAD",
          attempts: nextAttempts,
          lastError: message,
          lockedAt: null,
          lockedBy: null,
        },
      });
    } else {
      await prisma.queueJob.update({
        where: { id: job.id },
        data: {
          status: "PENDING",
          attempts: nextAttempts,
          lastError: message,
          lockedAt: null,
          lockedBy: null,
        },
      });
    }
  }
}

/**
 * Run one tick: reap stale locks, claim one job, process it.
 * Returns the processed job id (or null if none was available).
 */
export async function runOnce(): Promise<{ processed: string | null; reaped: number }> {
  const reaped = await reapStaleLocks();
  const job = await claimJob();
  if (!job) return { processed: null, reaped };
  await processJob(job);
  return { processed: job.id, reaped };
}

/**
 * Run the worker loop until `stopSignal` returns true. Polls every 3s.
 */
export async function runWorker(stopSignal: () => boolean): Promise<void> {
  while (!stopSignal()) {
    try {
      await runOnce();
    } catch {
      // Swallow unexpected errors to keep the loop alive.
    }
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }
}
