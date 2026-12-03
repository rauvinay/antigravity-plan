# 07 — Phased Build Roadmap & Milestones

> **Purpose**: Breaks the WebServicers full-stack rebuild into **8 sequential, self-contained phases**. Each phase produces a verifiable working milestone so an AI agent or engineering team can build, test, and lock in progress incrementally without context overload.

---

## Overview of Phases

| Phase | Milestone Name | Primary Specs Referenced | Depends On |
| :--- | :--- | :--- | :--- |
| **Phase 1** | Workspace, Design System & Database Foundation | `00`, `01`, `05` | — |
| **Phase 2** | Auth, Security, RBAC, Central Integration Hub & App Modules | `04`, `05`, `06` | Phase 1 |
| **Phase 3** | Database-Driven Public Frontend, Cart & Direct Checkout | `01`, `02` | Phase 2 |
| **Phase 4** | User Dashboard Core, Orders, Billing, Payments & Support | `03`, `05` | Phase 3 |
| **Phase 5** | SMM Panel (PerfectPanel API v2) & Background Queue Workers | `03`, `04`, `05` | Phase 4 |
| **Phase 6** | OpenSEO Suite (16 Workspace Pages, 10 Tools, Crawler & MCP) | `03`, `04`, `05` | Phase 2, 4 |
| **Phase 7** | Unified Admin Console, De-Duplicated Settings, Backups & OTA Updates | `04`, `05`, `06` | Phase 2–6 |
| **Phase 8** | Full-Stack QA, Security Audit Verification & Promotion to `production/` | `00`, `06` | Phase 7 |

---

## Phase 1 — Workspace, Design System & Database Foundation
- **Goal**: Establish the isolated `development/` and `production/` repository structure, implement the 100% exact UI/UX design system, and stand up the complete MySQL Prisma schema and seed data.
- **Scope**:
  - Create top-level `development/` (active codebase) and `production/` (clean release target) directories.
  - Initialize Next.js 15 (App Router, TypeScript strict), Tailwind CSS v4, and Prisma inside `development/`.
  - Implement `globals.css` and `layout.tsx` with exact Marketing (`#fcfbf7`, `#14232b`, `#5b62d4`, `#85ecce`) and Workspace Light/Dark (`#ededf5`, `#5966c8`, `#23d5a2`, `#7480f1`) tokens, `Plus Jakarta Sans` + `Spline Sans Mono`, and `.cpki-btn-danger`.
  - Build all `src/components/ui/*` primitives (`Badge`, `Button`, `Card`, `DataTable`, `Dropdown`, `Input`, `Modal`, `PageHeader`, `Tabs`) and `IntegrationIcon` SVG registry (distinct icon per integration).
  - Author `prisma/schema.prisma` (all 62 existing models + `AppModule`, `CartItem`, `PasswordResetToken`, `SubAccount`, `Affiliate*`, `Incident`, `SiteEditRequest`, `CancellationRequest`, `OrderConversation`, `SeoMcpToken`, `UserIntegration`), push schema to MySQL, and seed roles, permissions, currencies, gateways, default modules, navigation items, initial products, and users.
- **Milestone Acceptance Criteria**:
  - TypeScript compiles with zero errors; Prisma schema validates and pushes cleanly; `prisma/seed.ts` populates MySQL with zero errors.

---

## Phase 2 — Auth, Security, RBAC, Central Integration Hub & App Modules
- **Goal**: Harden authentication and authorization across the platform, and build the centralized Integration Hub and App & Modules toggle system before any feature pages are wired.
- **Scope**:
  - Implement `crypto.ts` (AES-256-GCM), `vault.ts`, `session.ts` (blocking both `SUSPENDED` and `BANNED` accounts), `rbac.ts` (`requireAuth` + `requirePermission` enforced on all protected routes), `oauth.ts` (verified email required), `totp.ts`, and `module-guard.ts`.
  - Implement `/api/auth/*` (`login`, `register`, `logout`, `me`, `2fa`, `forgot-password`, `reset-password`, `oauth/[provider]`, `oauth/[provider]/callback`) with server-side captcha verification when enabled.
  - Build `AdminShell`, `AdminSidebar` (docked 244px desktop rail, zero duplicate React keys, module-gated), and `AdminTopbar`.
  - Build **Admin → Integrations**:
    - `A. Integrations` (`/admin/integrations` & `[id]`) + `/api/admin/integrations` & `/api/admin/integrations/test` (encrypted credential vault, distinct brand icons, multi-field state, live Test Connection).
    - `B. App & Modules` (`/admin/integrations/modules`) + `/api/admin/modules` & `/api/modules/public` (toggles for `products_store`, `smm_panel`, `seo_suite`, `support_helpdesk`, `billing_wallet`, `affiliates_resellers`, `ai_copilot`, `blog_cms`, `knowledge_base`, `public_api`).
