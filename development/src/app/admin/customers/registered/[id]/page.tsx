/**
 * WebServicers — /admin/customers/registered/[id]
 * Customer 360 — 12 tabs: Summary, Profile, Users, Contacts, Products/Services,
 * Billable Items, Invoices, Transactions, Tickets, Emails, Notes, Log.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { cn } from "@/lib/utils";

async function getCustomer(id: string) {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/customers/registered/${encodeURIComponent(id)}`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

const TABS = [
  { key: "summary", label: "Summary" },
  { key: "profile", label: "Profile" },
  { key: "users", label: "Users" },
  { key: "contacts", label: "Contacts" },
  { key: "products", label: "Products/Services" },
  { key: "billable", label: "Billable Items" },
  { key: "invoices", label: "Invoices" },
  { key: "transactions", label: "Transactions" },
  { key: "tickets", label: "Tickets" },
  { key: "emails", label: "Emails" },
  { key: "notes", label: "Notes" },
  { key: "log", label: "Log" },
];

function CustomerSidebar() {
  return null;
}

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/customers/registered");
  }

  const data = await getCustomer(id);

  return (
    <AdminShell
      sidebar={<CustomerSidebar />}
      topbar={<AdminTopbar pageTitle="Customer 360" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold mb-2">Customer 360</h1>
            <p className="text-[var(--ws-text-muted)]">
              {data?.customer?.email ?? "Customer not found"}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                const pin = prompt("Enter Support PIN for impersonation:");
                if (pin) {
                  fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/auth/impersonate`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", Cookie: `ws_session=${token}` },
                    body: JSON.stringify({ targetUserId: id, supportPin: pin }),
                  }).then(() => window.location.reload());
                }
              }}
              className="px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors"
            >
              Impersonate
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-6">
          <aside className="w-full md:w-64 flex flex-col gap-1">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => {
                  const url = new URL(window.location.href);
                  url.searchParams.set("tab", tab.key);
                  window.history.pushState({}, "", url.toString());
                }}
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-2 text-xs font-mono-label transition-colors text-left",
                  "text-[var(--ws-sidebar-foreground)] hover:bg-[var(--ws-sidebar-accent)]",
                )}
              >
                <span>{tab.label}</span>
              </button>
            ))}
          </aside>
          <div className="flex-1">
            <div className="p-6 rounded-[var(--ws-radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
              <h2 className="font-semibold mb-4">Summary</h2>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="p-4 rounded-[var(--ws-radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)]">
                  <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Total Orders</p>
                  <p className="text-xl font-bold">{data?.customer?.orders?.length ?? 0}</p>
                </div>
                <div className="p-4 rounded-[var(--ws-radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)]">
                  <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Open Tickets</p>
                  <p className="text-xl font-bold">{data?.customer?.tickets?.length ?? 0}</p>
                </div>
                <div className="p-4 rounded-[var(--ws-radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)]">
                  <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Active Services</p>
                  <p className="text-xl font-bold">{data?.customer?.clientServices?.length ?? 0}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
