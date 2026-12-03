import * as React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

export default async function ModulesPage() {
  return (
    <AdminShell
      sidebar={<ModulesSidebar />}
      topbar={<AdminTopbar pageTitle="App & Modules" />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">B. App & Modules</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Master feature-flag registry controlling entire platform systems.
          Disabling a module hides its navigation and returns 503 on its APIs.
        </p>

        <div id="modules-list" className="space-y-3">
          {/* Modules rendered client-side via fetch from /api/admin/modules */}
        </div>

        <script
          id="modules-init"
          dangerouslySetInnerHTML={{
            __html: `
              (async () => {
                const res = await fetch('/api/admin/modules');
                const data = await res.json();
                const container = document.getElementById('modules-list');
                for (const m of data.modules) {
                  const el = document.createElement('div');
                  el.className = 'rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--card)] p-4 flex items-center justify-between';
                  el.innerHTML = \`
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-[var(--secondary)] flex items-center justify-center text-xs font-mono-label">
                        \${m.key.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-[var(--foreground)]">\${m.name}</div>
                        <div className="font-mono-label text-xs text-[var(--muted-foreground)]">\${m.key}</div>
                        \${m.betaOnly || m.maintenanceMode || (m.rolloutPercent && m.rolloutPercent < 100) ? \`<div class="flex items-center gap-1 mt-1">\${m.betaOnly ? '<span class="text-[10px] font-mono-label px-2 py-0.5 rounded bg-[var(--secondary)] text-[var(--muted-foreground)]">BETA</span>' : ''}\${m.maintenanceMode ? '<span class="text-[10px] font-mono-label px-2 py-0.5 rounded bg-[var(--secondary)] text-[var(--muted-foreground)]">MAINTENANCE</span>' : ''}\${m.rolloutPercent && m.rolloutPercent < 100 ? '<span class="text-[10px] font-mono-label px-2 py-0.5 rounded bg-[var(--secondary)] text-[var(--muted-foreground)]">ROLLOUT ' + m.rolloutPercent + '%</span>' : ''}</div>\` : ''}
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" \${m.enabled ? 'checked' : ''} data-key="\${m.key}">
                      <div className="w-11 h-6 bg-[var(--secondary)] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-[var(--border)] after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[var(--primary)]"></div>
                    </label>
                  \`;
                  el.querySelector('input').addEventListener('change', async (e) => {
                    const key = e.target.dataset.key;
                    const enabled = e.target.checked;
                    await fetch('/api/admin/modules', {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ key, enabled }),
                    });
                  });
                  container.appendChild(el);
                }
              })();
            `,
          }}
        />
      </div>
    </AdminShell>
  );
}

function ModulesSidebar() {
  return null;
}
