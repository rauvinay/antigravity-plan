"use server";

/**
 * WebServicers — GET /api/auth/oauth/[provider]/callback
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.1
 *
 * Security fix S8: Require verified === true email before auto-linking.
 */

import { oauthCallback } from "@/server/auth/oauth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ provider: string }> },
): Promise<Response> {
  const { provider } = await params;
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  return oauthCallback(provider, code, state);
}
