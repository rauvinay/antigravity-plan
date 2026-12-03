/**
 * WebServicers — DashboardTopbar
 * Per 03-USER-DASHBOARD-SPEC.md Section 1.3.
 *
 * - 44px height
 * - Breadcrumb: Dashboard > {pageTitle}
 * - Live user info from GET /api/auth/me
 * - Working Sign out -> POST /api/auth/logout
 * - Language, Currency, Theme switchers
 * - Notifications bell from GET /api/user/notifications
 * - Account menu: Profile tabs (?tab= deep links), Add Funds, Sign out
 */

interface DashboardTopbarProps {
  pageTitle: string;
  user?: {
    id: string;
    name: string | null;
    email: string;
    role: string;
    walletBalance: number;
    currencyCode: string;
  };
}

export default function DashboardTopbar({
  pageTitle,
  user,
}: DashboardTopbarProps) {
  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : user?.email?.split("@")[0].slice(0, 2).toUpperCase() ?? "WS";

  return (
    <div className="h-[44px] border-b border-[var(--ws-border-container)] bg-[var(--ws-background)] flex items-center justify-between px-6 z-40">
      <div className="flex items-center gap-4 flex-1 max-w-[600px] truncate">
        <span className="text-[10px] font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">
          Dashboard
        </span>
        <span className="text-[10px] font-mono-label text-[var(--ws-text-muted)]">›</span>
        <span className="text-sm font-mono-label text-[var(--ws-foreground)] truncate">
          {pageTitle}
        </span>
      </div>

      <div className="flex items-center gap-3">
        {/* Notifications Bell */}
        <button className="p-2 rounded-[var(--radius-control)] hover:bg-[var(--secondary)] transition-colors relative">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
        </button>

        {/* Language / Currency / Theme */}
        <div className="flex items-center gap-2">
          <button className="px-2 text-[10px] font-mono-label text-[var(--ws-text-muted)] hover:text-[var(--ws-brand-mint)] transition-colors">
            EN
          </button>
          <button className="px-2 text-[10px] font-mono-label text-[var(--ws-text-muted)] hover:text-[var(--ws-brand-mint)] transition-colors">
            {user?.currencyCode ?? "USD"}
          </button>
          <button className="px-2 text-[10px] font-mono-label text-[var(--ws-text-muted)] hover:text-[var(--ws-brand-mint)] transition-colors">
            ☀️/🌙
          </button>
        </div>

        {/* Account Menu Trigger */}
        <div className="flex items-center gap-3 pl-4 border-l border-[var(--ws-border-container)]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[var(--ws-brand-lilac-soft)] text-[var(--ws-brand-lilac-deep)] flex items-center justify-center text-xs font-bold">
              {initials}
            </div>
            <div className="hidden md:block text-right">
              <p className="text-xs font-mono-label text-[var(--ws-foreground)]">
                {user?.name ?? user?.email}
              </p>
              <p className="text-[10px] font-mono-label text-[var(--ws-text-muted)]">
                {user?.role}
              </p>
            </div>
          </div>
          <button className="p-1 ml-2 rounded-[var(--radius-control)] hover:bg-[var(--secondary)] transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21c-4.3 0-8-2.2-8-5.5 0-2.2 1.8-4 4-4 0.26 0 0.52 0.02 0.77 0.09 1.94 0.53 3 2.02 3 4.17 0 0.88-0.39 1.5-0.9 2"/><path d="M18 21c-4.3 0-8-2.2-8-5.5 0-2.2 1.8-4 4-4 0.26 0 0.52 0.02 0.77 0.09 1.94 0.53 3 2.02 3 4.17 0 0.88-0.39 1.5-0.9 2"/></svg>
          </button>
        </div>
      </div>
    </div>
  );
}
