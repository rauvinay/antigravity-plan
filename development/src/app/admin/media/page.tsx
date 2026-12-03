/**
 * WebServicers — /admin/media
 * Media file management — real uploads via storage.ts.
 * Per 04-ADMIN-PANEL-SPEC.md Section 5.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getMedia() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/media`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function MediaSidebar() {
  return null;
}

export default async function MediaPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/media");
  }

  const data = await getMedia();

  return (
    <AdminShell
      sidebar={<MediaSidebar />}
      topbar={<AdminTopbar pageTitle="Media" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Media</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Media file management — real file uploads via storage.ts.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">ID</th>
                <th className="text-left py-3">Name</th>
                <th className="text-left py-3">MIME Type</th>
                <th className="text-right py-3">Size</th>
                <th className="text-left py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.media ?? []).map((m: { id: string; name: string; mimeType: string; size: number; url: string; createdAt: string }) => (
                <tr key={m.id} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label text-[10px]">{m.id}</td>
                  <td className="py-3 font-mono-label">{m.name}</td>
                  <td className="py-3 font-mono-label text-[10px]">{m.mimeType}</td>
                  <td className="py-3 text-right font-mono-label text-[10px]">{m.size} bytes</td>
                  <td className="py-3 font-mono-label text-[10px] text-[var(--ws-text-muted)]">{new Date(m.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {(data?.media ?? []).length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No media files yet.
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
