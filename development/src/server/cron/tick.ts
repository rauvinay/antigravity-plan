/**
 * WebServicers — Cron Tick Handler
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.5 (Worker & Cron)
 *
 * HTTP-entrypoint for cron ticks. Protected by CRON_SECRET. Processes due
 * queue jobs via the queue worker (smm_dispatch, smm.sync, mail.send,
 * sms.send, gdpr_delete).
 */

import { NextResponse } from "next/server";
import { runOnce } from "@/server/queue/worker";

/**
 * Handle a cron tick. Requires a `Bearer <CRON_SECRET>` Authorization header
 * (or `X-Cron-Secret` header) matching the CRON_SECRET environment variable.
 */
export async function handleTick(req: Request): Promise<NextResponse> {
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    return NextResponse.json({ error: "Cron secret not configured" }, { status: 500 });
  }

  const auth = req.headers.get("authorization") ?? "";
  const xSecret = req.headers.get("x-cron-secret") ?? "";
  const provided = auth.replace(/^Bearer\s*/i, "") || xSecret;

  if (provided !== cronSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await runOnce();
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Tick failed" },
      { status: 500 }
    );
  }
}
