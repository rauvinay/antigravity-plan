/**
 * WebServicers — /admin/ai/copilot
 * CopilotKit AI Copilot management — aiName, greetings, quick prompts, models, system prompts, quotas, tool allowlists.
 * Per 09-COPILOTKIT-AI-SPEC.md Sections 3-5.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getCopilotConfig() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/settings/public`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function CopilotSidebar() {
  return null;
}

export default async function CopilotPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/ai/copilot");
  }

  const config = await getCopilotConfig();

  return (
    <AdminShell
      sidebar={<CopilotSidebar />}
      topbar={<AdminTopbar pageTitle="AI Copilot" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">AI Copilot</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Configure the AI Copilot name, greetings, quick-prompt chips, models, system prompts, quotas, and tool allowlists.
        </p>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6">
            <h2 className="font-semibold mb-4">Copilot Identity</h2>
            <div className="space-y-4">
              <div>
                <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">AI Name</label>
                <input
                  type="text"
                  defaultValue={config?.aiName ?? "Loon"}
                  className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label"
                />
                <p className="text-[var(--ws-text-muted)] text-xs mt-1">Display name shown in the copilot drawer. Default: &quot;Loon&quot;</p>
              </div>
              <div>
                <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Scope</label>
                <select className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label">
                  <option>public</option>
                  <option>user</option>
                  <option>admin</option>
                </select>
                <p className="text-[var(--ws-text-muted)] text-xs mt-1">Role scope for quota enforcement.</p>
              </div>
            </div>
          </div>
          <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6">
            <h2 className="font-semibold mb-4">Quotas</h2>
            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="font-mono-label text-[var(--ws-text-secondary)]">Daily Token Quota</span>
                <span className="font-mono-label">500,000</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="font-mono-label text-[var(--ws-text-secondary)]">Daily USD Quota</span>
                <span className="font-mono-label">$100.00</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="font-mono-label text-[var(--ws-text-secondary)]">Admin Scope</span>
                <span className="font-mono-label">Configurable</span>
              </div>
            </div>
          </div>
          <div className="md:col-span-2 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6">
            <h2 className="font-semibold mb-4">Quick-Prompt Chips</h2>
            <div className="flex flex-wrap gap-2">
              {["Check my orders", "Get a refund", "Update billing", "Create a ticket", "Check service status"].map((chip, i) => (
                <span key={i} className="px-3 py-1 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-[10px] font-mono-label">{chip}</span>
              ))}
            </div>
          </div>
          <div className="md:col-span-2 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6">
            <h2 className="font-semibold mb-4">Tool Allowlist</h2>
            <p className="text-[var(--ws-text-muted)] text-xs mb-4">
              Tools requiring human confirmation: refund, payout, discount, credit_adjustment, delete, cancel.
            </p>
            <div className="space-y-2">
              {["refund", "payout", "discount", "credit_adjustment", "delete", "cancel"].map((tool) => (
                <div key={tool} className="flex items-center justify-between p-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)]">
                  <span className="font-mono-label text-xs">{tool}</span>
                  <span className="text-[10px] font-mono-label text-[var(--ws-text-muted)]">confirmation required</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
