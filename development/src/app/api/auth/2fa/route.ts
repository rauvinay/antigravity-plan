"use server";

/**
 * WebServicers — GET/POST /api/auth/2fa
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.1
 *
 * GET: Generate TOTP secret + provisioning URI (for setup)
 * POST: Verify TOTP code and enable/disable 2FA
 */

import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import {
  generateTotpSecret,
  verifyTotpCode,
  getTotpProvisioningUri,
} from "@/server/auth/totp";
import { hashSHA256 } from "@/server/crypto";
import { validateSession } from "@/server/auth/session";
import { prisma } from "@/server/prisma";

export async function GET(_req: Request): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const user = await validateSession(hashSHA256(token));
  if (!user) {
    return NextResponse.json({ error: "Session invalid" }, { status: 401 });
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { totpSecret: true, totpEnabled: true, email: true },
  });

  if (!dbUser) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (!dbUser.totpSecret) {
    const secret = generateTotpSecret();
    const cookieStore2 = await cookies();
    cookieStore2.set("ws_2fa_secret", secret, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 600,
    });
    const uri = getTotpProvisioningUri(secret, dbUser.email);
    return NextResponse.json({ secret, uri });
  }

  return NextResponse.json({ enabled: dbUser.totpEnabled });
}

export async function POST(_req: Request): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { action, code } = await _req.json();
  const user = await validateSession(hashSHA256(token));

  if (!user) {
    return NextResponse.json({ error: "Session invalid" }, { status: 401 });
  }

  if (action === "verify") {
    if (!code) {
      return NextResponse.json({ error: "Code is required" }, { status: 400 });
    }

    const cookieStore2 = await cookies();
    const tempSecret = cookieStore2.get("ws_2fa_secret")?.value;

    if (!tempSecret) {
      return NextResponse.json({ error: "No pending 2FA setup" }, { status: 400 });
    }

    if (!verifyTotpCode(tempSecret, code)) {
      return NextResponse.json({ error: "Invalid code" }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { totpSecret: tempSecret, totpEnabled: true },
    });

    cookieStore2.set("ws_2fa_secret", "", { path: "/", expires: new Date(0) });

    return NextResponse.json({ success: true, enabled: true });
  }

  if (action === "disable") {
    await prisma.user.update({
      where: { id: user.id },
      data: { totpSecret: null, totpEnabled: false },
    });
    return NextResponse.json({ success: true, enabled: false });
  }

  if (action === "code") {
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { totpSecret: true },
    });
    if (!dbUser?.totpSecret || !code) {
      return NextResponse.json({ error: "2FA not configured" }, { status: 400 });
    }
    if (!verifyTotpCode(dbUser.totpSecret, code)) {
      return NextResponse.json({ error: "Invalid code" }, { status: 400 });
    }
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
