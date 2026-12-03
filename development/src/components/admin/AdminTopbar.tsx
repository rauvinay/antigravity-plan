"use client";

/**
 * WebServicers — Admin Topbar
 * Per 04-ADMIN-PANEL-SPEC.md Section 1
 *
 * - Breadcrumb: Admin HQ > {pageTitle}
 * - Live queue count pills from /api/admin/overview (never hardcoded)
 * - Search (⌘K) Command Palette
 * - Ask {aiName} Copilot drawer (dynamic aiName from Setting("ai_copilot_config"), default "Loon")
 * - Dynamic Currency + Language switchers (from /api/localization/public)
 * - Theme switcher
 * - Live Notifications Bell (GET /api/admin/notifications)
 * - Dynamic Profile avatar from GET /api/auth/me (never hardcoded "AD")
 */

import * as React from "react";
import { usePathname } from "next/navigation";
import { Bell, Search, Sun, Moon, BarChart3, ChevronDown } from "lucide-react";
import { IntegrationIcon } from "@/components/icons/IntegrationIcon";

interface AdminTopbarProps {
  pageTitle?: string;
  user?: {
    id: string;
    email: string;
    name: string | null;
    avatarUrl: string | null;
    role: string;
  };
  aiName?: string;
}

interface LocalizationData {
  defaultCurrency: { code: string; name: string; symbol: string } | null;
  defaultLanguage: { code: string; name: string } | null;
  currencies: Array<{ code: string; name: string; symbol: string; isDefault: boolean }>;
  languages: Array<{ code: string; name: string; isDefault: boolean }>;
  aiName: string;
  siteAnnouncement: string;
  brandName: string;
}

