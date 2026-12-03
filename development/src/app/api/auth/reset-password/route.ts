"use server";

/**
 * WebServicers — POST /api/auth/reset-password
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.1
 */

import { NextResponse } from "next/server";
import { hashSHA256 } from "@/server/crypto";
import { prisma } from "@/server/prisma";
import { clearSessionCookie } from "@/server/auth/session-cookies";

export async function POST(req: Request): Promise<NextResponse> {
  const { token, password } = await req.json();

  if (!token || !password) {
    return NextResponse.json({ error: "Token and password are required" }, { status: 400 });
  }

  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
  }

  const tokenHash = hashSHA256(token);
  const resetToken = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
  });

  if (!resetToken || resetToken.usedAt || resetToken.expiresAt < new Date()) {
    return NextResponse.json({ error: "Invalid or expired reset token" }, { status: 400 });
  }

  const bcrypt = await import("bcryptjs");
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: resetToken.userId },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.update({
      where: { id: resetToken.id },
      data: { usedAt: new Date() },
    }),
  ]);

  // Clear any existing session
  await clearSessionCookie();

  return NextResponse.json({ success: true });
}
