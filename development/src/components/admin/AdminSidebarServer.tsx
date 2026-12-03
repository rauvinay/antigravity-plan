/**
 * WebServicers — Admin Sidebar (Server Component)
 * Per 04-ADMIN-PANEL-SPEC.md Section 1 & 06 Bug Report 2.3
 *
 * - Docked 244px desktop rail (>= 1024px), drawer on mobile
 * - Zero duplicate React key collisions
 * - Module-gated: hides nav links for disabled AppModules
 * - Accepts pathname from client wrapper for active state
 * - 10-domain structure, zero duplicate keys
 */

import * as React from "react";
import Link from "next/link";
import {
  Activity,
  BarChart2,
  BarChart3,
  Bell,
  Bot,
  Building,
  Clock,
  Copy,
  CreditCard,
  FileText,
  Flag,
  Globe,
  Image,
  Key,
  LayoutDashboard,
  List,
  Mail,
  Megaphone,
  Newspaper,
  Package,
  Percent,
  Plug,
  Puzzle,
  Rocket,
  Send,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Store,
  Ticket,
  TrendingUp,
  Users,
  User,
  UserCheck,
  Zap,
  Settings,
  ShoppingCart,
  Badge,
  Briefcase,
  Cpu,
  CheckSquare,
  BookOpen,
  GitBranch,
} from "lucide-react";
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
  // ============================================================================
  // DOMAIN 1: OPERATIONS
  // ============================================================================
  {
    key: "admin-overview",
    label: "Overview",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    key: "admin-analytics",
    label: "Analytics",
    href: "/admin/analytics",
    icon: BarChart2,
    module: "analytics",
  },
  {
    key: "admin-reports",
    label: "Reports",
    href: "/admin/reports",
    icon: FileText,
    module: "reports",
  },
  {
    key: "admin-incidents",
    label: "Incidents",
    href: "/admin/incidents",
    icon: ShieldAlert,
    module: "support_helpdesk",
  },

  // ============================================================================
  // DOMAIN 2: CUSTOMERS
  // ============================================================================
  {
    key: "admin-customers",
    label: "Customers",
    href: "/admin/customers",
    icon: Users,
    module: "crm",
    items: [
      { key: "admin-customers-leads", label: "Leads", href: "/admin/customers/leads", icon: Mail, module: "crm" },
      { key: "admin-customers-registered", label: "Registered", href: "/admin/customers/registered", icon: UserCheck, module: "crm" },
      { key: "admin-customers-partners", label: "Partners", href: "/admin/customers/partners", icon: Badge, module: "crm" },
      { key: "admin-customers-kyc", label: "KYC", href: "/admin/customers/kyc", icon: Badge, module: "crm" },
      { key: "admin-customers-gdpr", label: "GDPR", href: "/admin/customers/gdpr", icon: ShieldCheck, module: "crm" },
    ],
  },
  {
    key: "admin-affiliates",
    label: "Affiliates",
    href: "/admin/affiliates",
    icon: TrendingUp,
    module: "affiliates_resellers",
  },

  // ============================================================================
  // DOMAIN 3: STAFF
  // ============================================================================
  {
    key: "admin-staff",
    label: "Staff",
    href: "/admin/staff",
    icon: User,
    module: "hr",
    items: [
      { key: "admin-staff-departments", label: "Departments", href: "/admin/departments", icon: Building, module: "hr" },
      { key: "admin-staff-roles", label: "Roles", href: "/admin/staff/roles", icon: Key, module: "hr" },
      { key: "admin-staff-hiring", label: "Hiring", href: "/admin/staff/hiring", icon: Briefcase, module: "hr" },
    ],
  },

  // ============================================================================
  // DOMAIN 4: PRODUCTS & ORDERS
  // ============================================================================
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
      { key: "admin-categories", label: "Categories", href: "/admin/products/categories", icon: Globe, module: "products_store" },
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
    key: "admin-services",
    label: "Services",
    href: "/admin/services",
    icon: Cpu,
    module: "products_store",
  },
  {
    key: "admin-fulfillment",
    label: "Fulfillment",
    href: "/admin/fulfillment",
    icon: Package,
    module: "products_store",
  },
  {
    key: "admin-tasks",
    label: "Tasks",
    href: "/admin/tasks",
    icon: CheckSquare,
    module: "tasks",
  },
  {
    key: "admin-checkout",
    label: "Checkout",
    href: "/admin/checkout",
    icon: CreditCard,
    module: "billing_wallet",
  },

  // ============================================================================
  // DOMAIN 5: BILLING
  // ============================================================================
  {
    key: "admin-billing",
    label: "Billing",
    href: "/admin/billing",
    icon: CreditCard,
    module: "billing_wallet",
    items: [
      { key: "admin-billing-approvals", label: "Approvals", href: "/admin/billing/approvals", icon: ShieldCheck, module: "billing_wallet" },
      { key: "admin-coupons", label: "Coupons", href: "/admin/coupons", icon: Ticket, module: "billing_wallet" },
      { key: "admin-discounts", label: "Discounts", href: "/admin/discounts", icon: Percent, module: "billing_wallet" },
      { key: "admin-payments", label: "Payments", href: "/admin/payments", icon: CreditCard, module: "billing_wallet" },
    ],
  },

  // ============================================================================
  // DOMAIN 6: INTEGRATIONS
  // ============================================================================
  {
    key: "admin-integrations",
    label: "Integrations",
    href: "/admin/integrations",
    icon: Plug,
    module: "public_api",
    items: [
      { key: "admin-integrations-hub", label: "A. Integrations Hub", href: "/admin/integrations", icon: Plug, module: "public_api" },
      { key: "admin-modules", label: "B. App & Modules", href: "/admin/integrations/modules", icon: Rocket, module: "public_api" },
    ],
  },

  // ============================================================================
  // DOMAIN 7: SEO SUITE
  // ============================================================================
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

  // ============================================================================
  // DOMAIN 8: SUPPORT
  // ============================================================================
  {
    key: "admin-support",
    label: "Support",
    href: "/admin/inbox",
    icon: Mail,
    module: "support_helpdesk",
    items: [
      { key: "admin-inbox", label: "Inbox", href: "/admin/inbox", icon: Mail, module: "support_helpdesk" },
      { key: "admin-support-tickets", label: "Tickets", href: "/admin/support/tickets", icon: Ticket, module: "support_helpdesk" },
      { key: "admin-support-canned", label: "Canned Responses", href: "/admin/support/canned", icon: Copy, module: "support_helpdesk" },
      { key: "admin-support-fields", label: "Fields", href: "/admin/support/fields", icon: Badge, module: "support_helpdesk" },
      { key: "admin-support-statuses", label: "Statuses", href: "/admin/support/statuses", icon: Flag, module: "support_helpdesk" },
      { key: "admin-kb", label: "Knowledge Base", href: "/admin/support/kb", icon: BookOpen, module: "knowledge_base" },
      { key: "admin-announcements", label: "Announcements", href: "/admin/announcements", icon: Megaphone, module: "support_helpdesk" },
      { key: "admin-mass-mail", label: "Mass Mail", href: "/admin/mass-mail", icon: Send, module: "support_helpdesk" },
      { key: "admin-bulk-notifications", label: "Bulk Notifications", href: "/admin/support/bulk-notifications", icon: Bell, module: "support_helpdesk" },
    ],
  },

  // ============================================================================
  // DOMAIN 9: STORE
  // ============================================================================
  {
    key: "admin-store",
    label: "Store",
    href: "/admin/store",
    icon: Store,
    module: "cms",
    items: [
      { key: "admin-store-pages", label: "Store Pages", href: "/admin/store/pages", icon: FileText, module: "cms" },
      { key: "admin-blog", label: "Blog", href: "/admin/blog", icon: Newspaper, module: "cms" },
      { key: "admin-navigation", label: "Navigation", href: "/admin/navigation", icon: GitBranch, module: "cms" },
      { key: "admin-media", label: "Media", href: "/admin/media", icon: Image, module: "cms" },
    ],
  },

  // ============================================================================
  // DOMAIN 10: SYSTEM
  // ============================================================================
  {
    key: "admin-ai-copilot",
    label: "AI Copilot",
    href: "/admin/ai/copilot",
    icon: Bot,
    module: "ai_copilot",
  },
  {
    key: "admin-automations",
    label: "Automations",
    href: "/admin/automations",
    icon: Zap,
    module: "workflows",
  },
  {
    key: "admin-cron",
    label: "Cron",
    href: "/admin/cron",
    icon: Clock,
    module: "scheduler",
  },
  {
    key: "admin-queues",
    label: "Queues",
    href: "/admin/queues",
    icon: List,
    module: "queue",
  },
  {
    key: "admin-audit-logs",
    label: "Audit Logs",
    href: "/admin/audit-logs",
    icon: FileText,
    module: "audit",
  },
  {
    key: "admin-logs",
    label: "Logs",
    href: "/admin/logs",
    icon: FileText,
  },
  {
    key: "admin-health",
    label: "Health",
    href: "/admin/health",
    icon: Activity,
    module: "monitoring",
  },
  {
    key: "admin-settings",
    label: "Settings",
    href: "/admin/settings",
    icon: Settings,
    items: [
      { key: "admin-settings-localization", label: "Localization", href: "/admin/settings/localization", icon: Globe, module: "public_api" },
      { key: "admin-settings-auth", label: "Authentication", href: "/admin/settings/auth", icon: Settings, module: "public_api" },
      { key: "admin-settings-invoicing", label: "Invoicing", href: "/admin/settings/invoicing", icon: CreditCard, module: "billing_wallet" },
      { key: "admin-settings-notifications", label: "Notifications", href: "/admin/settings/notifications", icon: Mail, module: "support_helpdesk" },
      { key: "admin-settings-security", label: "Security", href: "/admin/settings/security", icon: Shield, module: "public_api" },
    ],
  },
];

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
