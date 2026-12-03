"use client";

/**
 * WebServicers — DashboardShell
 * Per 03-USER-DASHBOARD-SPEC.md Section 1.
 *
 * - 244px workspace-rail sidebar, docked on desktop (>= 1025px), drawer on mobile
 * - 44px topbar with breadcrumb and user info
 * - Accepts children for page content
 */

import * as React from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { DashboardSidebar } from "./DashboardSidebar";
import DashboardTopbar from "./DashboardTopbar";

interface DashboardShellProps {
  pageTitle: string;
  user: {
    id: string;
    name: string | null;
    email: string;
    role: string;
    status?: string;
    walletBalance: number;
    currencyCode: string;
  };
  children: React.ReactNode;
}

export default function DashboardShell({
  pageTitle,
  user,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();

  return (
    <div className="flex h-full w-full bg-[var(--ws-background)] text-[var(--ws-foreground)]">
      {/* Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col w-[244px] border-r border-[var(--ws-border-container)] bg-[var(--ws-card)] z-20",
        )}
      >
        <div className="p-4 border-b border-[var(--ws-border-container)]">
          <Link href="/" className="flex items-center gap-2">
            <span className="w-7 h-7 rounded bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] flex items-center justify-center text-xs font-bold">
              W
            </span>
            <span className="font-mono-label text-sm text-[var(--ws-foreground)]">
              WebServicers
            </span>
          </Link>
        </div>
        <DashboardSidebar pathname={pathname} user={user} />
      </aside>

      {/* Main content area */}
      <div className="flex flex-col flex-1 min-w-0">
        <DashboardTopbar pageTitle={pageTitle} user={user} />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
