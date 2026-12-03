"use client";

/**
 * WebServicers — Marketing Navbar
 * Per 02-PUBLIC-FRONTEND-SPEC.md Section 1.2 & 01-EXACT-UI-UX-DESIGN-SYSTEM.md
 *
 * Sticky glass-pill navbar, dynamic NavigationItem mega-menu,
 * session-aware auth controls (USER vs ADMIN/STAFF vs logged out).
 */

import * as React from "react";
import Link from "next/link";
import { Menu, ShoppingCart, ChevronDown, X } from "lucide-react";

export function Navbar() {
  const [navItems, setNavItems] = React.useState<Array<{
    id: string;
    label: string;
    href: string;
    icon?: string | null;
    module?: string | null;
    parentId?: string | null;
    sortOrder: number;
    isActive: boolean;
  }>>([]);
  const [settings, setSettings] = React.useState<Record<string, string>>({});
  const [localization, setLocalization] = React.useState<{
    defaultCurrency?: { code: string; name: string; symbol: string } | null;
    defaultLanguage?: { code: string; name: string } | null;
    aiName?: string;
  } | null>(null);
  const [session, setSession] = React.useState<{
    id: string;
    email: string;
    name: string | null;
    avatarUrl: string | null;
    role: string;
  } | null>(null);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [megaOpen, setMegaOpen] = React.useState(false);

  React.useEffect(() => {
    const loadNav = async () => {
      const [navRes, sessionRes, locRes] = await Promise.all([
        fetch("/api/navigation"),
        fetch("/api/auth/me"),
        fetch("/api/localization/public"),
      ]);
      if (navRes.ok) {
        const navData = await navRes.json();
        setNavItems(navData.navigation || []);
        setSettings(navData.settings || {});
      }
      if (sessionRes.ok) {
        const sessionData = await sessionRes.json();
        setSession(sessionData.user || null);
      }
      if (locRes.ok) {
        const locData = await locRes.json();
        setLocalization({
          defaultCurrency: locData.defaultCurrency ?? null,
          defaultLanguage: locData.defaultLanguage ?? null,
          aiName: locData.aiName ?? "Loon",
        });
      }
    };
    loadNav();
  }, []);

  const rootItems = navItems.filter((i) => !i.parentId);
  const childItems = navItems.filter((i) => i.parentId);

  const brandName = settings["site.name"] || "WebServicers";
  const siteAnnouncement = settings["site_announcement"];

  const isLoggedIn = !!session;
  const isAdminStaff = isLoggedIn && (session.role === "ADMIN" || session.role === "STAFF");

  const cartCount = 0; // Will be wired to cart state in milestone 3.3

  const initials = session?.name
    ? session.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : session?.email
      ? session.email.split("@")[0].split("").filter((c, i, arr) => c === c.toUpperCase() || i === 0 || arr[i - 1] === ".").join("").slice(0, 2).toUpperCase()
      : "WS";

  return (
    <>
      {/* Top Announcement Bar */}
      {siteAnnouncement && (
        <div className="bg-[var(--ws-dark-surface)] text-white px-6 py-2 font-mono-label text-xs text-center">
          <span className="mr-2 inline-flex items-center gap-1">
            <span className="bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] rounded px-1.5 py-0.5 text-[10px] font-bold">READY TO GROW</span>
          </span>
          {siteAnnouncement}
          <a href="/talk-to-an-expert?ref=banner" className="ml-4 text-[var(--ws-brand-mint)] hover:underline">Book a call &rarr;</a>
        </div>
      )}

      {/* Sticky Navbar */}
      <nav className="sticky top-3 z-50">
        <div className="glass-pill mx-6 mt-2 mb-6 rounded-[var(--radius-surface)] px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-[var(--ws-brand-lilac-deep)] flex items-center justify-center text-xs font-bold text-white">
                W
              </div>
              <span className="font-bold text-xl tracking-tight text-[var(--ws-foreground)]">{brandName}</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {rootItems.map((item) => {
              const children = childItems.filter((c) => c.parentId === item.id);
              if (children.length > 0) {
                return (
                  <div
                    key={item.id}
                    className="relative group"
                    onMouseEnter={() => setMegaOpen(true)}
                    onMouseLeave={() => setMegaOpen(false)}
                  >
                    <Link
                      href={item.href}
                      className="font-mono-label text-xs text-[var(--ws-text-secondary)] hover:text-[var(--ws-brand-lilac-deep)] transition-colors px-3 py-2"
                    >
                      {item.label} <ChevronDown size={12} className="ml-1 opacity-50" />
                    </Link>
                    {megaOpen && (
                      <div className="absolute top-full left-0 mt-2 w-80 glass-pill rounded-[var(--radius-surface)] p-4 shadow-[var(--overlay-shadow)] z-50">
                        <div className="grid grid-cols-2 gap-6">
                          {children.map((child) => (
                            <Link
                              key={child.id}
                              href={child.href}
                              className="font-mono-label text-xs text-[var(--ws-foreground)] hover:text-[var(--ws-brand-lilac-deep)] py-1 transition-colors"
                            >
                              {child.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              // Module-gated items
              if (item.module) {
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="font-mono-label text-xs text-[var(--ws-text-secondary)] hover:text-[var(--ws-brand-lilac-deep)] transition-colors px-3 py-2"
                  >
                    {item.label}
                  </Link>
                );
              }

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className="font-mono-label text-xs text-[var(--ws-text-secondary)] hover:text-[var(--ws-brand-lilac-deep)] transition-colors px-3 py-2"
                >
                  {item.label}
                </Link>
              );
            })}

            {/* Session-aware auth controls */}
            {isLoggedIn ? (
              <div className="flex items-center gap-3">
                {cartCount > 0 ? (
                  <Link href="/cart" className="relative p-2 text-[var(--ws-text-secondary)] hover:text-[var(--ws-brand-lilac-deep)] transition-colors">
                    <ShoppingCart size={18} />
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[var(--ws-brand-red)] text-[10px] font-bold text-white flex items-center justify-center">
                      {cartCount}
                    </span>
                  </Link>
                ) : null}
                {isAdminStaff ? (
                  <>
                    <Link href="/admin" className="font-mono-label text-xs px-3 py-2 rounded-md bg-[var(--ws-brand-lilac-deep)] text-white hover:bg-[#4d55c2] transition-colors">
                      Admin Console
                    </Link>
                    <Link href="/dashboard" className="font-mono-label text-xs px-3 py-2 rounded-md bg-[var(--secondary)] text-[var(--ws-foreground)] hover:bg-[#e7e5ea] transition-colors">
                      Dashboard
                    </Link>
                    <div className="relative">
                      <button className="flex items-center gap-2 p-1.5 rounded-full hover:bg-[var(--secondary)] transition-colors">
                        <div className="w-7 h-7 rounded-full bg-[var(--ws-brand-lilac-deep)] flex items-center justify-center text-white text-[10px] font-bold">
                          {initials}
                        </div>
                        <span className="hidden md:inline font-mono-label text-xs text-[var(--ws-foreground)]">{session?.name || session?.email}</span>
                        <ChevronDown size={14} />
                      </button>
                      <div className="absolute right-0 mt-2 w-48 glass-pill rounded-[var(--radius-surface)] p-2 shadow-[var(--overlay-shadow)] z-50">
                        <Link href="/dashboard" className="block px-3 py-2 font-mono-label text-xs text-[var(--ws-foreground)] hover:bg-[var(--secondary)] rounded-md">
                          Dashboard
                        </Link>
                        <Link href="/dashboard/orders" className="block px-3 py-2 font-mono-label text-xs text-[var(--ws-foreground)] hover:bg-[var(--secondary)] rounded-md">
                          Orders
                        </Link>
                        <button onClick={() => fetch("/api/auth/logout", { method: "POST" }).then(() => window.location.reload())} className="w-full text-left px-3 py-2 font-mono-label text-xs text-[var(--destructive)] hover:bg-[var(--danger-subtle)] rounded-md">
                          Sign out
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="relative">
                    <button className="flex items-center gap-2 p-1.5 rounded-full hover:bg-[var(--secondary)] transition-colors">
                      <div className="w-7 h-7 rounded-full bg-[var(--ws-brand-lilac-deep)] flex items-center justify-center text-white text-[10px] font-bold">
                        {initials}
                      </div>
                      <span className="hidden md:inline font-mono-label text-xs text-[var(--ws-foreground)]">{session?.name || session?.email}</span>
                      <ChevronDown size={14} />
                    </button>
                    <div className="absolute right-0 mt-2 w-48 glass-pill rounded-[var(--radius-surface)] p-2 shadow-[var(--overlay-shadow)] z-50">
                      <Link href="/dashboard" className="block px-3 py-2 font-mono-label text-xs text-[var(--ws-foreground)] hover:bg-[var(--secondary)] rounded-md">
                        Dashboard
                      </Link>
                      <Link href="/dashboard/orders" className="block px-3 py-2 font-mono-label text-xs text-[var(--ws-foreground)] hover:bg-[var(--secondary)] rounded-md">
                        Orders
                      </Link>
                      <button onClick={() => fetch("/api/auth/logout", { method: "POST" }).then(() => window.location.reload())} className="w-full text-left px-3 py-2 font-mono-label text-xs text-[var(--destructive)] hover:bg-[var(--danger-subtle)] rounded-md">
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="font-mono-label text-xs px-3 py-2 rounded-md text-[var(--ws-text-secondary)] hover:bg-[var(--secondary)] hover:text-[var(--ws-foreground)] transition-colors">
                  Sign in
                </Link>
                <Link href="/talk-to-an-expert?ref=nav" className="font-mono-label text-xs px-3 py-2 rounded-md bg-[var(--ws-brand-lilac-deep)] text-white hover:bg-[#4d55c2] transition-colors">
                  Talk to an Expert
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 text-[var(--ws-text-secondary)] hover:text-[var(--ws-brand-lilac-deep)]"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] flex flex-col lg:hidden">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative w-full max-w-md bg-[var(--ws-card)] shadow-[var(--overlay-shadow)] p-6">
            <div className="flex items-center justify-between mb-6">
              <Link href="/" className="flex items-center gap-2">
                <div className="w-8 h-8 rounded bg-[var(--ws-brand-lilac-deep)] flex items-center justify-center text-xs font-bold text-white">W</div>
                <span className="font-bold text-lg tracking-tight">{brandName}</span>
              </Link>
              <button onClick={() => setMobileOpen(false)} className="p-2 text-[var(--ws-text-secondary)] hover:text-[var(--ws-brand-lilac-deep)]">
                <X size={20} />
              </button>
            </div>
            <nav className="space-y-3">
              {rootItems.map((item) => {
                const children = childItems.filter((c) => c.parentId === item.id);
                if (children.length > 0) {
                  return (
                    <div key={item.id} className="border-b border-[var(--ws-border-container)] pb-3">
                      <Link href={item.href} className="block font-mono-label text-xs text-[var(--ws-foreground)] py-2">
                        {item.label}
                      </Link>
                      <div className="ml-4 space-y-1">
                        {children.map((child) => (
                          <Link key={child.id} href={child.href} className="block font-mono-label text-xs text-[var(--ws-text-secondary)] py-1 hover:text-[var(--ws-brand-lilac-deep)]">
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                }
                return (
                  <Link key={item.id} href={item.href} className="block font-mono-label text-xs text-[var(--ws-foreground)] py-2 hover:text-[var(--ws-brand-lilac-deep)]">
                    {item.label}
                  </Link>
                );
              })}
              <div className="pt-4 border-t border-[var(--ws-border-container)]">
                {isLoggedIn ? (
                  <>
                    <Link href="/dashboard" className="block font-mono-label text-xs text-[var(--ws-foreground)] py-2">Dashboard</Link>
                    {isAdminStaff && <Link href="/admin" className="block font-mono-label text-xs text-[var(--ws-foreground)] py-2">Admin Console</Link>}
                    <button onClick={() => fetch("/api/auth/logout", { method: "POST" }).then(() => window.location.reload())} className="w-full text-left block font-mono-label text-xs text-[var(--destructive)] py-2">Sign out</button>
                  </>
                ) : (
                  <>
                    <Link href="/login" className="block font-mono-label text-xs text-[var(--ws-foreground)] py-2">Sign in</Link>
                    <Link href="/talk-to-an-expert?ref=nav" className="block font-mono-label text-xs text-[var(--ws-brand-lilac-deep)] py-2">Talk to an Expert</Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
