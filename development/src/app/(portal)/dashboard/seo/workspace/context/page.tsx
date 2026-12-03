/**
 * WebServicers — /dashboard/seo/workspace/context
 * Project SEO context (target keywords, competitors, notes).
 * Per 03-USER-DASHBOARD-SPEC.md Section 3.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface ContextProps {
  searchParams: { projectId?: string };
}

export default async function ContextPage({
  searchParams,
}: ContextProps) {
  const { projectId } = searchParams;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/seo/workspace/context");
  }

  if (!projectId) {
    redirect("/dashboard/seo/workspace/settings");
  }

  let context: { provider?: string; cached?: boolean; data?: unknown } | null = null;

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/seo/context?projectId=${encodeURIComponent(projectId)}`,
    { cache: "no-store", headers: { Cookie: `ws_session=${token}` } }
  );

  if (res.ok) {
    const d = await res.json();
    context = d.context ?? null;
  }

  return (
    <DashboardShell pageTitle="Context" user={{ id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance, currencyCode: user.currencyCode }}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Context</h1>
          <p className="text-[var(--ws-text-secondary)]">
            Project SEO context — targets, competitors, notes.
          </p>
        </div>

        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const formData = new FormData(form);
              const contextJson = formData.get("contextJson") as string;

              fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/seo/context`, {
                method: "PUT",
                headers: {
                  "Content-Type": "application/json",
                  Cookie: `ws_session=${token}`,
                },
                body: JSON.stringify({ projectId, contextJson }),
              }).then(() => window.location.reload());
            }}
            className="space-y-4"
          >
            <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Context JSON</label>
            <textarea
              name="contextJson"
              defaultValue={context ? JSON.stringify(context, null, 2) : "{}"}
              rows={10}
              className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors"
            >
              Save Context
            </button>
          </form>
        </div>

        {context && (
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <h2 className="text-lg font-bold mb-4">Current Context</h2>
            <pre className="p-4 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-[10px] font-mono-label overflow-x-auto">
              {JSON.stringify(context, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
