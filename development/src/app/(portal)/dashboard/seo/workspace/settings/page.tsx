/**
 * WebServicers — /dashboard/seo/workspace/settings
 * SEO project settings — integrations (GSC, GA4, read-only Embed links, Shopify).
 * Per 03-USER-DASHBOARD-SPEC.md Section 3.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface SettingsProps {
  searchParams: { projectId?: string };
}

export default async function SettingsPage({
  searchParams,
}: SettingsProps) {
  const { projectId } = searchParams;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/seo/workspace/settings");
  }

  if (!projectId) {
    redirect("/dashboard/seo/workspace/dashboard");
  }

  const project = await prisma.seoProject.findUnique({
    where: { id: projectId },
    include: { seoProjectIntegrations: true },
  });

  if (!project || project.userId !== user.id) {
    redirect("/dashboard/seo/workspace/dashboard");
  }

  const integrations = project.seoProjectIntegrations;

  return (
    <DashboardShell pageTitle="Settings" user={{ id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance, currencyCode: user.currencyCode }}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Settings</h1>
          <p className="text-[var(--ws-text-secondary)]">
            SEO project settings for {project.name}.
          </p>
        </div>

        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
          <h2 className="text-lg font-bold mb-4">Project Details</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Name</label>
              <p className="font-mono-label text-sm">{project.name}</p>
            </div>
            <div>
              <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Domain</label>
              <p className="font-mono-label text-sm">{project.domain}</p>
            </div>
            <div>
              <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Status</label>
              <p className={`font-mono-label text-sm ${project.isActive ? "text-[var(--ws-brand-mint)]" : "text-[var(--ws-destructive)]"}`}>
                {project.isActive ? "Active" : "Inactive"}
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
          <h2 className="text-lg font-bold mb-4">Integrations</h2>
          <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] mb-4">
            Connect SEO data providers. Shopify uses crawler bypass (no API key required).
          </p>

          <div className="space-y-3">
            {[
              { slug: "gsc", label: "Google Search Console" },
              { slug: "ga4", label: "Google Analytics 4" },
              { slug: "embed_links", label: "Embed Links (Read-Only)" },
              { slug: "shopify", label: "Shopify (Crawler Bypass)" },
            ].map((integration) => {
              const existing = integrations.find((i) => i.slug === integration.slug);
              return (
                <div key={integration.slug} className="flex items-center justify-between p-3 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)]">
                  <div>
                    <span className="font-mono-label text-xs font-bold">{integration.label}</span>
                    <p className="text-[10px] text-[var(--ws-text-muted)] mt-1">{existing?.isEnabled ? "Connected" : "Not connected"}</p>
                  </div>
                  <button
                    onClick={() => {
                      fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/seo/projects/${projectId}/integrations`, {
                        method: "POST",
                        headers: {
                          "Content-Type": "application/json",
                          Cookie: `ws_session=${token}`,
                        },
                        body: JSON.stringify({ slug: integration.slug, configEnc: null, isEnabled: !existing?.isEnabled }),
                      }).then(() => window.location.reload());
                    }}
                    className={`px-3 py-1.5 rounded-[var(--radius-control)] font-mono-label text-xs transition-colors ${
                      existing?.isEnabled
                        ? "bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] hover:opacity-90"
                        : "bg-[var(--ws-brand-lilac-deep)] text-white hover:bg-[#4d55c2]"
                    }`}
                  >
                    {existing?.isEnabled ? "Disconnect" : "Connect"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
