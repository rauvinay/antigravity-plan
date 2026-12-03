"use client";

/**
 * WebServicers — Marketing Footer
 * Per 02-PUBLIC-FRONTEND-SPEC.md Section 1.3 & 01-EXACT-UI-UX-DESIGN-SYSTEM.md
 *
 * DB-driven via /api/navigation (footer links) + settings (company info).
 */

import * as React from "react";
import Link from "next/link";
import { Share2, Image, Briefcase, Code2, Mail, Phone, MapPin } from "lucide-react";

export function Footer() {
  const [navItems, setNavItems] = React.useState<Array<{
    id: string;
    label: string;
    href: string;
    parentId?: string | null;
    sortOrder: number;
    isActive: boolean;
  }>>([]);
  const [settings, setSettings] = React.useState<Record<string, string>>({});
  const [localization, setLocalization] = React.useState<{
    aiName?: string;
  } | null>(null);

  React.useEffect(() => {
    const loadNav = async () => {
      const [navRes, locRes] = await Promise.all([
        fetch("/api/navigation"),
        fetch("/api/localization/public"),
      ]);
      if (navRes.ok) {
        const navData = await navRes.json();
        setNavItems(navData.navigation || []);
        setSettings(navData.settings || {});
      }
      if (locRes.ok) {
        const locData = await locRes.json();
        setLocalization({ aiName: locData.aiName ?? "Loon" });
      }
    };
    loadNav();
  }, []);

  const rootItems = navItems.filter((i) => !i.parentId);
  const childItems = navItems.filter((i) => i.parentId);

  const siteName = settings["site.name"] || "WebServicers";
  const siteTagline = settings["site.tagline"] || "Antigravity REA & Master Rebuild";
  const companyEmail = settings["contact.email"] || "support@webservicers.example";
  const companyPhone = settings["contact.phone"] || "+1 (555) 010-0101";
  const companyAddress = settings["contact.address"] || "123 WebServicers Way, San Francisco, CA 94105";

  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[var(--ws-dark-surface)] text-[var(--ws-foreground)]">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">

          {/* Column 1: Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] flex items-center justify-center text-xs font-bold">W</div>
              <span className="font-bold text-xl tracking-tight">{siteName}</span>
            </div>
            <p className="text-sm text-[var(--ws-text-secondary)] leading-relaxed max-w-xs">
              {siteTagline}
            </p>
            <div className="mt-6 flex gap-3">
              <a href="https://facebook.com/webservicers" target="_blank" rel="noopener noreferrer" className="p-2 rounded bg-[var(--ws-text-secondary)]/10 text-[var(--ws-foreground)] hover:bg-[var(--ws-brand-mint)] hover:text-[var(--ws-dark-surface)] transition-colors" aria-label="Facebook">
                <Share2 size={16} />
              </a>
              <a href="https://x.com/webservicers" target="_blank" rel="noopener noreferrer" className="p-2 rounded bg-[var(--ws-text-secondary)]/10 text-[var(--ws-foreground)] hover:bg-[var(--ws-brand-mint)] hover:text-[var(--ws-dark-surface)] transition-colors" aria-label="X / Twitter">
                <Share2 size={16} />
              </a>
              <a href="https://instagram.com/webservicers" target="_blank" rel="noopener noreferrer" className="p-2 rounded bg-[var(--ws-text-secondary)]/10 text-[var(--ws-foreground)] hover:bg-[var(--ws-brand-mint)] hover:text-[var(--ws-dark-surface)] transition-colors" aria-label="Instagram">
                <Image size={16} />
              </a>
              <a href="https://linkedin.com/company/webservicers" target="_blank" rel="noopener noreferrer" className="p-2 rounded bg-[var(--ws-text-secondary)]/10 text-[var(--ws-foreground)] hover:bg-[var(--ws-brand-mint)] hover:text-[var(--ws-dark-surface)] transition-colors" aria-label="LinkedIn">
                <Briefcase size={16} />
              </a>
              <a href="https://github.com/webservicers" target="_blank" rel="noopener noreferrer" className="p-2 rounded bg-[var(--ws-text-secondary)]/10 text-[var(--ws-foreground)] hover:bg-[var(--ws-brand-mint)] hover:text-[var(--ws-dark-surface)] transition-colors" aria-label="GitHub">
                <Code2 size={16} />
              </a>
            </div>
          </div>

          {/* Column 2: Products & Services */}
          <div>
            <h3 className="font-bold text-sm uppercase tracking-wider text-[var(--ws-brand-lilac)] mb-4">Products</h3>
            <nav className="space-y-2">
              {rootItems.map((item) => {
                const children = childItems.filter((c) => c.parentId === item.id);
                if (children.length > 0) {
                  return (
                    <div key={item.id} className="mb-4">
                      <h4 className="font-mono-label text-xs text-[var(--ws-text-secondary)] mb-2">
                        {item.label}
                      </h4>
                      <ul className="space-y-1.5">
                        {children.map((child) => (
                          <li key={child.id}>
                            <Link href={child.href} className="text-xs text-[var(--ws-text-secondary)] hover:text-[var(--ws-brand-mint)] transition-colors">
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                }
                return null;
              })}
              <Link href="/pricing" className="text-xs text-[var(--ws-text-secondary)] hover:text-[var(--ws-brand-mint)] transition-colors">
                Pricing
              </Link>
            </nav>
          </div>

          {/* Column 3: Company */}
          <div>
            <h3 className="font-bold text-sm uppercase tracking-wider text-[var(--ws-brand-lilac)] mb-4">Company</h3>
            <nav className="space-y-2">
              <Link href="/about" className="text-xs text-[var(--ws-text-secondary)] hover:text-[var(--ws-brand-mint)] transition-colors">
                About Us
              </Link>
              <Link href="/careers" className="text-xs text-[var(--ws-text-secondary)] hover:text-[var(--ws-brand-mint)] transition-colors">
                Careers
              </Link>
              <Link href="/press" className="text-xs text-[var(--ws-text-secondary)] hover:text-[var(--ws-brand-mint)] transition-colors">
                Press
              </Link>
              <Link href="/contact" className="text-xs text-[var(--ws-text-secondary)] hover:text-[var(--ws-brand-mint)] transition-colors">
                Contact
              </Link>
            </nav>
          </div>

          {/* Column 4: Legal */}
          <div>
            <h3 className="font-bold text-sm uppercase tracking-wider text-[var(--ws-brand-lilac)] mb-4">Legal</h3>
            <nav className="space-y-2">
              <Link href="/legal" className="text-xs text-[var(--ws-text-secondary)] hover:text-[var(--ws-brand-mint)] transition-colors">
                Legal
              </Link>
              <Link href="/privacy" className="text-xs text-[var(--ws-text-secondary)] hover:text-[var(--ws-brand-mint)] transition-colors">
                Privacy
              </Link>
              <Link href="/terms" className="text-xs text-[var(--ws-text-secondary)] hover:text-[var(--ws-brand-mint)] transition-colors">
                Terms of Service
              </Link>
              <Link href="/cookies" className="text-xs text-[var(--ws-text-secondary)] hover:text-[var(--ws-brand-mint)] transition-colors">
                Cookie Policy
              </Link>
            </nav>
          </div>
        </div>

        <div className="border-t border-[var(--ws-border-container)]/30 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-[var(--ws-text-secondary)]">
            <p>
              &copy; {currentYear} {siteName}. All rights reserved.
            </p>
            <div className="flex gap-6">
              <Link href="/privacy" className="hover:text-[var(--ws-brand-mint)] transition-colors">Privacy</Link>
              <Link href="/terms" className="hover:text-[var(--ws-brand-mint)] transition-colors">Terms</Link>
              <Link href="/legal" className="hover:text-[var(--ws-brand-mint)] transition-colors">Legal</Link>
              <a href={"mailto:" + companyEmail} className="flex items-center gap-1 hover:text-[var(--ws-brand-mint)] transition-colors">
                <Mail size={14} /> {companyEmail}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Contact strip below footer */}
      <div className="bg-[var(--secondary)] border-t border-[var(--ws-border-container)]/20 px-6 py-4">
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-[var(--ws-text-secondary)]">
          <div className="flex items-center gap-2">
            <MapPin size={14} />
            <span>{companyAddress}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone size={14} />
            <a href={"tel:" + companyPhone} className="hover:text-[var(--ws-brand-mint)] transition-colors">{companyPhone}</a>
          </div>
          <div className="flex items-center gap-2">
            <Mail size={14} />
            <a href={"mailto:" + companyEmail} className="hover:text-[var(--ws-brand-mint)] transition-colors">{companyEmail}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