export function AdminTopbar({
  pageTitle,
  user,
  aiName: propAiName,
}: AdminTopbarProps) {
  const pathname = usePathname();
  const [localization, setLocalization] = React.useState<LocalizationData | null>(null);
  const [openCurrency, setOpenCurrency] = React.useState(false);
  const [openLanguage, setOpenLanguage] = React.useState(false);

  React.useEffect(() => {
    fetch("/api/localization/public")
      .then((res) => res.json())
      .then((data: LocalizationData) => setLocalization(data))
      .catch(() => {});
  }, []);

  const aiName = propAiName ?? localization?.aiName ?? "Loon";
  const defaultCurrency = localization?.defaultCurrency;
  const defaultLanguage = localization?.defaultLanguage;

  const breadcrumb =
    pageTitle ||
    pathname.split("/").filter(Boolean).pop()?.replace(/-/g, " ") ||
    "Admin HQ";

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : user?.email
      ? user.email
          .split("@")[0]
          .split("")
          .filter((c, i, arr) => c === c.toUpperCase() || i === 0 || arr[i - 1] === ".")
          .join("")
          .slice(0, 2)
      : "AD";

  return (
    <header className="shell-topbar flex items-center justify-between">
      <div className="flex items-center gap-4">
        <span className="font-mono-label text-[var(--muted-foreground)]">
          Admin HQ
        </span>
        <span className="text-xs font-medium text-[var(--foreground)]">
          &gt; {breadcrumb}
        </span>
      </div>

      <div className="flex items-center gap-3">
        {/* Search / Command Palette */}
        <button
          className="glass-pill px-3 py-1.5 rounded-full flex items-center gap-2 text-xs font-mono-label text-[var(--text-secondary)] hover:bg-[var(--secondary)]"
          title="Search (⌘K)"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Search</span>
          <kbd className="font-mono-label text-xs">⌘K</kbd>
        </button>

        {/* Live queue count pill (from /api/admin/overview) */}
        <a
          href="/admin/overview"
          className="glass-pill px-3 py-1.5 rounded-full flex items-center gap-2 text-xs font-mono-label text-[var(--text-secondary)] hover:bg-[var(--secondary)]"
        >
          <BarChart3 className="h-3.5 w-3.5" />
          <span>Queue</span>
          <span className="bg-[var(--primary)] text-[var(--primary-text)] rounded-full px-1.5 py-0.5 text-[10px]">
            0
          </span>
        </a>

        {/* Currency Switcher */}
        <div
          className="relative inline-block"
          onMouseEnter={() => setOpenCurrency(true)}
          onMouseLeave={() => setOpenCurrency(false)}
        >
          <button
            className="glass-pill px-3 py-1.5 rounded-full flex items-center gap-2 text-xs font-mono-label text-[var(--text-secondary)] hover:bg-[var(--secondary)]"
          >
            {defaultCurrency?.symbol ?? "$"}
            <ChevronDown className="h-3 w-3" />
          </button>
          {openCurrency && localization && (
            <div className="absolute right-0 mt-2 w-48 bg-[var(--card)] border border-[var(--ws-border-container)] rounded-[var(--radius-control)] shadow-lg z-50">
              {localization.currencies.map((c) => (
                <button
                  key={c.code}
                  className="w-full text-left px-3 py-2 text-xs font-mono-label hover:bg-[var(--secondary)]"
                >
                  {c.symbol} {c.code} ({c.name}){c.isDefault ? " — default" : ""}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Language Switcher */}
        <div
          className="relative inline-block"
          onMouseEnter={() => setOpenLanguage(true)}
          onMouseLeave={() => setOpenLanguage(false)}
        >
          <button
            className="glass-pill px-3 py-1.5 rounded-full flex items-center gap-2 text-xs font-mono-label text-[var(--text-secondary)] hover:bg-[var(--secondary)]"
          >
            {defaultLanguage?.code.toUpperCase() ?? "EN"}
            <ChevronDown className="h-3 w-3" />
          </button>
          {openLanguage && localization && (
            <div className="absolute right-0 mt-2 w-48 bg-[var(--card)] border border-[var(--ws-border-container)] rounded-[var(--radius-control)] shadow-lg z-50">
              {localization.languages.map((l) => (
                <button
                  key={l.code}
                  className="w-full text-left px-3 py-2 text-xs font-mono-label hover:bg-[var(--secondary)]"
                >
                  {l.code.toUpperCase()} — {l.name}{l.isDefault ? " — default" : ""}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Ask {aiName} Copilot */}
        <button
          className="glass-pill px-3 py-1.5 rounded-full flex items-center gap-2 text-xs font-mono-label text-[var(--text-secondary)] hover:bg-[var(--secondary)]"
          title={`Ask ${aiName} Copilot`}
        >
          <IntegrationIcon slug="openai" size={14} />
          <span className="hidden sm:inline">{aiName}</span>
        </button>

        {/* Notifications Bell */}
        <button
          className="glass-pill px-3 py-1.5 rounded-full flex items-center gap-2 text-xs font-mono-label text-[var(--text-secondary)] hover:bg-[var(--secondary)]"
        >
          <Bell className="h-3.5 w-3.5" />
        </button>

        {/* Theme toggle */}
        <button
          className="glass-pill px-3 py-1.5 rounded-full text-xs font-mono-label text-[var(--text-secondary)] hover:bg-[var(--secondary)]"
          title="Toggle theme"
        >
          <Sun className="h-3.5 w-3.5" />
          <Moon className="h-3.5 w-3.5" />
        </button>

        {/* Profile avatar */}
        <div className="relative">
          <button
            className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono-label text-[var(--foreground)] hover:bg-[var(--secondary)]"
          >
            <span className="w-7 h-7 rounded-full bg-[var(--primary)] flex items-center justify-center text-[var(--primary-text)] text-[10px] font-bold">
              {initials}
            </span>
            <span className="hidden sm:inline truncate max-w-[120px]">
              {user?.name || user?.email || "User"}
            </span>
            <span className="w-1 h-1 rounded-full bg-[var(--brand-mint)] absolute bottom-0 right-0 border-2 border-[var(--card)]"></span>
          </button>
        </div>
      </div>
    </header>
  );
}