- **Milestone Acceptance Criteria**:
  - Unauthenticated requests to `/api/admin/*` return `401`; OAuth, 2FA, and password reset work end-to-end; credentials save encrypted in `db.integration`; toggling modules persists in MySQL and gates navigation/APIs.

---

## Phase 3 — Database-Driven Public Frontend, Cart & Direct Checkout
- **Goal**: Replace all static marketing data with live MySQL-backed content and link the Public Storefront directly to the User Dashboard and Checkout.
- **Scope**:
  - Build DB-driven `Navbar` (`NavigationItem` + `Setting`, session-aware: shows `Dashboard` / `Admin Console` + Cart badge when logged in) and `Footer`.
  - Build Homepage (`/`), `/services`, unified dynamic `/services/[slug]` (auto-created/updated from Admin `Product`, `ProductPackage`, `ProductAddon`, `ProductRequirement`, with redirects from legacy top-level service URLs), and `/pricing` (DB `Currency` rates).
  - Build `/cart` (`/api/cart`, `/api/coupons/validate`) and `/checkout` (auto-skips account step for logged-in users, inline login/register for guests, dynamic `ProductRequirement` intake, enabled `PaymentGateway` selector).
  - Build `/login`, `/register`, `/forgot-password`, `/reset-password` (honoring `?redirect=`), `/tools`, `/blog` & `/blog/[slug]` (`BlogPost`), `/kb` (`KnowledgeBase` with live search), `/help`, `/talk-to-an-expert`, `/contact` (reading query params), legal pages (`#gdpr` anchor + persisted `/cookie-settings`), and `/install`.
- **Milestone Acceptance Criteria**:
  - Zero static service/blog/nav arrays remain; creating or editing a product in DB immediately reflects on `/services` and `/services/[slug]`; logged-in users clicking `Get Started` land directly on `/checkout`.

---

## Phase 4 — User Dashboard Core, Orders, Billing, Payments & Support
- **Goal**: Eliminate `portal-store.ts` (`localStorage` mock state) completely and connect every core User Dashboard workflow to MySQL and real payment gateways.
- **Scope**:
  - Build `DashboardShell`, `DashboardSidebar` (canonical links, module-gated, live SEO project switcher), and `DashboardTopbar` (real user data, notifications, working `Sign out`, `?tab=` deep links).
  - Wire `/dashboard`, `/dashboard/plans`, `/dashboard/orders` & `[id]` (real requirements, conversations, user cancel request), `/dashboard/invoices` & `/dashboard/billing/[id]`, `/dashboard/add-funds` (no pre-payment wallet credit), `/dashboard/website`, `/dashboard/integrations`, `/dashboard/support` (`/api/crm/tickets`), `/dashboard/affiliate`, `/dashboard/sub-accounts` (authenticated), and 8-tab `/dashboard/profile` (real 2FA, password change, GDPR export/delete, fixed Copy & Close API key button).
  - Wire `/api/payments/checkout` and `/api/payments/webhook/[gateway]` directly to `src/server/payments/registry.ts` with atomic `$transaction` wallet debits and mandatory cryptographic webhook signature verification.
- **Milestone Acceptance Criteria**:
  - Zero `localStorage` business state; orders, invoices, wallet ledger, support tickets, and profile updates persist across sessions in MySQL; webhook requests without valid signatures are rejected (`401`).

---

## Phase 5 — SMM Panel (PerfectPanel API v2) & Background Queue Workers
- **Goal**: Deliver a live, automated SMM Panel for both Users and Admins backed by PerfectPanel API v2 and reliable background workers.
- **Scope**:
  - Implement `src/server/smm/perfectpanel.ts` (`services`, `add`, `status`, `balance`, `refill`, `cancel` with timeouts, pulling encrypted provider credentials from the Central Integration Hub).
  - Build User SMM pages (`/dashboard/smm/services`, `/dashboard/smm/new-order` with atomic `$transaction` wallet debit, `/dashboard/smm/orders` with live status sync).
  - Build Admin SMM pages (`/admin/smm/orders`, `/admin/smm/services`, `/admin/smm/categories`, `/admin/smm/providers` with non-secret settings + Hub link, `/admin/smm/import` with live catalog fetch & margin preview).
  - Implement `src/server/queue/worker.ts` (with stale-lock reaper) and `src/server/cron/tick.ts` handlers (`smm_dispatch`, `smm.sync` with automatic wallet refund on `CANCELLED`/`REFUNDED`/`PARTIAL`, `mail.send`, `sms.send`, `gdpr_delete`).
