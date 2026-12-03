/**
 * WebServicers — Module Guard
 * Per 00-MASTER-INDEX-AND-EXECUTION-GUIDE.md Section 2 (Mandate #6)
 *
 * Disabling a module hides its routes/navigation items and returns 404/503
 * on its API endpoints.
 */

import { NextResponse } from "next/server";

import { prisma } from "@/server/prisma";

export type ModuleKey =
  | "products_store"
  | "smm_panel"
  | "seo_suite"
  | "support_helpdesk"
  | "billing_wallet"
  | "affiliates_resellers"
  | "ai_copilot"
  | "blog_cms"
  | "knowledge_base"
  | "public_api";

const MODULE_PATH_PREFIXES: Record<ModuleKey, string[]> = {
  products_store: ["/admin/products", "/services", "/cart", "/checkout", "/api/cart", "/api/checkout", "/api/services", "/api/orders", "/api/invoices", "/api/payments"],
  smm_panel: ["/admin/smm", "/dashboard/smm", "/api/smm"],
  seo_suite: ["/admin/seo", "/dashboard/seo", "/api/seo"],
  support_helpdesk: ["/admin/support", "/admin/inbox", "/dashboard/support", "/api/crm"],
  billing_wallet: ["/admin/billing", "/dashboard/billing", "/dashboard/add-funds", "/dashboard/invoices", "/api/payments"],
  affiliates_resellers: ["/admin/affiliates", "/dashboard/affiliate", "/api/affiliates"],
  ai_copilot: ["/admin/ai", "/api/copilotkit"],
  blog_cms: ["/admin/blog", "/blog", "/api/blog"],
  knowledge_base: ["/admin/kb", "/kb", "/api/kb"],
  public_api: ["/api/public"],
};

let moduleCache: Map<string, boolean> | null = null;
let cacheExpiry = 0;

/**
 * Check whether a module is enabled. Results are cached briefly.
 */
export async function isModuleEnabled(key: ModuleKey): Promise<boolean> {
  "use server";
  const now = Date.now();
  if (moduleCache && now < cacheExpiry) {
    return moduleCache.get(key) ?? true;
  }

  const modules = await prisma.appModule.findMany({
    select: { key: true, enabled: true },
  });

  moduleCache = new Map(modules.map((m) => [String(m.key), m.enabled]));
  cacheExpiry = now + 30_000; // 30-second cache

  return moduleCache.get(key) ?? true;
}

/**
 * Middleware wrapper: if the module is disabled, return 503 Module Disabled.
 */
export function moduleDisabledResponse(moduleKey: ModuleKey): NextResponse {
  return NextResponse.json(
    { error: `Module Disabled: ${moduleKey}` },
    { status: 503 },
  );
}

/**
 * Get path prefixes that are gated by a module.
 */
export function getModulePaths(moduleKey: ModuleKey): string[] {
  return MODULE_PATH_PREFIXES[moduleKey] ?? [];
}
