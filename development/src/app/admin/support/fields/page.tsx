/**
 * WebServicers — /admin/support/fields
 * Support ticket fields.
 * Per 04-ADMIN-PANEL-SPEC.md Section 5.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getFields() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/support/fields`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function FieldsSidebar() {
  return null;
}

export default async function FieldsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/support/fields");
  }

  const data = await getFields();

  return (
    <AdminShell
      sidebar={<FieldsSidebar />}
      topbar={<AdminTopbar pageTitle="Support Fields" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Support Fields</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Support ticket form fields configuration.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">ID</th>
                <th className="text-left py-3">Label</th>
                <th className="text-left py-3">Type</th>
                <th className="text-center py-3">Required</th>
                <th className="text-left py-3">Sort Order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.fields ?? []).map((f: { id: string; label: string; type: string; required: boolean; sortOrder: number }) => (
                <tr key={f.id} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label text-[10px]">{f.id}</td>
                  <td className="py-3 font-mono-label">{f.label}</td>
                  <td className="py-3 font-mono-label text-[10px]">{f.type}</td>
                  <td className="py-3 text-center">
                    <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${f.required ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]" : "bg-[var(--ws-border-container)]/20 text-[var(--ws-text-muted)]"}`}>
                      {f.required ? "Yes" : "No"}
                    </span>
                  </td>
                  <td className="py-3 font-mono-label text-[10px]">{f.sortOrder}</td>
                </tr>
              ))}
              {(data?.fields ?? []).length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No fields yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
