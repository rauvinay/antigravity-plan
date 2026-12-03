/**
 * WebServicers — Session Validation
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 2.1
 *
 * validateSession() MUST reject user.status !== "ACTIVE" — blocking both SUSPENDED
 * and BANNED users (Security fix S9).
 */

import { prisma } from "@/server/prisma";
import { hashSHA256 } from "@/server/crypto";

export type RoleName = "ADMIN" | "STAFF" | "USER";

export interface SessionUser {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  role: RoleName;
  status: string;
  walletBalance: number;
  currencyCode: string;
  totpEnabled: boolean;
  emailVerified: Date | null;
}

/**
 * Validate a session token hash. Returns the user if the session is valid and active,
 * or null if the session is missing, expired, or the user is SUSPENDED/BANNED.
 */
export async function validateSession(tokenHash: string): Promise<SessionUser | null> {
  "use server";
  if (!tokenHash) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!session) return null;

  // Check expiration
  if (session.expiresAt < new Date()) {
    return null;
  }

  const user = session.user;

  // Security fix S9: Block BOTH SUSPENDED and BANNED users
  if (user.status !== "ACTIVE") {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatarUrl: user.avatarUrl,
    role: user.role,
    status: user.status,
    walletBalance: Number(user.walletBalance),
    currencyCode: user.currencyCode,
    totpEnabled: user.totpEnabled,
    emailVerified: user.emailVerified,
  };
}

/**
 * Get the session token hash from a cookie value.
 * The cookie stores the raw token; we hash it to compare against the DB.
 */
export function hashSessionToken(token: string): string {
  return hashSHA256(token);
}