- **Milestone Acceptance Criteria**:
  - Admin can import services from a PerfectPanel provider; user SMM orders debit wallet atomically, dispatch upstream, sync status, and auto-refund on cancellation/partial completion.

---

## Phase 6 — OpenSEO Suite (16 Workspace Pages, 10 Tools, Crawler & MCP)
- **Goal**: Replace all SEO `DEMO_*` fallbacks and `hashString` mocks with a live, OpenSEO-inspired SEO Suite, real site crawler, and authenticated MCP server.
- **Scope**:
  - Implement all `/api/seo/*` endpoints (`overview`, `domain`, `research`, `saved-keywords`, `ranks`, `ranks/check`, `audit`, `backlinks`, `local-seo`, `gsc`, `prompt-research`, `prompt-explorer`, `prompt-tracking`, `reports`, `context`, `agent-setup`, `projects/[id]`, `ai-generate`).
  - Wire `querySeoWaterfall()` (`src/server/seo/providers.ts`) using Central Hub `seo` & `ai` credentials, SHA-256 `SeoResultCache`, and atomic `SeoProviderBudget` enforcement.
  - Implement real HTTP `seo_audit` crawler populating `SeoAuditPage` and `SeoAuditIssue`, plus `seo.prompt_run` AI visibility worker.
  - Secure `/api/seo/mcp/[projectId]` with strict SHA-256 `SeoMcpToken` Bearer validation and fix the MCP URL in `agent-setup`.
  - Wire all 16 `/dashboard/seo/workspace/*` pages, all 10 `/dashboard/seo/*` direct tools, and Admin `/admin/seo/*` pages.
- **Milestone Acceptance Criteria**:
  - Zero `404`s across all SEO workspace pages; site audit crawls real pages; `/api/seo/mcp/[projectId]` rejects unauthenticated or invalid Bearer tokens with `401`.

---

## Phase 7 — Unified Admin Console, De-Duplicated Settings, Backups & OTA Updates
- **Goal**: Complete every remaining Admin screen with 100% Prisma persistence, remove all duplicate credential forms outside the Central Integration Hub, and fix Backup/Update security flaws.
- **Scope**:
  - Wire Admin Operations (`/admin`, `/admin/reports` with real CSV export, `/admin/incidents`, `/admin/ai/copilot` via `/api/copilotkit`).
  - Wire CRM & Staff (`/admin/customers`, `/admin/customers/registered` & `[id]` 12-tab Client 360, `/admin/affiliates`, `/admin/customers/kyc`, `/admin/customers/gdpr`, `/admin/staff`, `/admin/staff/roles`).
  - Wire Products & Billing (`/admin/products*` with `revalidatePath`, `/admin/orders*`, `/admin/services*`, `/admin/checkout` without duplicate keys, `/admin/billing/*`, `/admin/coupons`, `/admin/payments/*`).
  - Wire Support & CMS (`/admin/inbox`, `/admin/support/*`, `/admin/store*`, `/admin/blog`, `/admin/navigation`, `/admin/media`, `/admin/automation`, `/admin/logs`, `/admin/health`).
  - De-duplicate `/admin/settings/*` (non-secret operational settings only, strict section allowlist) and secure `/api/admin/backups/*` (MySQL dump in schedules, no plaintext `.env` in unencrypted zips, real restore) & `/api/admin/updates/*` (no path traversal or `execSync` injection).
- **Milestone Acceptance Criteria**:
  - Zero duplicate credential fields outside `/admin/integrations`; `__wsAdminStore` completely removed; all Admin CRUD operations persist in MySQL.

---

## Phase 8 — Full-Stack QA, Security Audit Verification & Promotion to `production/`
- **Goal**: Validate the entire rebuilt application end-to-end and promote a clean, verified build into `production/`.
- **Scope**:
  - Run `npx tsc --noEmit`, `npm run lint`, and `npm run build` inside `development/`.
  - Perform live browser verification on `http://localhost:3100` across Public Frontend, Cart/Checkout, User Dashboard, and Admin Console (verifying zero console errors, zero `404`/`500` responses, visual parity, and responsive layouts).
  - Verify every security item in `06-BUG-REPORT-AND-MISSING-FEATURES.md` (auth gating, webhook signatures, MCP Bearer validation, path traversal/RCE fixes, module toggles).
  - Run automated promotion script to output clean, verified build artifacts into `production/` (excluding dev-only files and local secrets) and verify `production/` boots cleanly.
- **Milestone Acceptance Criteria**:
  - All automated checks and live browser flows pass; `production/` is ready for GitHub push and live server deployment.
