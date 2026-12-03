"use server";

/**
 * WebServicers — POST /api/auth/logout
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.1
 */

import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { hashSHA256 } from "@/server/crypto";
import { prisma } from "@/server/prisma";
import { clearSessionCookie } from "@/server/auth/session-cookies";

export async function POST(_req: Request): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  if (token) {
    const tokenHash = hashSHA256(token);
    await prisma.session.deleteMany({ where: { tokenHash } });
  }

  await clearSessionCookie();

  return NextResponse.json({ success: true });
}
