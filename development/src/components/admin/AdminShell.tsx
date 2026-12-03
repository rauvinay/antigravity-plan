"use client";

/**
 * WebServicers — Admin Shell
 * Per 04-ADMIN-PANEL-SPEC.md Section 1 & 01-EXACT-UI-UX-DESIGN-SYSTEM.md Section 4
 *
 * Workspace shell geometry:
 * - Desktop (>= 1025px): CSS Grid 244px sidebar + content, sticky rail
 * - Mobile (<= 1024px): drawer navigation
 */

import * as React from "react";

interface AdminShellProps {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
  topbar?: React.ReactNode;
}

export function AdminShell({
  children,
  sidebar,
  topbar,
}: AdminShellProps) {
  return (
    <div className="app-shell--workspace min-h-svh bg-[var(--sidebar)]">
      <aside className="workspace-rail flex flex-col gap-1">
        {sidebar}
      </aside>
      <div className="flex flex-col h-svh">
        <header className="shell-topbar z-10">{topbar}</header>
        <main className="shell-content-surface flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
