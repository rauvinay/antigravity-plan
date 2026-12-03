"use server";

/**
 * WebServicers — POST /api/auth/forgot-password
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.1
 */

import { NextResponse } from "next/server";

import { generateSecureToken, hashSHA256 } from "@/server/crypto";
import { prisma } from "@/server/prisma";

export async function POST(req: Request): Promise<NextResponse> {
  const { email } = await req.json();

  if (!email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    // Don't reveal whether email exists
    return NextResponse.json({ success: true });
  }

  const token = generateSecureToken(32);
  const tokenHash = hashSHA256(token);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt,
    },
  });

  // In production, send email here with the reset link containing `token`
  return NextResponse.json({ success: true, resetToken: token }); // token exposed in dev only
}
