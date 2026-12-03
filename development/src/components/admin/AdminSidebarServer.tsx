/**
 * WebServicers — Admin Sidebar (Server Component)
 * Per 04-ADMIN-PANEL-SPEC.md Section 1 & 06 Bug Report 2.3
 *
 * - Docked 244px desktop rail (>= 1024px), drawer on mobile
 * - Zero duplicate React key collisions
 * - Module-gated: hides nav links for disabled AppModules
 * - Accepts pathname from client wrapper for active state
 */

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { hasPermission } from "@/server/auth/rbac";

interface SidebarItem {
  key: string;
  label: string;
  href: string;
  icon: React.ElementType;
  module?: string;
  items?: SidebarItem[];
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  {
    key: "admin-overview",
    label: "Overview",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    key: "admin-incidents",
    label: "Incidents",
    href: "/admin/incidents",
    icon: Shield,
    module: "support_helpdesk",
  },
  {
    key: "admin-clients",
    label: "Clients",
    href: "/admin/customers",
    icon: Users,
    module: "support_helpdesk",
  },
  {
    key: "admin-leads",
    label: "Leads",
    href: "/admin/customers/leads",
    icon: Mail,
    module: "support_helpdesk",
  },
  {
    key: "admin-affiliates",
    label: "Affiliates",
    href: "/admin/affiliates",
    icon: TrendingUp,
    module: "affiliates_resellers",
  },
  {
    key: "admin-products",
    label: "Products",
    href: "/admin/products",
    icon: ShoppingCart,
    module: "products_store",
    items: [
      { key: "admin-products-list", label: "All Products", href: "/admin/products", icon: ShoppingCart, module: "products_store" },
      { key: "admin-packages", label: "Packages", href: "/admin/products/packages", icon: CreditCard, module: "products_store" },
      { key: "admin-addons", label: "Addons", href: "/admin/products/addons", icon: Puzzle, module: "products_store" },
      { key: "admin-categories", label: "Categories", href: "/admin/products/categories", icon: GlobeIcon, module: "products_store" },
    ],
  },
  {
    key: "admin-orders",
    label: "Orders",
    href: "/admin/orders",
    icon: CreditCard,
    module: "products_store",
  },
  {
    key: "admin-billing",
    label: "Billing",
    href: "/admin/billing",
    icon: CreditCard,
    module: "billing_wallet",
  },
  {
    key: "admin-integrations",
    label: "Integrations",
    href: "/admin/integrations",
    icon: Puzzle,
    module: "public_api",
    items: [
      { key: "admin-integrations-hub", label: "A. Integrations Hub", href: "/admin/integrations", icon: Puzzle, module: "public_api" },
      { key: "admin-modules", label: "B. App & Modules", href: "/admin/integrations/modules", icon: Rocket, module: "public_api" },
    ],
  },
  {
    key: "admin-smm",
    label: "SMM Manager",
    href: "/admin/smm",
    icon: TrendingUp,
    module: "smm_panel",
  },
  {
    key: "admin-seo",
    label: "SEO Suite",
    href: "/admin/seo",
    icon: BarChart3,
    module: "seo_suite",
    items: [
      { key: "admin-seo-data-sources", label: "Data Sources", href: "/admin/seo/data-sources", icon: BarChart3, module: "seo_suite" },
      { key: "admin-seo-limits", label: "Limits", href: "/admin/seo/limits", icon: BarChart3, module: "seo_suite" },
      { key: "admin-seo-cache", label: "Cache", href: "/admin/seo/cache", icon: BarChart3, module: "seo_suite" },
      { key: "admin-seo-budgets", label: "Budgets", href: "/admin/seo/budgets", icon: BarChart3, module: "seo_suite" },
      { key: "admin-seo-health", label: "Health", href: "/admin/seo/health", icon: BarChart3, module: "seo_suite" },
      { key: "admin-seo-logs", label: "Logs", href: "/admin/seo/logs", icon: BarChart3, module: "seo_suite" },
    ],
  },
  {
    key: "admin-ai-copilot",
    label: "AI Copilot",
    href: "/admin/ai/copilot",
    icon: Bot,
    module: "ai_copilot",
  },
  {
    key: "admin-support",
    label: "Support",
    href: "/admin/inbox",
    icon: Mail,
    module: "support_helpdesk",
  },
  {
    key: "admin-kb",
    label: "Knowledge Base",
    href: "/admin/support/kb",
    icon: BookOpenIcon,
    module: "knowledge_base",
  },
  {
    key: "admin-settings",
    label: "Settings",
    href: "/admin/settings",
    icon: Settings,
    items: [
      { key: "admin-settings-auth", label: "Authentication", href: "/admin/settings/auth", icon: Settings, module: "public_api" },
      { key: "admin-settings-invoicing", label: "Invoicing", href: "/admin/settings/invoicing", icon: CreditCard, module: "billing_wallet" },
      { key: "admin-settings-notifications", label: "Notifications", href: "/admin/settings/notifications", icon: Mail, module: "support_helpdesk" },
      { key: "admin-settings-security", label: "Security", href: "/admin/settings/security", icon: Shield, module: "public_api" },
    ],
  },
  {
    key: "admin-logs",
    label: "Logs",
    href: "/admin/logs",
    icon: Mail,
  },
];

