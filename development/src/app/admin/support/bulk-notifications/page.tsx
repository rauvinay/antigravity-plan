/**
 * WebServicers — /admin/support/bulk-notifications
 * Bulk notifications to support customers — separate from mass mail.
 * Per 04-ADMIN-PANEL-SPEC.md Section 5.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

function BulkNotificationsSidebar() {
  return null;
}

export default async function BulkNotificationsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/support/bulk-notifications");
  }

  return (
    <AdminShell
      sidebar={<BulkNotificationsSidebar />}
      topbar={<AdminTopbar pageTitle="Bulk Notifications" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Bulk Notifications</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Send bulk notifications to support customers — separate from mass mail.
        </p>

        <form className="space-y-4" onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget as HTMLFormElement;
          const formData = new FormData(form);
          const title = formData.get("title") as string;
          const message = formData.get("message") as string;
          const ticketIds = formData.get("ticketIds") as string;
          const segment = formData.get("segment") as string;

          fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/support/bulk-notifications`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Cookie: `ws_session=${token}` },
            body: JSON.stringify({ title, message, ticketIds, segment }),
          }).then((res) => {
            if (res.ok) {
              alert("Bulk notifications sent successfully.");
              (e.currentTarget as HTMLFormElement).reset();
            }
          });
        }}>
          <div>
            <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Title</label>
            <input name="title" type="text" required className="w-full px-3 py-2 rounded-[var(--ws-radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label" />
          </div>
          <div>
            <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Message</label>
            <textarea name="message" rows={6} required className="w-full px-3 py-2 rounded-[var(--ws-radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label" />
          </div>
          <div>
            <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Ticket IDs (comma-separated)</label>
            <input name="ticketIds" type="text" className="w-full px-3 py-2 rounded-[var(--ws-radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label" />
          </div>
          <div>
            <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Segment</label>
            <input name="segment" type="text" className="w-full px-3 py-2 rounded-[var(--ws-radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label" />
          </div>
          <button type="submit" className="px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-[var(--ws-radius-control)] hover:bg-[#4d55c2] transition-colors">
            Send Notifications
          </button>
        </form>
      </div>
    </AdminShell>
  );
}
