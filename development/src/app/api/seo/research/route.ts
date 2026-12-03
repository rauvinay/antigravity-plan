"use server";

/**
 * WebServicers — GET/POST /api/seo/research
 * Keyword research via querySeoWaterfall (replaces buildFallbackResearch all-zeros stub).
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.4.
 */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { querySeoWaterfall } from "@/server/seo/providers";

interface ResearchBody {
  keyword: string;
  country?: string;
  language?: string;
  clickstream?: boolean;
}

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
  const keyword = searchParams.get("keyword");

  if (!keyword) {
    return NextResponse.json({ error: "keyword parameter is required" }, { status: 400 });
  }

  try {
    const { data, provider, cached } = await querySeoWaterfall("research", {
      keyword,
      country: searchParams.get("country") ?? "US",
      language: searchParams.get("language") ?? "en",
    }, 900, { userId: user.id });
    return NextResponse.json({ keyword, data, provider, cached });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Research failed" },
      { status: 502 }
    );
  }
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

  const body: ResearchBody = await req.json();
  const { keyword, country = "US", language = "en", clickstream = false } = body;

  if (!keyword) {
    return NextResponse.json({ error: "keyword is required" }, { status: 400 });
  }

  try {
    const { data, provider, cached } = await querySeoWaterfall("research", {
      keyword,
      country,
      language,
      clickstream,
    }, 900, { userId: user.id });
    return NextResponse.json({ keyword, data, provider, cached });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Research failed" },
      { status: 502 }
    );
  }
}
