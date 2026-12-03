"use server";

/**
 * WebServicers — GET/POST /api/seo/local-seo
 * Local SEO metrics via querySeoWaterfall.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3 (SEO Suite Pages Table).
 */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { querySeoWaterfall } from "@/server/seo/providers";

interface LocalSeoBody {
  businessName: string;
  address: string;
  city: string;
  state?: string;
  zipCode?: string;
  country?: string;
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
  const businessName = searchParams.get("businessName");

  if (!businessName) {
    return NextResponse.json({ error: "businessName parameter is required" }, { status: 400 });
  }

  try {
    const { data, provider, cached } = await querySeoWaterfall("local-seo", {
      businessName,
      address: searchParams.get("address") ?? "",
      city: searchParams.get("city") ?? "",
      state: searchParams.get("state") ?? undefined,
      zipCode: searchParams.get("zipCode") ?? undefined,
      country: searchParams.get("country") ?? "US",
    }, 900, { userId: user.id });
    return NextResponse.json({ businessName, data, provider, cached });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Local SEO lookup failed" },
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

  const body: LocalSeoBody = await req.json();
  const { businessName, address, city, state, zipCode, country = "US" } = body;

  if (!businessName || !address || !city) {
    return NextResponse.json(
      { error: "businessName, address, and city are required" },
      { status: 400 }
    );
  }

  try {
    const { data, provider, cached } = await querySeoWaterfall("local-seo", {
      businessName,
      address,
      city,
      state,
      zipCode,
      country,
    }, 900, { userId: user.id });
    return NextResponse.json({ businessName, data, provider, cached });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Local SEO lookup failed" },
      { status: 502 }
    );
  }
}
