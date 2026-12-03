import * as React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

export default async function IntegrationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <AdminShell
      sidebar={<DetailSidebar />}
      topbar={<AdminTopbar pageTitle={`Integration: ${id}`} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Integration Details</h1>
        <div id="integration-detail" className="rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--card)] p-6">
          <p className="font-mono-label text-[var(--muted-foreground)]">
            Loading integration configuration...
          </p>
        </div>

        <script
          id="integration-detail-init"
          dangerouslySetInnerHTML={{
            __html: `
              (async () => {
                const res = await fetch('/api/admin/integrations?provider=${encodeURIComponent('${id}')}');
                const data = await res.json();
                const container = document.getElementById('integration-detail');
                const integration = data.integrations?.[0];
                if (!integration) {
                  container.innerHTML = '<p className="text-[var(--destructive)]">Integration not found</p>';
                  return;
                }
                container.innerHTML = \`
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-10 h-10 rounded bg-[var(--secondary)] flex items-center justify-center text-xs font-mono-label">
                      \${integration.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h2 className="font-semibold text-[var(--foreground)]">\${integration.name}</h2>
                      <div className="font-mono-label text-xs text-[var(--muted-foreground)]">\${integration.slug} • \${integration.category}</div>
                    </div>
                    <div className="ml-auto">
                      <span className=\${integration.isEnabled ? 'bg-[var(--success-subtle)] text-[var(--success)]' : 'bg-[var(--danger-subtle)] text-[var(--destructive)]'} className="font-mono-label text-xs px-2 py-1 rounded">
                        \${integration.isEnabled ? 'Enabled' : 'Disabled'}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h3 className="font-mono-label text-xs text-[var(--muted-foreground)] uppercase tracking-wider">Configuration</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      \${Object.entries(integration.config || {}).map(([key, value]) => \`
                        <div className="bg-[var(--secondary)] p-3 rounded-md">
                          <div className="font-mono-label text-xs text-[var(--muted-foreground)] mb-1">\${key}</div>
                          <div className="font-mono-label text-sm text-[var(--foreground)] break-all">\${value}</div>
                        </div>
                      \`).join('')}
                    </div>
                  </div>
                  <div className="mt-6 pt-6 border-t border-[var(--border)]">
                    <h3 className="font-mono-label text-xs text-[var(--muted-foreground)] uppercase tracking-wider mb-3">Connection Test</h3>
                    <button onclick="testConnection('\${integration.id}')" className="flex items-center gap-2 px-4 py-2 bg-[var(--primary)] text-[var(--primary-text)] rounded-md font-mono-label text-sm hover:opacity-90 transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/></svg>
                      Test Connection
                    </button>
                    <div id="test-result" className="mt-3 font-mono-label text-xs"></div>
                  </div>
                \`;
              })();

              async function testConnection(integrationId) {
                const resultEl = document.getElementById('test-result');
                resultEl.textContent = 'Testing...';
                try {
                  const res = await fetch('/api/admin/integrations/test', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ integrationId }),
                  });
                  const data = await res.json();
                  resultEl.innerHTML = \`
                    <span className=\${data.success ? 'text-[var(--success)]' : 'text-[var(--destructive)]'}>
                      \${data.success ? 'Connection successful' : 'Connection failed'}\${data.error ? ' - ' + data.error : ''}
                    </span>
                  \`;
                } catch (err) {
                  resultEl.textContent = 'Connection failed';
                }
              }
            `,
          }}
        />
      </div>
    </AdminShell>
  );
}

function DetailSidebar() {
  return null;
}
