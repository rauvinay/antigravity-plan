"use server";

/**
 * WebServicers — GET /api/seo/gsc
 * Google Search Console data (placeholder — integrates via Central Hub AI/seo credentials).
 * Per 03-USER-DASHBOARD-SPEC.md Section 3 (SEO Suite Pages Table).
 */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { querySeoWaterfall } from "@/server/seo/providers";

export async function GET(req: Request): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await validateSession(hashSessionToken(token));
  if (!user) {
    return NextResponse.json({ error: "Session invalid or expired" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const domain = searchParams.get("domain");

  if (!domain) {
    return NextResponse.json({ error: "domain parameter is required" }, { status: 400 });
  }

  try {
    const { data, provider, cached } = await querySeoWaterfall("gsc", { domain }, 900, { userId: user.id });
    return NextResponse.json({ domain, data, provider, cached });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "GSC lookup failed" },
      { status: 502 }
    );
  }
}
