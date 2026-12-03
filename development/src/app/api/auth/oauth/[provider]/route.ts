"use server";

/**
 * WebServicers — GET /api/auth/oauth/[provider]
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.1
 *
 * Redirects user to OAuth provider authorization URL.
 */

import { oauthStart } from "@/server/auth/oauth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ provider: string }> },
): Promise<Response> {
  const { provider } = await params;
  const redirectTo = req.url.includes("redirect=")
    ? new URL(req.url).searchParams.get("redirect") || "/dashboard"
    : "/dashboard";
  return oauthStart(provider, redirectTo);
}
