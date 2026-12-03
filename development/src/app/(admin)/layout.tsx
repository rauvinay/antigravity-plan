"use server";

/**
 * WebServicers — Admin Layout Auth Guard
 * Per 04-ADMIN-PANEL-SPEC.md Section 1
 *
 * Server-side check of ws_session; must be ACTIVE user with role ADMIN | STAFF
 * (else redirect to /login?redirect=/admin).
 * Security fix S1: /api/admin is never public (enforced in middleware.ts).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";

import { hashSHA256 } from "@/server/crypto";
import { validateSession } from "@/server/auth/session";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  if (!token) {
    redirect("/login?redirect=/admin");
  }

  const user = await validateSession(hashSHA256(token));

  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin");
  }

  return <>{children}</>;
}
