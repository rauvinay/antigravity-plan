/**
 * WebServicers — PerfectPanel API v2 Client
 * Per 00-MASTER-INDEX-AND-EXECUTION-GUIDE.md Section 3 (SMM Engine)
 * and 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.3 (SMM Panel).
 *
 * Base protocol: POST application/x-www-form-urlencoded to provider.apiUrl
 * with `key` + `action`. 10s AbortController timeout on every call.
 * Decrypts SmmProvider.apiKeyEnc via src/server/crypto.ts.
 */

import { decrypt } from "@/server/crypto";
import { prisma } from "@/server/prisma";

const DEFAULT_TIMEOUT_MS = 10000;

/**
 * Raw response from PerfectPanel v2.
 */
export interface PerfectPanelResponse {
  order?: string;
  charge?: number;
  start_count?: number;
  status?: string;
  remains?: number;
  currency?: string;
  balance?: number;
  error?: string;
}

/**
 * Call the PerfectPanel v2 API for a given provider.
 * Decrypts apiKeyEnc from the provider record and sends form-urlencoded POST.
 * Throws on non-2xx or on timeout.
 */
export async function callPerfectPanel(
  providerId: string,
  action: string,
  extraParams: Record<string, string | number | boolean> = {}
): Promise<PerfectPanelResponse> {
  const provider = await prisma.smmProvider.findUnique({
    where: { id: providerId },
  });

  if (!provider) {
    throw new Error(`SMM provider not found: ${providerId}`);
  }

  if (!provider.isEnabled) {
    throw new Error(`SMM provider is disabled: ${provider.name}`);
  }

  const apiKey = provider.apiKeyEnc ? decrypt(provider.apiKeyEnc) : "";

  const body = new URLSearchParams();
  body.set("key", apiKey);
  body.set("action", action);
  for (const [k, v] of Object.entries(extraParams)) {
    body.set(k, String(v));
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

  try {
    const res = await fetch(provider.apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`PerfectPanel API returned ${res.status} ${res.statusText}`);
    }

    const text = await res.text();

    // PerfectPanel returns plain text or simple JSON; parse best-effort
    let data: Record<string, unknown>;
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }

    return {
      order: data.order as string | undefined,
      charge: typeof data.charge === "number" ? data.charge : undefined,
      start_count: typeof data.start_count === "number"
        ? data.start_count
        : undefined,
      status: data.status as string | undefined,
      remains: typeof data.remains === "number" ? data.remains : undefined,
      currency: data.currency as string | undefined,
      balance: typeof data.balance === "number" ? data.balance : undefined,
      error: data.error as string | undefined,
    };
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error(`PerfectPanel request timed out after ${DEFAULT_TIMEOUT_MS}ms`);
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Fetch the service catalog from PerfectPanel (action=services).
 */
export async function getServices(providerId: string): Promise<{
  services: Array<{
    service: string;
    name: string;
    category: string;
    type: string;
    min: number;
    max: number;
    price: number;
  }>;
  error?: string;
}> {
  const res = await callPerfectPanel(providerId, "services");
  if (res.error) return { services: [], error: res.error };

  // PerfectPanel returns an array of service objects
  const raw = (res as unknown as { services?: unknown }).services;
  if (!Array.isArray(raw)) {
    return { services: [], error: "Unexpected services response format" };
  }

  const services = raw.map((s: Record<string, unknown>) => ({
    service: String(s.service ?? s.id ?? ""),
    name: String(s.name ?? ""),
    category: String(s.category ?? ""),
    type: String(s.type ?? ""),
    min: Number(s.min ?? 1),
    max: s.max ? Number(s.max) : 0,
    price: Number(s.price ?? 0),
  }));

  return { services };
}

/**
 * Add a new order via PerfectPanel (action=add).
 * Params: service, link, quantity, optional runs, interval.
 */
export async function addOrder(
  providerId: string,
  params: {
    service: string;
    link: string;
    quantity: number;
    runs?: number;
    interval?: number;
  }
): Promise<{ externalOrderId: string; error?: string }> {
  const res = await callPerfectPanel(providerId, "add", {
    service: params.service,
    link: params.link,
    quantity: params.quantity,
    ...(params.runs !== undefined ? { runs: params.runs } : {}),
    ...(params.interval !== undefined ? { interval: params.interval } : {}),
  });

  if (res.error) return { externalOrderId: "", error: res.error };
  if (!res.order) {
    return { externalOrderId: "", error: "No order ID returned from PerfectPanel" };
  }

  return { externalOrderId: res.order };
}

/**
 * Get status of one or more orders via PerfectPanel (action=status).
 * Accepts a single order id or a comma-separated list.
 */
export async function getStatus(
  providerId: string,
  orders: string | string[]
): Promise<{
  results: Array<{
    order: string;
    charge: number;
    start_count: number;
    status: string;
    remains: number;
    currency: string;
    error?: string;
  }>;
  error?: string;
}> {
  const orderList = Array.isArray(orders) ? orders.join(",") : orders;
  const res = await callPerfectPanel(providerId, "status", {
    order: orderList,
  });

  if (res.error) return { results: [], error: res.error };

  // PerfectPanel status can return a single object or an array
  const raw = (res as unknown as { order?: unknown; orders?: unknown }).orders
    ?? (res.order ? [res] : []);

  const results = Array.isArray(raw)
    ? raw.map((r: Record<string, unknown>) => ({
        order: String(r.order ?? r.id ?? ""),
        charge: Number(r.charge ?? 0),
        start_count: Number(r.start_count ?? 0),
        status: String(r.status ?? ""),
        remains: Number(r.remains ?? 0),
        currency: String(r.currency ?? "USD"),
        error: r.error ? String(r.error) : undefined,
      }))
    : [];

  return { results };
}

/**
 * Get provider balance via PerfectPanel (action=balance).
 */
export async function getBalance(providerId: string): Promise<{
  balance: number;
  currency: string;
  error?: string;
}> {
  const res = await callPerfectPanel(providerId, "balance");
  if (res.error) return { balance: 0, currency: "USD", error: res.error };
  return {
    balance: res.balance ?? 0,
    currency: res.currency ?? "USD",
  };
}

/**
 * Refill balance via PerfectPanel (action=refill).
 */
export async function refill(
  providerId: string,
  params: { order?: string; orders?: string }
): Promise<{ success: boolean; error?: string }> {
  const res = await callPerfectPanel(providerId, "refill", {
    ...(params.order ? { order: params.order } : {}),
    ...(params.orders ? { orders: params.orders } : {}),
  });
  if (res.error) return { success: false, error: res.error };
  return { success: true };
}

/**
 * Get refill status via PerfectPanel (action=refill_status).
 */
export async function getRefillStatus(
  providerId: string,
  order: string
): Promise<{ status: string; error?: string }> {
  const res = await callPerfectPanel(providerId, "refill_status", {
    order,
  });
  if (res.error) return { status: "", error: res.error };
  return { status: res.status ?? "" };
}

/**
 * Cancel one or more orders via PerfectPanel (action=cancel).
 */
export async function cancelOrders(
  providerId: string,
  orders: string | string[]
): Promise<{ success: boolean; error?: string }> {
  const orderList = Array.isArray(orders) ? orders.join(",") : orders;
  const res = await callPerfectPanel(providerId, "cancel", {
    orders: orderList,
  });
  if (res.error) return { success: false, error: res.error };
  return { success: true };
}
