/**
 * WebServicers — /dashboard/website
 * Site edit requests — users submit changes to their website properties.
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#7 Website).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default async function WebsitePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/website");
  }

  const siteEditRequests = await prisma.siteEditRequest.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  const topbarUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    walletBalance: user.walletBalance,
    currencyCode: user.currencyCode,
  };

  return (
    <DashboardShell pageTitle="Website" user={topbarUser}>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Website</h1>
            <p className="text-[var(--ws-text-secondary)]">
              Submit edit requests for your website properties.
            </p>
          </div>
        </div>

        <div className="max-w-2xl">
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] mb-6">
            <h2 className="text-xl font-bold mb-4">Submit Edit Request</h2>
            <form className="space-y-4" action="/api/website/edit-requests" method="POST">
              <div className="space-y-2">
                <label className="text-sm font-mono-label text-[var(--ws-text-secondary)]">
                  Page / Section
                </label>
                <input
                  name="page"
                  type="text"
                  placeholder="e.g., homepage, about, contact"
                  className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-mono-label text-[var(--ws-text-secondary)]">
                  Field
                </label>
                <input
                  name="field"
                  type="text"
                  placeholder="e.g., hero_title, footer_text, logo_url"
                  className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-mono-label text-[var(--ws-text-secondary)]">
                  Value
                </label>
                <textarea
                  name="value"
                  rows={3}
                  className="w-full h-32 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-bold font-mono-label text-sm hover:bg-[#4d55c2] transition-colors"
              >
                Submit Request
              </button>
            </form>
          </div>

          <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] overflow-hidden">
            <div className="p-6 border-b border-[var(--ws-border-container)]">
              <h2 className="text-xl font-bold mb-2">Edit Requests</h2>
            </div>
            {(siteEditRequests.length ?? 0) > 0 ? (
              <div className="divide-y divide-[var(--ws-border-container)]">
                {siteEditRequests.map((req) => (
                  <div key={req.id} className="p-6">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-bold text-base">{req.page}</h3>
                        <p className="text-sm text-[var(--ws-text-secondary)] font-mono-label">
                          {req.field}
                        </p>
                      </div>
                      <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${
                        req.status === "approved"
                          ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]"
                          : req.status === "rejected"
                            ? "bg-[var(--ws-text-muted)]/10 text-[var(--ws-text-muted)]"
                            : "bg-[var(--secondary)]/20 text-[var(--ws-text-secondary)]"
                      }`}>
                        {req.status}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--ws-text-secondary)]">{req.value}</p>
                    <p className="text-[10px] font-mono-label text-[var(--ws-text-muted)] mt-2">
                      {new Date(req.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center">
                <p className="text-[var(--ws-text-muted)]">No edit requests yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
