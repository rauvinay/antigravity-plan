/**
 * WebServicers — /dashboard/seo/workspace/site-audit
 * Site audit — Issues | Pages dual view with Copy prompt.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";
import { cn } from "@/lib/utils";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface SiteAuditProps {
  searchParams: { projectId?: string };
}

export default async function SiteAuditPage({
  searchParams,
}: SiteAuditProps) {
  const { projectId } = searchParams;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/seo/workspace/site-audit");
  }

  if (!projectId) {
    redirect("/dashboard/seo/workspace/settings");
  }

  const project = await prisma.seoProject.findUnique({
    where: { id: projectId },
  });
  if (!project || project.userId !== user.id) {
    redirect("/dashboard/seo/workspace/settings");
  }

  const audits = await prisma.seoAuditPage.findMany({
    where: { projectId },
    include: { issues: true },
    orderBy: { crawledAt: "desc" },
  });

  const totalIssues = audits.reduce((sum, a) => sum + a.issues.length, 0);
  const criticalIssues = audits.reduce(
    (sum, a) => sum + a.issues.filter((i) => i.severity === "critical").length,
    0
  );

  return (
    <DashboardShell pageTitle="Site Audit" user={{ id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance, currencyCode: user.currencyCode }}>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Site Audit</h1>
            <p className="text-[var(--ws-text-secondary)]">Technical audit via real HTTP crawler.</p>
          </div>
          <button
            onClick={() => {
              fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/seo/audit`, {
                method: "POST",
                headers: { "Content-Type": "application/json", Cookie: `ws_session=${token}` },
                body: JSON.stringify({ projectId, targetUrl: project.domain }),
              }).then(() => window.location.reload());
            }}
            className="px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors"
          >
            Start Audit
          </button>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Pages Audited</p>
            <p className="text-2xl font-bold mt-2">{audits.length}</p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Total Issues</p>
            <p className="text-2xl font-bold mt-2">{totalIssues}</p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Critical</p>
            <p className="text-2xl font-bold mt-2 text-[var(--ws-destructive)]">{criticalIssues}</p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Health Score</p>
            <p className="text-2xl font-bold mt-2">{totalIssues === 0 ? 100 : Math.max(0, 100 - criticalIssues * 10)}</p>
          </div>
        </div>

        <div className="flex gap-4">
          <button className="px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-l-[var(--radius-control)]">
            Issues
          </button>
          <button className="px-4 py-2 border border-[var(--ws-border-container)] text-[var(--ws-text-secondary)] rounded-r-[var(--radius-control)] hover:bg-[var(--secondary)] transition-colors">
            Pages
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">URL</th>
                <th className="text-center py-3">Status</th>
                <th className="text-left py-3">Issues</th>
                <th className="text-left py-3">Top Issue</th>
                <th className="text-right py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {audits.map((audit) => {
                const topIssue = audit.issues[0];
                return (
                  <tr key={audit.id} className="text-[var(--ws-foreground)]">
                    <td className="py-3 font-mono-label text-[10px] truncate max-w-xs">{audit.url}</td>
                    <td className="py-3 text-center">
                      <span className={cn(
                        "text-[10px] font-mono-label px-2 py-0.5 rounded",
                        audit.statusCode === 200
                          ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]"
                          : "bg-[var(--ws-destructive)]/10 text-[var(--ws-destructive)]"
                      )}>
                        {audit.statusCode ?? "—"}
                      </span>
                    </td>
                    <td className="py-3 text-center font-mono-label text-[var(--ws-brand-lilac-deep)] font-bold">
                      {audit.issues.length}
                    </td>
                    <td className="py-3 font-mono-label text-[10px] text-[var(--ws-text-secondary)]">
                      {topIssue?.message ?? "No issues"}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => navigator.clipboard.writeText(`Run site audit on ${audit.url}\nIssues: ${audit.issues.map((i) => `- ${i.type}: ${i.message}`).join("\n")}`)}
                        className="text-[10px] font-mono-label text-[var(--ws-brand-mint)] hover:underline"
                      >
                        Copy Prompt
                      </button>
                    </td>
                  </tr>
                );
              })}
              {audits.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No audits yet. Click &quot;Start Audit&quot; to crawl a site.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
