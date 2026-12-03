/**
 * WebServicers — /dashboard/support
 * Support tickets — read/write via /api/crm/tickets.
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#9 Support).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default async function SupportPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/support");
  }

  const tickets = await prisma.supportTicket.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    include: {
      messages: {
        orderBy: { createdAt: "asc" },
        take: 1,
      },
    },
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
    <DashboardShell pageTitle="Support" user={topbarUser}>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Support</h1>
            <p className="text-[var(--ws-text-secondary)]">
              Manage your support tickets.
            </p>
          </div>
        </div>

        <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6">
          <h2 className="text-xl font-bold mb-4">Your Tickets</h2>
          {(tickets.length ?? 0) > 0 ? (
            <div className="divide-y divide-[var(--ws-border-container)]">
              {tickets.map((ticket) => (
                <div key={ticket.id} className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-base">{ticket.subject}</h3>
                      <p className="text-sm text-[var(--ws-text-secondary)] font-mono-label">
                        #{ticket.id}
                      </p>
                    </div>
                    <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${
                      ticket.status === "open"
                        ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]"
                        : ticket.status === "closed"
                          ? "bg-[var(--ws-text-muted)]/10 text-[var(--ws-text-muted)]"
                          : "bg-[var(--secondary)]/20 text-[var(--ws-text-secondary)]"
                    }`}>
                      {ticket.status}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--ws-text-secondary)] mb-2">
                    {ticket.messages?.[0]?.message || "No messages yet."}
                  </p>
                  <p className="text-[10px] font-mono-label text-[var(--ws-text-muted)]">
                    {new Date(ticket.updatedAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[var(--ws-text-muted)]">No support tickets yet.</p>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
