/**
 * WebServicers — /dashboard/profile (server page wrapper)
 * Fetches user session server-side and reads ?tab= from searchParams.
 * Passes user and activeTab to the client ProfilePage component.
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#12 Profile).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import ProfilePage from "./ProfileClient";

interface ProfileUser {
  id: string;
  name: string | null;
  email: string;
  role: string;
  walletBalance: number;
  currencyCode: string;
  totpEnabled: boolean;
  emailVerified: Date | null;
}

export default async function ProfileServerPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/profile");
  }

  const params = await searchParams;
  const activeTab = (params.tab as string) || "profile";

  const topbarUser: ProfileUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    walletBalance: user.walletBalance,
    currencyCode: user.currencyCode,
    totpEnabled: user.totpEnabled,
    emailVerified: user.emailVerified,
  };

  return <ProfilePage user={topbarUser} activeTab={activeTab} />;
}
