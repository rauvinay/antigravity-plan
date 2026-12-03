/**
 * WebServicers — /dashboard/seo/workspace/saved-keywords
 * Saved keywords per project.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface SavedKeywordsProps {
  searchParams: { projectId?: string };
}

export default async function SavedKeywordsPage({
  searchParams,
}: SavedKeywordsProps) {
  const { projectId } = searchParams;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/seo/workspace/saved-keywords");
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

  const keywords = await prisma.savedKeyword.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <DashboardShell pageTitle="Saved Keywords" user={{ id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance, currencyCode: user.currencyCode }}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Saved Keywords</h1>
          <p className="text-[var(--ws-text-secondary)]">
            Manage your saved keywords for project {project.name}.
          </p>
        </div>

        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
          <form className="flex gap-2" onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const formData = new FormData(form);
            fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/seo/saved-keywords`, {
              method: "POST",
              headers: { "Content-Type": "application/json", Cookie: `ws_session=${token}` },
              body: JSON.stringify({ projectId, keyword: formData.get("keyword") as string }),
            }).then(() => window.location.reload());
          }}>
            <input
              name="keyword"
              type="text"
              placeholder="Add keyword..."
              className="flex-1 px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label"
              required
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors"
            >
              Add
            </button>
          </form>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">Keyword</th>
                <th className="text-left py-3">Country</th>
                <th className="text-left py-3">Language</th>
                <th className="text-right py-3">Added</th>
                <th className="text-right py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {keywords.map((kw) => (
                <tr key={kw.id} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label">{kw.keyword}</td>
                  <td className="py-3 font-mono-label text-[10px]">{kw.country ?? "—"}</td>
                  <td className="py-3 font-mono-label text-[10px]">{kw.language ?? "—"}</td>
                  <td className="py-3 text-right font-mono-label text-[10px] text-[var(--ws-text-muted)]">
                    {new Date(kw.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => {
                        fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/seo/saved-keywords?id=${kw.id}`, {
                          method: "DELETE",
                          headers: { Cookie: `ws_session=${token}` },
                        }).then(() => window.location.reload());
                      }}
                      className="text-[10px] font-mono-label text-[var(--ws-destructive)] hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {keywords.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No saved keywords yet.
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
