/**
 * WebServicers — Portal Layout (`(portal)`)
 * Auth guard for all dashboard pages. Redirects unauthenticated or
 * SUSPENDED/BANNED users to /login.
 * Per 03-USER-DASHBOARD-SPEC.md Section 1.1.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login");
  }

  return <>{children}</>;
}
