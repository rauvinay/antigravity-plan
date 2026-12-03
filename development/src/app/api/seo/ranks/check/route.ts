"use server";

/**
 * WebServicers — POST /api/seo/ranks/check
 * Check current rank for a keyword via querySeoWaterfall.
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.4.
 */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { querySeoWaterfall } from "@/server/seo/providers";

interface RankCheckBody {
  keyword: string;
  domain: string;
  country?: string;
  language?: string;
}

export async function POST(req: Request): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await validateSession(hashSessionToken(token));
  if (!user) {
    return NextResponse.json({ error: "Session invalid or expired" }, { status: 401 });
  }

  const body: RankCheckBody = await req.json();
  const { keyword, domain, country = "US", language = "en" } = body;

  if (!keyword || !domain) {
    return NextResponse.json({ error: "keyword and domain are required" }, { status: 400 });
  }

  try {
    const { data, provider, cached } = await querySeoWaterfall("ranks/check", {
      keyword,
      domain,
      country,
      language,
    }, 900, { userId: user.id });
    return NextResponse.json({ keyword, domain, data, provider, cached });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Rank check failed" },
      { status: 502 }
    );
  }
}
