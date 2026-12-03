/**
 * WebServicers — /admin/settings/localization
 * Dynamic Currency CRUD + Auto FX Sync, Language Manager + Auto Importer, Geo-IP Detection.
 * Per 04-ADMIN-PANEL-SPEC.md Section 6.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getLocalization() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/settings/localization`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function LocalizationSidebar() {
  return null;
}

export default async function LocalizationPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/settings/localization");
  }

  const data = await getLocalization();

  return (
    <AdminShell
      sidebar={<LocalizationSidebar />}
      topbar={<AdminTopbar pageTitle="Localization" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Localization</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Dynamic Currency CRUD + Auto FX Sync, Language Manager + Auto Importer, Geo-IP Detection.
        </p>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Currency CRUD */}
          <div className="rounded-[var(--ws-radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6">
            <h2 className="font-semibold mb-4">Currencies</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                    <th className="text-left py-3">Code</th>
                    <th className="text-left py-3">Name</th>
                    <th className="text-left py-3">Symbol</th>
                    <th className="text-right py-3">Rate to USD</th>
                    <th className="text-center py-3">Active</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ws-border-container)]">
                  {(data?.currencies ?? []).map((c: { code: string; name: string; symbol: string; rateToUsd: number; isActive: boolean }) => (
                    <tr key={c.code} className="text-[var(--ws-foreground)]">
                      <td className="py-3 font-mono-label text-[10px]">{c.code}</td>
                      <td className="py-3 font-mono-label">{c.name}</td>
                      <td className="py-3 font-mono-label text-[10px]">{c.symbol}</td>
                      <td className="py-3 text-right font-mono-label text-[10px]">{c.rateToUsd?.toFixed(4) ?? "1.0000"}</td>
                      <td className="py-3 text-center">
                        <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${c.isActive ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]" : "bg-[var(--ws-destructive)]/10 text-[var(--ws-destructive)]"}`}>
                          {c.isActive ? "Yes" : "No"}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {(data?.currencies ?? []).length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-[var(--ws-text-muted)]">
                        No currencies configured.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Languages */}
          <div className="rounded-[var(--ws-radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6">
            <h2 className="font-semibold mb-4">Languages</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                    <th className="text-left py-3">Code</th>
                    <th className="text-left py-3">Name</th>
                    <th className="text-center py-3">Enabled</th>
                    <th className="text-center py-3">Default</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ws-border-container)]">
                  {(data?.languages ?? []).map((l: { code: string; name: string; isEnabled: boolean; isDefault: boolean }) => (
                    <tr key={l.code} className="text-[var(--ws-foreground)]">
                      <td className="py-3 font-mono-label text-[10px]">{l.code}</td>
                      <td className="py-3 font-mono-label">{l.name}</td>
                      <td className="py-3 text-center">
                        <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${l.isEnabled ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]" : "bg-[var(--ws-destructive)]/10 text-[var(--ws-destructive)]"}`}>
                          {l.isEnabled ? "Yes" : "No"}
                        </span>
                      </td>
                      <td className="py-3 text-center">
                        <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${l.isDefault ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]" : "bg-[var(--ws-border-container)]/20 text-[var(--ws-text-muted)]"}`}>
                          {l.isDefault ? "Yes" : "No"}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {(data?.languages ?? []).length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-[var(--ws-text-muted)]">
                        No languages configured.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* AI Copilot Config */}
          <div className="rounded-[var(--ws-radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6">
            <h2 className="font-semibold mb-4">AI Copilot</h2>
            <div className="space-y-4">
              <div>
                <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">AI Name</label>
                <input
                  type="text"
                  defaultValue={data?.aiName ?? "Loon"}
                  className="w-full px-3 py-2 rounded-[var(--ws-radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label"
                />
                <p className="text-[var(--ws-text-muted)] text-xs mt-1">
                  Default: &quot;Loon&quot;. Displayed in copilot drawer across Public, Dashboard, and Admin.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-[var(--ws-radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6">
          <h2 className="font-semibold mb-4">Auto FX Sync (currency.sync)</h2>
          <p className="text-[var(--ws-text-muted)] text-xs mb-4">
            Automatic currency exchange rate synchronization via cron tick handler.
          </p>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-[var(--ws-secondary)] text-[var(--ws-foreground)] font-mono-label text-xs rounded-[var(--ws-radius-control)] hover:bg-[var(--ws-accent)] transition-colors">
              Sync Now
            </button>
            <button className="px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-[var(--ws-radius-control)] hover:bg-[#4d55c2] transition-colors">
              Enable Auto Sync
            </button>
          </div>
        </div>

        <div className="mt-6 rounded-[var(--ws-radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6">
          <h2 className="font-semibold mb-4">Auto Language Importer</h2>
          <p className="text-[var(--ws-text-muted)] text-xs mb-4">
            Import translations via Central Hub translation APIs: google_translate, deepl, azure_translator.
          </p>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-[var(--ws-secondary)] text-[var(--ws-foreground)] font-mono-label text-xs rounded-[var(--ws-radius-control)] hover:bg-[var(--ws-accent)] transition-colors">
              Import from Google Translate
            </button>
            <button className="px-4 py-2 bg-[var(--ws-secondary)] text-[var(--ws-foreground)] font-mono-label text-xs rounded-[var(--ws-radius-control)] hover:bg-[var(--ws-accent)] transition-colors">
              Import from DeepL
            </button>
            <button className="px-4 py-2 bg-[var(--ws-secondary)] text-[var(--ws-foreground)] font-mono-label text-xs rounded-[var(--ws-radius-control)] hover:bg-[var(--ws-accent)] transition-colors">
              Import from Azure Translator
            </button>
          </div>
        </div>

        <div className="mt-6 rounded-[var(--ws-radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6">
          <h2 className="font-semibold mb-4">Geo-IP Detection</h2>
          <p className="text-[var(--ws-text-muted)] text-xs mb-4">
            Auto-detect user location from IP address for currency and language selection.
          </p>
          <div className="flex items-center gap-2">
            <input type="checkbox" defaultChecked className="rounded" />
            <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] cursor-pointer">
              Enable Geo-IP Detection
            </label>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
