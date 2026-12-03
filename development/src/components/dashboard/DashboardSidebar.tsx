/**
 * WebServicers — DashboardSidebar
 * Per 03-USER-DASHBOARD-SPEC.md Section 1.2.
 *
 * - 244px workspace-rail, docked on desktop (>= 1025px), drawer on mobile
 * - Module-gated sections
 * - Canonical URLs (no redirect aliases)
 * - SEO project switcher context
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
    key: "dashboard-overview",
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    key: "dashboard-plans",
    label: "Plans & Pricing",
    href: "/dashboard/plans",
    icon: ShoppingCart,
    module: "products_store",
  },
  {
    key: "dashboard-smm",
    label: "SMM Services",
    href: "/dashboard/smm",
    icon: TrendingUp,
    module: "smm_panel",
    items: [
      { key: "dashboard-smm-new-order", label: "New Order", href: "/dashboard/smm/new-order", icon: Plus, module: "smm_panel" },
      { key: "dashboard-smm-orders", label: "Orders", href: "/dashboard/smm/orders", icon: CreditCard, module: "smm_panel" },
      { key: "dashboard-smm-services", label: "Services", href: "/dashboard/smm/services", icon: LayoutGrid, module: "smm_panel" },
    ],
  },
  {
    key: "dashboard-seo",
    label: "SEO Suite",
    href: "/dashboard/seo",
    icon: BarChart3,
    module: "seo_suite",
    items: [
      { key: "dashboard-seo-overview", label: "SEO Overview", href: "/dashboard/seo/workspace/dashboard", icon: LayoutDashboard, module: "seo_suite" },
      { key: "dashboard-seo-site-audit", label: "Site Health", href: "/dashboard/seo/workspace/site-audit", icon: Activity, module: "seo_suite" },
      { key: "dashboard-seo-rank-tracker", label: "Rank Tracker", href: "/dashboard/seo/workspace/rank-tracking", icon: BarChart3, module: "seo_suite" },
      { key: "dashboard-seo-keyword-explorer", label: "Keyword Explorer", href: "/dashboard/seo/workspace/keyword-research", icon: Search, module: "seo_suite" },
      { key: "dashboard-seo-backlinks", label: "Backlink Profile", href: "/dashboard/seo/workspace/backlinks", icon: LinkIcon, module: "seo_suite" },
      { key: "dashboard-seo-ai-visibility", label: "LLM Mentions", href: "/dashboard/seo/ai-visibility", icon: Sparkles, module: "seo_suite" },
      { key: "dashboard-seo-technical-audit", label: "Technical Audit", href: "/dashboard/seo/workspace/site-audit", icon: Settings, module: "seo_suite" },
      { key: "dashboard-seo-on-page", label: "On-Page Grader", href: "/dashboard/seo/on-page", icon: FileText, module: "seo_suite" },
      { key: "dashboard-seo-ai-writer", label: "AI Content Writer", href: "/dashboard/seo/writer", icon: PenTool, module: "seo_suite" },
      { key: "dashboard-seo-brief-generator", label: "Brief Generator", href: "/dashboard/seo/briefs", icon: FileText, module: "seo_suite" },
    ],
  },
  {
    key: "dashboard-orders",
    label: "All Orders",
    href: "/dashboard/orders",
    icon: CreditCard,
    module: "products_store",
  },
  {
    key: "dashboard-invoices",
    label: "Invoices",
    href: "/dashboard/invoices",
    icon: FileText,
    module: "billing_wallet",
  },
  {
    key: "dashboard-add-funds",
    label: "Add Funds",
    href: "/dashboard/add-funds",
    icon: PlusCircle,
    module: "billing_wallet",
  },
  {
    key: "dashboard-website",
    label: "Site Settings",
    href: "/dashboard/website",
    icon: Globe,
    module: "products_store",
  },
  {
    key: "dashboard-integrations",
    label: "Integrations",
    href: "/dashboard/integrations",
    icon: Settings,
    module: "public_api",
  },
  {
    key: "dashboard-support",
    label: "Support",
    href: "/dashboard/support",
    icon: Mail,
    module: "support_helpdesk",
  },
  {
    key: "dashboard-affiliate",
    label: "Affiliate & Reseller",
    href: "/dashboard/affiliate",
    icon: Users,
    module: "affiliates_resellers",
  },
];

function LayoutDashboard() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1" ry="1"/><rect x="14" y="3" width="7" height="7" rx="1" ry="1"/><rect x="14" y="14" width="7" height="7" rx="1" ry="1"/><rect x="3" y="14" width="7" height="7" rx="1" ry="1"/></svg>
  );
}
function ShoppingCart() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
  );
}
function TrendingUp() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/></svg>
  );
}
function BarChart3() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
  );
}
function CreditCard() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
  );
}
function Plus() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
  );
}
function LayoutGrid() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1" ry="1"/><rect x="14" y="3" width="7" height="7" rx="1" ry="1"/><rect x="3" y="14" width="7" height="7" rx="1" ry="1"/><rect x="14" y="14" width="7" height="7" rx="1" ry="1"/></svg>
  );
}
function Activity() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
  );
}
function Search() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
  );
}
function LinkIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-.707-.707l-3-3a5 5 0 0 0-.707-.707l-3-3a5 5 0 0 0-7.54 7.54l3 3a5 5 0 0 0 7.54 7.54"/><path d="M14 14a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 .707.707l3 3a5 5 0 0 0 7.54 7.54"/></svg>
  );
}
function Sparkles() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18.36 6.64a9 9 0 1 1-5.76-5.76m4.55 4.55L9.48 3.45M12.25 12.25l4.55-4.55M3.45 16.48l4.55 4.55"/></svg>
  );
}
function FileText() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>
  );
}
function PenTool() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/></svg>
  );
}
function Settings() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1.82.33 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.82-.33"/></svg>
  );
}
function PlusCircle() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
  );
}
function Globe() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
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

export interface DashboardSidebarProps {
  pathname: string;
  user: {
    id: string;
    email: string;
    name: string | null;
    role: string;
    status?: string;
    walletBalance: number;
    currencyCode: string;
  };
}

export function DashboardSidebar({ pathname, user }: DashboardSidebarProps) {
  const visibleItems: SidebarItem[] = [];
  for (const item of SIDEBAR_ITEMS) {
    if (item.module) {
      const enabled = hasPermission(user.role, item.module, "read");
      if (!enabled) continue;
    }
    const visibleSubItems: SidebarItem[] = item.items
      ? item.items
          .filter(
            (sub) =>
              !sub.module || hasPermission(user.role, sub.module, "read"),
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
                : "text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)]",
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
