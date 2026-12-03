/**
 * WebServicers — Client-safe RBAC helpers
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 2.2
 *
 * Pure permission-checking functions safe for Client Components.
 * Server-side auth (requireAuth, requirePermission) lives in rbac-server.ts.
 */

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
 * Check (without throwing) whether a given role has a permission.
 * Pure client-safe function — no server imports, no "use server".
 * Only checks the role; caller is responsible for session validation.
 */
export function hasPermission(
  role: string,
  module: string,
  action: string,
): boolean {
  const isAdminStaff = role === "ADMIN" || role === "STAFF";
  if (action === "read" && isAdminStaff) return true;

  const userWriteModules = [
    "billing_wallet",
    "support_helpdesk",
    "public_api",
  ];
  if (role === "USER" && action === "read") return true;
  if (role === "USER" && action === "write" && userWriteModules.includes(module)) return true;

  return false;
}
