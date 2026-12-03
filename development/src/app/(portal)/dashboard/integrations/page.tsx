/**
 * WebServicers — /dashboard/integrations
 * User integrations — connect third-party services to your account.
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#8 Integrations).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";
import { IntegrationIcon, IntegrationSlug } from "@/components/icons/IntegrationIcon";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default async function IntegrationsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/integrations");
  }

  const userIntegrations = await prisma.userIntegration.findMany({
    where: { userId: user.id },
    include: {
      integration: { select: { id: true, slug: true, category: true, name: true } },
    },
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
    <DashboardShell pageTitle="Integrations" user={topbarUser}>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Integrations</h1>
            <p className="text-[var(--ws-text-secondary)]">
              Connect your third-party accounts and services.
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {userIntegrations.map((ui) => (
            <div
              key={ui.id}
              className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-4 flex flex-col items-center"
            >
              <div className="mb-3">
                <IntegrationIcon
                  slug={ui.integration.slug as IntegrationSlug}
                  size={24}
                />
              </div>
              <h3 className="font-bold text-base mb-1">{ui.integration.name || ui.integration.slug}</h3>
              <p className="text-xs text-[var(--ws-text-secondary)] mb-3">
                {ui.integration.category}
              </p>
              <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${
                ui.isConnected
                  ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]"
                  : "bg-[var(--ws-text-muted)]/10 text-[var(--ws-text-muted)]"
              }`}>
                {ui.isConnected ? "Connected" : "Disconnected"}
              </span>
            </div>
          ))}
        </div>

        {userIntegrations.length === 0 && (
          <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-12 text-center">
            <p className="text-[var(--ws-text-muted)] mb-6">No integrations connected yet.</p>
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] mb-6">
              Manage credentials in Admin → Integration Hub, then connect them here.
            </p>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