function LayoutDashboard() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1" ry="1"/><rect x="14" y="3" width="7" height="7" rx="1" ry="1"/><rect x="14" y="14" width="7" height="7" rx="1" ry="1"/><rect x="3" y="14" width="7" height="7" rx="1" ry="1"/></svg>
  );
}
function Shield() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/></svg>
  );
}
function Users() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
  );
}
function Mail() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2"/><polyline points="22,6 12,13 2,6"/></svg>
  );
}
function ShoppingCart() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
  );
}
function CreditCard() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
  );
}
function BarChart3() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
  );
}
function TrendingUp() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/></svg>
  );
}
function Puzzle() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2c3.31 0 5.83 1.34 7.65 3.16l1.28 1.82c.53.76.78 1.7.78 2.72v3c0 1.02-.25 2-.7 2.88l1.42 2.09c.45.66.67 1.51.67 2.42v1c0 1.5-.93 2.75-2.35 3.18l-2.03.61c-.76.23-1.61.23-2.37 0l-2.03-.61c-1.42-.43-2.35-1.68-2.35-3.18v-1c0-.91.22-1.76.67-2.42l1.42-2.09c.45-.88.7-1.86.7-2.88v-3c0-1.02-.25-2-.7-2.88l1.28-1.82C6.17 3.34 8.69 2 12 2"/></svg>
  );
}
function Rocket() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 16.5c-2.84 1.32-5.06 4.2-5.64 7.28l.69 4c.17.98.9 1.73 1.82 1.73h4c.98 0 1.73-.9 1.73-1.82l4-4.59c2.94-3.38 5.64-5.92 7.02-7.72"/><path d="M13.5 6c-.83 0-1.5.67-1.5 1.5v3c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-3c0-.83-.67-1.5-1.5-1.5"/><path d="M6.5 6c-.83 0-1.5.67-1.5 1.5v3c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-3c0-.83-.67-1.5-1.5-1.5"/></svg>
  );
}
function GlobeIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
  );
}
function BookOpenIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
  );
}
function Bot() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/></svg>
  );
}
function Settings() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1.82.33 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.82-.33"/></svg>
  );
}

export interface AdminSidebarServerProps {
  pathname: string;
  user?: {
    id: string;
    email: string;
    name: string | null;
    role: string;
    status: string;
    walletBalance: number;
    currencyCode: string;
  };
}

export async function AdminSidebarServer({
  pathname,
  user,
}: AdminSidebarServerProps) {
  const role = user?.role ?? "USER";
  // Filter items by module gating
  const visibleItems: SidebarItem[] = [];
  for (const item of SIDEBAR_ITEMS) {
    if (item.module) {
      const enabled = hasPermission(role, item.module, "read");
      if (!enabled) continue;
    }
    const visibleSubItems: SidebarItem[] = item.items
      ? item.items
          .filter(
            (sub) => !sub.module || hasPermission(role, sub.module, "read"),
          )
          .map((sub) => sub)
      : [];
    visibleItems.push({ ...item, items: visibleSubItems });
  }

  return (
    <nav className="flex flex-col gap-0.5">
      {visibleItems.map((item) => {
        const hasChildren = item.items && item.items.length > 0;
        const isActive =
          pathname === item.href ||
          (hasChildren &&
            item.items!.some((sub) => pathname.startsWith(sub.href)));

        if (hasChildren) {
          const children = item.items!;
          return (
            <div key={item.key} className="flex flex-col gap-0.5">
              <button
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 text-sm font-mono-label transition-colors",
                  isActive
                    ? "bg-[var(--accent)] text-[var(--primary-text)]"
                    : "text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)] hover:text-[var(--sidebar-accent-foreground)]",
                )}
              >
                <item.icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
              <div className="flex flex-col gap-0.5 pl-8">
                {children.map((sub) => (
                  <Link
                    key={sub.key}
                    href={sub.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-1.5 text-xs font-mono-label transition-colors",
                      pathname === sub.href
                        ? "bg-[var(--accent)] text-[var(--primary-text)]"
                        : "text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)]",
                    )}
                  >
                    <sub.icon className="h-3.5 w-3.5" />
                    <span>{sub.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          );
        }

        return (
          <Link
            key={item.key}
            href={item.href}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 text-sm font-mono-label transition-colors",
              isActive
                ? "bg-[var(--accent)] text-[var(--primary-text)]"
                : "text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)] hover:text-[var(--sidebar-accent-foreground)]",
            )}
          >
            <item.icon className="h-4 w-4" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
