import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";

export type RoleName = "ADMIN" | "STAFF" | "USER";

export type SessionUser = {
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
};

/**
 * Unauthorized response helper.
 */
export function unauthorized(message = "Unauthorized"): NextResponse {
  return NextResponse.json({ error: message }, { status: 401 });
}

/**
 * Forbidden response helper.
 */
export function forbidden(message = "Forbidden"): NextResponse {
  return NextResponse.json({ error: message }, { status: 403 });
}

/**
 * Require an active, non-suspended/non-banned session.
 * Returns the SessionUser on success, or throws a 401 NextResponse.
 * Security fix S9: validateSession() rejects any user.status !== "ACTIVE"
 * (blocking both SUSPENDED and BANNED).
 */
export async function requireAuth(): Promise<SessionUser> {
  "use server";
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) {
    throw unauthorized();
  }
  const tokenHash = hashSessionToken(token);
  const user = await validateSession(tokenHash);
  if (!user) {
    throw unauthorized();
  }
  return user;
}

/**
 * Require an active session with a specific module/action permission.
 * Enforces the RolePermission matrix from the DB.
 */
export async function requirePermission(
  module: string,
  action: string,
): Promise<SessionUser> {
  "use server";
  const user = await requireAuth();

  const permission = await prisma.rolePermission.findUnique({
    where: {
      role_module_action: {
        role: user.role as RoleName,
        module,
        action,
      },
    },
  });

  if (!permission) {
    throw forbidden(`Permission denied: ${module}:${action}`);
  }

  return user;
}

/**
 * Check (without throwing) whether the current session has a permission.
 */
export async function hasPermission(
  module: string,
  action: string,
): Promise<boolean> {
  "use server";
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("ws_session")?.value;
    if (!token) return false;
    const tokenHash = hashSessionToken(token);
    const user = await validateSession(tokenHash);
    if (!user) return false;

    const permission = await prisma.rolePermission.findUnique({
      where: {
        role_module_action: {
          role: user.role as RoleName,
          module,
          action,
        },
      },
    });

    return !!permission;
  } catch {
    return false;
  }
}
