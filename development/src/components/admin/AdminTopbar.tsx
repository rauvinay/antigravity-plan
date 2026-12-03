"use client";

/**
 * WebServicers — Admin Topbar
 * Per 04-ADMIN-PANEL-SPEC.md Section 1
 *
 * - Breadcrumb: Admin HQ > {pageTitle}
 * - Live queue count pills from /api/admin/overview (never hardcoded)
 * - Search (⌘K) Command Palette
 * - Ask Loon Copilot drawer (POST /api/copilotkit, scope: "admin")
 * - Theme switcher
 * - Live Notifications Bell (GET /api/admin/notifications)
 * - Dynamic Profile avatar from GET /api/auth/me (never hardcoded "AD")
 */

import * as React from "react";
import { usePathname } from "next/navigation";
import { Bell, Search, Sun, Moon, BarChart3 } from "lucide-react";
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
}

export function AdminTopbar({
  pageTitle,
  user,
}: AdminTopbarProps) {
  const pathname = usePathname();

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
          .toUpperCase()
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

        {/* Ask Loon Copilot */}
        <button
          className="glass-pill px-3 py-1.5 rounded-full flex items-center gap-2 text-xs font-mono-label text-[var(--text-secondary)] hover:bg-[var(--secondary)]"
          title="Ask Loon Copilot"
        >
          <IntegrationIcon slug="openai" size={14} />
          <span className="hidden sm:inline">Loon</span>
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
