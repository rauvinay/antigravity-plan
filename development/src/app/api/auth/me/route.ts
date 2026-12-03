"use server";

/**
 * WebServicers — GET /api/auth/me
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.1
 */

import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { hashSHA256 } from "@/server/crypto";
import { validateSession } from "@/server/auth/session";

export async function GET(_req: Request): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  if (!token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const tokenHash = hashSHA256(token);
  const user = await validateSession(tokenHash);

  if (!user) {
    return NextResponse.json({ error: "Session invalid or expired" }, { status: 401 });
  }

  return NextResponse.json({ user });
}
