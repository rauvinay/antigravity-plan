/**
 * WebServicers — /admin/mass-mail
 * Mass mail — broadcast email to customers.
 * Per 04-ADMIN-PANEL-SPEC.md Section 5.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

function MassMailSidebar() {
  return null;
}

export default async function MassMailPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/mass-mail");
  }

  return (
    <AdminShell
      sidebar={<MassMailSidebar />}
      topbar={<AdminTopbar pageTitle="Mass Mail" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Mass Mail</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Broadcast email to customers — separate from bulk notifications.
        </p>

        <form className="space-y-4" onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget as HTMLFormElement;
          const formData = new FormData(form);
          const subject = formData.get("subject") as string;
          const body = formData.get("body") as string;
          const templateId = formData.get("templateId") as string;
          const segment = formData.get("segment") as string;

          fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/mass-mail`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Cookie: `ws_session=${token}` },
            body: JSON.stringify({ subject, body, templateId, segment }),
          }).then((res) => {
            if (res.ok) {
              alert("Mass mail queued successfully.");
              (e.currentTarget as HTMLFormElement).reset();
            }
          });
        }}>
          <div>
            <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Subject</label>
            <input name="subject" type="text" required className="w-full px-3 py-2 rounded-[var(--ws-radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label" />
          </div>
          <div>
            <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Body</label>
            <textarea name="body" rows={6} required className="w-full px-3 py-2 rounded-[var(--ws-radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label" />
          </div>
          <div>
            <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Template ID</label>
            <input name="templateId" type="text" className="w-full px-3 py-2 rounded-[var(--ws-radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label" />
          </div>
          <div>
            <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Segment</label>
            <input name="segment" type="text" className="w-full px-3 py-2 rounded-[var(--ws-radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label" />
          </div>
          <button type="submit" className="px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-[var(--ws-radius-control)] hover:bg-[#4d55c2] transition-colors">
            Send Mass Mail
          </button>
        </form>
      </div>
    </AdminShell>
  );
}
