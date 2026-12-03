# 07 — Phased Build Roadmap & Granular Milestones

> **Purpose**: Breaks the WebServicers full-stack rebuild into **8 sequential phases**, with each phase further subdivided into **small, focused milestones** (`1.1`, `1.2`, ...). Every milestone explicitly links to the exact reference documents and sections needed for its detailed implementation.

---

## Phase Overview

| Phase | Phase Name | Milestones | Primary Specs | Depends On |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 1** | Workspace, Design System & Database Foundation | `1.1` – `1.4` | `00`, `01`, `05` | — |
| **Phase 2** | Auth, Security, RBAC, Central Integration Hub & App Modules | `2.1` – `2.4` | `04`, `05`, `06` | Phase 1 |
| **Phase 3** | Database-Driven Public Frontend, Cart & Direct Checkout | `3.1` – `3.5` | `01`, `02` | Phase 2 |
| **Phase 4** | User Dashboard Core, Orders, Billing, Payments & Support | `4.1` – `4.5` | `03`, `05` | Phase 3 |
| **Phase 5** | SMM Panel (PerfectPanel API v2) & Background Queue Workers | `5.1` – `5.4` | `03`, `04`, `05` | Phase 4 |
| **Phase 6** | OpenSEO Suite (16 Workspace Pages, 10 Tools, Crawler & MCP) | `6.1` – `6.5` | `03`, `04`, `05` | Phase 2, 4 |
| **Phase 7** | Unified Admin Console, De-Duplicated Settings, Backups & OTA Updates | `7.1` – `7.5` | `04`, `05`, `06` | Phase 2–6 |
| **Phase 8** | Full-Stack QA, Security Audit Verification & Promotion to `production/` | `8.1` – `8.3` | `00`, `06` | Phase 7 |

---

## Phase 1 — Workspace, Design System & Database Foundation

### Milestone 1.1 — Repository & Project Initialization (`development/` & `production/`)
- **Reference Docs**:
  - [00-MASTER-INDEX-AND-EXECUTION-GUIDE.md](./00-MASTER-INDEX-AND-EXECUTION-GUIDE.md) → *Section 2 (Architectural Mandates #2)*, *Section 3 (Target Tech Stack & cPanel `process.env.PORT` Single-Listener Rules)*, *Section 4 (Environment Variables)*
- **Scope**: Create top-level `development/` (active codebase) and `production/` (clean release target) directories; initialize Next.js 15 (App Router, TypeScript strict) + Tailwind CSS v4 + Prisma + single-listener `server.js`/`app.js` binding to `process.env.PORT` inside `development/`; configure `.env` template.
- **Verify**: `development/` boots with `npm run dev` and `npx tsc --noEmit` passes.

### Milestone 1.2 — Exact CSS Tokens & Typography
- **Reference Docs**:
  - [01-EXACT-UI-UX-DESIGN-SYSTEM.md](./01-EXACT-UI-UX-DESIGN-SYSTEM.md) → *Section 1 (Typography)*, *Section 2 (Color Tokens)*, *Section 3 (Surfaces, Radii, Shadows & Animations)*
  - [08-COMPLETE-REFERENCE-SCHEMA-CSS-AND-SEED.md](./08-COMPLETE-REFERENCE-SCHEMA-CSS-AND-SEED.md) → *Section 1 (Exact `src/app/globals.css`)*
- **Scope**: Implement `src/app/globals.css` and `src/app/layout.tsx` with 100% exact Marketing (`#fcfbf7`, `#14232b`, `#5b62d4`, `#85ecce`, `.glass-pill`, `.surface-card`, `.bg-copilot-gradient`, `.bg-dark-enterprise`) and Workspace Light/Dark (`#ededf5`, `#5966c8`, `#23d5a2`, `#7480f1`) tokens, `Plus Jakarta Sans` + `Spline Sans Mono`, and `.cpki-btn-danger`.
- **Verify**: Light and dark theme CSS variables resolve cleanly with zero missing CSS classes.

### Milestone 1.3 — UI Primitives & Integration Brand Icons
- **Reference Docs**:
  - [01-EXACT-UI-UX-DESIGN-SYSTEM.md](./01-EXACT-UI-UX-DESIGN-SYSTEM.md) → *Section 5 (UI Primitives)*, *Section 6 (Iconography & Integration Icon System)*
  - [00-MASTER-INDEX-AND-EXECUTION-GUIDE.md](./00-MASTER-INDEX-AND-EXECUTION-GUIDE.md) → *Section 2 (Mandate #4)*
- **Scope**: Build all `src/components/ui/*` primitives (`Badge`, `Button`, `Card`, `DataTable`, `Dropdown`, `Input`, `Modal`, `PageHeader`, `Tabs`) and `src/components/icons/IntegrationIcon.tsx` with distinct brand SVG icons for every integration provider.
- **Verify**: All primitives and integration icons render cleanly in TypeScript strict mode.

### Milestone 1.4 — Full MySQL Prisma Schema & Database Seed
- **Reference Docs**:
  - [05-DATABASE-AND-API-ARCHITECTURE.md](./05-DATABASE-AND-API-ARCHITECTURE.md) → *Section 1 (Prisma Schema Additions & Updates)*, *Section 4 (Legacy Mock Data Replacement Map)*
  - [08-COMPLETE-REFERENCE-SCHEMA-CSS-AND-SEED.md](./08-COMPLETE-REFERENCE-SCHEMA-CSS-AND-SEED.md) → *Section 2 (Exact `prisma/schema.prisma`)*, *Section 3 (14-Service Catalog Seed)*, *Section 4 (Blog Posts Seed)*
  - [09-COPILOTKIT-AI-SPEC.md](./09-COPILOTKIT-AI-SPEC.md) → *Section 3 (`AiConversation`, `AiMessage`, `AiUsageLog` Schema)*
  - [00-MASTER-INDEX-AND-EXECUTION-GUIDE.md](./00-MASTER-INDEX-AND-EXECUTION-GUIDE.md) → *Section 2 (Mandate #1)*
- **Scope**: Author `prisma/schema.prisma` (all 62 existing models + `AppModule` [with beta/rollout/maintenance flags], `CartItem`, `PasswordResetToken`, `SubAccount`, `Affiliate*`, `Incident`, `SiteEditRequest`, `CancellationRequest`, `OrderConversation`, `SeoMcpToken`, `UserIntegration`, `AiConversation`, `AiMessage`, `AiUsageLog`, `ProductBundle*`, `SeoPlanEntitlement`, `SeoUserCreditBalance`, `SeoReportTemplate`, `SeoRequestLog`, `SeoProjectIntegration`, `WorkflowRule`, `WorkflowRun`, `InternalProject`, `InternalTask`, `TaskTimeLog`, `FinancialApprovalRequest`, `Language`, plus `exchangeRateToUsd` snapshots on `Order`/`Invoice` and `trialEndsAt` on `ClientService`), push schema to MySQL, and write `prisma/seed.ts`.
- **Verify**: `npx prisma validate`, `npx prisma db push`, and `npx prisma db seed` succeed with zero errors.

---

## Phase 2 — Auth, Security, RBAC, Central Integration Hub & App Modules

### Milestone 2.1 — Crypto, Vault, Session, RBAC & Module Guard Core
- **Reference Docs**:
  - [05-DATABASE-AND-API-ARCHITECTURE.md](./05-DATABASE-AND-API-ARCHITECTURE.md) → *Section 2 (Security, Auth & RBAC Architecture)*
  - [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) → *Section 1 (Security Vulnerabilities S1, S8, S9)*
- **Scope**: Implement `crypto.ts` (AES-256-GCM), `vault.ts`, `session.ts` (blocking both `SUSPENDED` and `BANNED` users), `rbac.ts` (`requireAuth` + granular `requirePermission`), `oauth.ts` (requiring verified email), `totp.ts`, and `module-guard.ts`. Update `src/middleware.ts` (never mark `/api/admin` as public).
- **Verify**: Unit/smoke checks confirm `SUSPENDED`/`BANNED` sessions are rejected and `requirePermission` enforces `RolePermission` rules.

### Milestone 2.2 — Authentication & Password Reset APIs
- **Reference Docs**:
  - [05-DATABASE-AND-API-ARCHITECTURE.md](./05-DATABASE-AND-API-ARCHITECTURE.md) → *Section 3.1 (Auth & User APIs)*
  - [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) → *Section 3 (Missing Production Feature #5)*
- **Scope**: Build `/api/auth/*` (`login`, `register`, `logout`, `me`, `2fa`, `forgot-password`, `reset-password`, `oauth/[provider]`, `oauth/[provider]/callback`) with server-side Turnstile/reCAPTCHA verification when enabled in Central Hub.
- **Verify**: Login, register, 2FA TOTP, OAuth callback, and password reset flows succeed against MySQL.

### Milestone 2.3 — Admin Shell, Sidebar & Topbar
- **Reference Docs**:
  - [01-EXACT-UI-UX-DESIGN-SYSTEM.md](./01-EXACT-UI-UX-DESIGN-SYSTEM.md) → *Section 4 (Workspace Shell Geometry)*
  - [04-ADMIN-PANEL-SPEC.md](./04-ADMIN-PANEL-SPEC.md) → *Section 1 (Admin Shell, Sidebar & Topbar)*
  - [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) → *Section 2.3 (Duplicate React Keys & Collapsed Sidebar)*
- **Scope**: Build `AdminShell`, `AdminSidebar` (docked 244px desktop rail, zero duplicate React keys, **Clean 10-Domain Sidebar Structure**, **1-to-1 Menu-to-Dedicated-Page Rule**: every menu item routes to its own dedicated page—no lazy redirects like `analytics`→`reports` or `mass-mail`→`notifications`, module-gated, **Zero Orphaned Pages**: includes dedicated **SMM Management** and **SEO Management** sections gated by `smm_panel` / `seo_suite`, plus `/admin/inbox`, `/admin/store`, `/admin/workspace-manager`), and `AdminTopbar` (live counts, Command Palette `⌘K`, dynamic `Ask {aiName}` drawer hook, real user profile).
- **Verify**: `/admin` layout renders with zero React key console errors and respects active session + module visibility.

### Milestone 2.4 — Central Integration Hub (`A. Integrations`) & App Toggles (`B. App & Modules`)
- **Reference Docs**:
  - [04-ADMIN-PANEL-SPEC.md](./04-ADMIN-PANEL-SPEC.md) → *Section 2 (Integrations & App Modules)*
  - [00-MASTER-INDEX-AND-EXECUTION-GUIDE.md](./00-MASTER-INDEX-AND-EXECUTION-GUIDE.md) → *Section 2 (Mandates #3, #4, #6)*
  - [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) → *Section 2.3 (Broken Integrations & Search Icon Overlap)*
- **Scope**:
  - `A. Integrations` (`/admin/integrations`, `/admin/integrations/category/[category]`, & `[id]`) + `/api/admin/integrations` & `/api/admin/integrations/test`: dedicated category pages (`payment`, `auth`, `ai`, `mail`, `seo`, `sms`, `storage`, `captcha`, `analytics`, `updater`, `translation` [Google Cloud Translation, DeepL, Azure Translator] — **SMM Providers exempted**), each with **`Active`** (enabled only) and **`All Modules`** (all available) tabs, encrypted credential vault, distinct brand icons, multi-field state, and live Test Connection.
  - `B. App & Modules` (`/admin/integrations/modules`) + `/api/admin/modules` & `/api/modules/public` (toggles for `products_store`, `smm_panel`, `seo_suite`, `support_helpdesk`, `billing_wallet`, `affiliates_resellers`, `ai_copilot`, `blog_cms`, `knowledge_base`, `public_api`).
- **Verify**: Unauthenticated `/api/admin/*` returns `401`; credentials save encrypted in `db.integration`; toggling a module persists in MySQL and hides/shows its navigation & APIs.

---

## Phase 3 — Database-Driven Public Frontend, Cart & Direct Checkout

### Milestone 3.1 — Dynamic Navbar, Footer & Session-Aware Header
- **Reference Docs**:
  - [02-PUBLIC-FRONTEND-SPEC.md](./02-PUBLIC-FRONTEND-SPEC.md) → *Section 1 (Global Marketing Chrome)*
  - [00-MASTER-INDEX-AND-EXECUTION-GUIDE.md](./00-MASTER-INDEX-AND-EXECUTION-GUIDE.md) → *Section 2 (Mandate #5)*
- **Scope**: Build DB-driven `Navbar` (`NavigationItem` + `Setting`, session-aware: shows `Dashboard` / `Admin Console` + Cart badge when logged in) and `Footer`, plus `/api/navigation`.
- **Verify**: Updating navigation items or brand settings in DB immediately updates the public header/footer; logged-in users see `Dashboard` instead of `Sign in`.

### Milestone 3.2 — Homepage, Services Catalog & Dynamic `/services/[slug]`
- **Reference Docs**:
  - [02-PUBLIC-FRONTEND-SPEC.md](./02-PUBLIC-FRONTEND-SPEC.md) → *Section 2.1 – 2.4 (Homepage, Services, Dynamic Service Detail, Pricing)*
  - [01-EXACT-UI-UX-DESIGN-SYSTEM.md](./01-EXACT-UI-UX-DESIGN-SYSTEM.md) → *Section 2.1 & 3 (Marketing Tokens & Surfaces)*
  - [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) → *Section 2.1 (Conflicting Catalogs & Copy Mismatch)*
- **Scope**: Build Homepage (`/`), `/services`, unified dynamic `/services/[slug]` (auto-created/updated from Admin `Product`, `ProductPackage`, `ProductAddon`, `ProductRequirement`, plus redirects from legacy top-level service URLs), and `/pricing` (DB `Currency` converter).
- **Verify**: Creating or editing a product in MySQL immediately reflects on `/services` and `/services/[slug]` with zero static fallback arrays.

### Milestone 3.3 — Cart (`/cart`) & Direct Checkout (`/checkout`)
- **Reference Docs**:
  - [02-PUBLIC-FRONTEND-SPEC.md](./02-PUBLIC-FRONTEND-SPEC.md) → *Section 2.5 (Cart & Direct Checkout)*
  - [05-DATABASE-AND-API-ARCHITECTURE.md](./05-DATABASE-AND-API-ARCHITECTURE.md) → *Section 3.2 (Storefront, Cart, Orders & Payments)*
  - [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) → *Section 2.1 (Broken /checkout 404)*
- **Scope**: Build `/cart` (`/api/cart`, `/api/coupons/validate`) and `/checkout` (auto-skips account step for logged-in users, inline login/register for guests, dynamic `ProductRequirement` intake form, enabled `PaymentGateway` selector).
- **Verify**: Logged-in users clicking `Get Started` on any service/pricing tier go directly to `/checkout` (never `/login` or 404).

### Milestone 3.4 — Public Auth & Lead Capture Pages
- **Reference Docs**:
  - [02-PUBLIC-FRONTEND-SPEC.md](./02-PUBLIC-FRONTEND-SPEC.md) → *Section 3.1 (Auth Pages)*, *Section 3.5 (Lead Capture)*
  - [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) → *Section 2.1 (Dropped Query Params & Dead Auth Controls)*
- **Scope**: Build `/login`, `/register`, `/forgot-password`, `/reset-password` (honoring `?redirect=`, real OAuth buttons, real captcha), `/talk-to-an-expert`, and `/contact` (reading `?service=`, `?tier=`, `?ref=`, `?topic=`, `?role=` query params).
- **Verify**: OAuth buttons hit `/api/auth/oauth/*`, `?redirect=/checkout` returns users to checkout, and lead forms persist to `db.lead`.

### Milestone 3.5 — Blog, Knowledge Base, Tools, Legal & Installer
- **Reference Docs**:
  - [02-PUBLIC-FRONTEND-SPEC.md](./02-PUBLIC-FRONTEND-SPEC.md) → *Section 3.2 – 3.7 (Tools, Blog, KB, Company, Legal, Installer)*
  - [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) → *Section 2.1 (KB Search, GDPR Anchor, Cookie Persistence)*
- **Scope**: Build `/tools`, `/blog` & `/blog/[slug]` (`BlogPost`), `/kb` (`KnowledgeBase` with live search), `/help`, `/about`, `/careers`, `/press`, `/sitemap`, legal pages (`/legal`, `/privacy` with `#gdpr` anchor, `/terms`, `/cookies`, persisted `/cookie-settings`), and `/install`.
- **Verify**: All blog/KB/legal links resolve with zero 404s and `/cookie-settings` persists preferences.

---

## Phase 4 — User Dashboard Core, Orders, Billing, Payments & Support

### Milestone 4.1 — Dashboard Shell, Sidebar, Topbar & Overview
- **Reference Docs**:
  - [01-EXACT-UI-UX-DESIGN-SYSTEM.md](./01-EXACT-UI-UX-DESIGN-SYSTEM.md) → *Section 4 (Workspace Shell Geometry)*
  - [03-USER-DASHBOARD-SPEC.md](./03-USER-DASHBOARD-SPEC.md) → *Section 1 (Shell, Sidebar & Topbar)*, *Section 2 (#1 Overview)*
  - [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) → *Section 2.2 (Hardcoded Topbar & Broken Sign Out)*
- **Scope**: Build `DashboardShell`, `DashboardSidebar` (canonical links, module-gated, live SEO project switcher), `DashboardTopbar` (real user info, notifications, working `Sign out`, `?tab=` deep links), and `/dashboard` overview (`/api/user/overview`). Remove `portal-store.ts`.
- **Verify**: Zero `localStorage` business state; `/dashboard` loads real user KPIs, recent orders, and notifications from MySQL.

### Milestone 4.2 — Plans, Orders & Order Detail Workflows
- **Reference Docs**:
  - [03-USER-DASHBOARD-SPEC.md](./03-USER-DASHBOARD-SPEC.md) → *Section 2 (#2 Plans, #3 Orders & Order Detail)*
  - [05-DATABASE-AND-API-ARCHITECTURE.md](./05-DATABASE-AND-API-ARCHITECTURE.md) → *Section 3.2 (Orders APIs)*
  - [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) → *Section 1 (S6, S7)*, *Section 2.2 (Order Detail ID Mismatch)*
- **Scope**: Build `/dashboard/plans`, `/dashboard/orders`, and `/dashboard/orders/[id]` (real 404 state for unknown/unowned orders, `ProductRequirement` intake, `OrderConversation` messages, and authenticated `POST /api/orders/[id]/cancel-request`).
- **Verify**: Placing an order, submitting requirements, sending order messages, and requesting cancellation all persist to MySQL with strict ownership checks.

### Milestone 4.3 — Invoices, Wallet & Live Payment Gateways
- **Reference Docs**:
  - [03-USER-DASHBOARD-SPEC.md](./03-USER-DASHBOARD-SPEC.md) → *Section 2 (#4 Invoices, #5 Add Funds)*
  - [05-DATABASE-AND-API-ARCHITECTURE.md](./05-DATABASE-AND-API-ARCHITECTURE.md) → *Section 3.2 (Payments Checkout & Webhooks)*
  - [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) → *Section 1 (S4, S10, S12)*
- **Scope**: Build `/dashboard/invoices`, `/dashboard/billing/[id]`, and `/dashboard/add-funds` (no pre-payment wallet credit). Wire `/api/payments/checkout` and `/api/payments/webhook/[gateway]` directly to `src/server/payments/registry.ts` with atomic `$transaction` wallet debits and mandatory cryptographic webhook signature verification.
- **Verify**: Wallet payments debit atomically; webhook requests without valid signatures return `401`; paid invoices activate `Order` and `ClientService`.

### Milestone 4.4 — Website, User Integrations, Support & Affiliates
- **Reference Docs**:
  - [03-USER-DASHBOARD-SPEC.md](./03-USER-DASHBOARD-SPEC.md) → *Section 2 (#7 Website, #8 Integrations, #9 Support, #10 Affiliate)*
  - [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) → *Section 1 (S6 Affiliates)*
- **Scope**: Build `/dashboard/website` (`SiteEditRequest`), `/dashboard/integrations` (`UserIntegration`), `/dashboard/support` (`/api/crm/tickets`), and `/dashboard/affiliate` (user-scoped `/api/affiliates/me`, optional payout details for Wallet Balance, persisted white-label settings).
- **Verify**: All 4 modules read/write MySQL cleanly with zero hardcoded `acme-commerce.com` or `Alex Morgan` data.

### Milestone 4.5 — Sub-Accounts & 8-Tab Profile Security
- **Reference Docs**:
  - [03-USER-DASHBOARD-SPEC.md](./03-USER-DASHBOARD-SPEC.md) → *Section 2 (#11 Sub-Accounts, #12 Profile)*
  - [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) → *Section 1 (S6 Sub-Accounts)*, *Section 2.2 (Profile Bugs)*
- **Scope**: Build authenticated `/dashboard/sub-accounts` (`SubAccount` CRUD + login/RBAC enforcement) and 8-tab `/dashboard/profile` (respecting `?tab=`, real profile/billing/emailPrefs save, real password change, real 2FA TOTP without fake error masking, working `Copy & Close` API key modal, real GDPR export/delete).
- **Verify**: Unauthenticated `/api/user/sub-accounts` returns `401`; all 8 profile tabs persist to MySQL.

---

## Phase 5 — SMM Panel (PerfectPanel API v2) & Background Queue Workers

### Milestone 5.1 — PerfectPanel API v2 Client
- **Reference Docs**:
  - [05-DATABASE-AND-API-ARCHITECTURE.md](./05-DATABASE-AND-API-ARCHITECTURE.md) → *Section 3.3 (SMM Panel — PerfectPanel API v2)*
  - [00-MASTER-INDEX-AND-EXECUTION-GUIDE.md](./00-MASTER-INDEX-AND-EXECUTION-GUIDE.md) → *Section 3 (SMM Engine)*
- **Scope**: Implement `src/server/smm/perfectpanel.ts` (`POST` form-urlencoded `services`, `add`, `status`, `balance`, `refill`, `cancel` with 10s `AbortController` timeouts, pulling encrypted provider credentials from the Central Integration Hub).
- **Verify**: Live/mocked PerfectPanel endpoint calls parse responses and handle timeouts/errors cleanly.

### Milestone 5.2 — User SMM Pages (`services`, `new-order`, `orders`)
- **Reference Docs**:
  - [03-USER-DASHBOARD-SPEC.md](./03-USER-DASHBOARD-SPEC.md) → *Section 2 (#6 SMM Services, New Order, Orders)*
  - [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) → *Section 1 (S10 Double-Spend)*
- **Scope**: Build `/dashboard/smm/services`, `/dashboard/smm/new-order` (integer quantity validation + atomic `$transaction` wallet debit), and `/dashboard/smm/orders` (live status sync via `/api/smm/orders/sync`).
- **Verify**: Placing an SMM order atomically debits USD wallet balance and creates a `SmmOrder` + `smm_dispatch` job.

### Milestone 5.3 — Admin SMM Manager (`orders`, `services`, `categories`, `providers`, `import`)
- **Reference Docs**:
  - [04-ADMIN-PANEL-SPEC.md](./04-ADMIN-PANEL-SPEC.md) → *Section 3.4 (SMM Manager)*
- **Scope**: Build `/admin/smm/*` wired 100% to Prisma (`SmmProvider`, `SmmService`, `SmmOrder`), with `/admin/smm/providers` managing SMM Provider URL & encrypted `apiKeyEnc` directly (exempted from Central Integration Hub) and `/admin/smm/import` fetching live PerfectPanel catalogs with margin markup preview.
- **Verify**: Admin can import services from a provider, adjust margins, and retry/refund SMM orders.

### Milestone 5.4 — Queue Worker & Cron Tick Handlers
- **Reference Docs**:
  - [05-DATABASE-AND-API-ARCHITECTURE.md](./05-DATABASE-AND-API-ARCHITECTURE.md) → *Section 3.5 (Worker & Cron)*
  - [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) → *Section 2.3 (Dead Queue Handlers)*
- **Scope**: Implement `src/server/queue/worker.ts` (with stale-lock reaper for crashed `RUNNING` jobs) and register all handlers in `src/server/cron/tick.ts` (`smm_dispatch`, `smm.sync` with automatic wallet refund on `CANCELLED`/`REFUNDED`/`PARTIAL`, `mail.send`, `sms.send`, `gdpr_delete`).
- **Verify**: Cron tick processes `smm_dispatch` and `smm.sync` without marking jobs `DEAD`, and refunds wallet on cancelled/partial orders.

---

## Phase 6 — OpenSEO Suite (16 Workspace Pages, 10 Tools, Crawler & MCP)

### Milestone 6.1 — Missing SEO Workspace APIs, Waterfall & Entitlements
- **Reference Docs**:
  - [05-DATABASE-AND-API-ARCHITECTURE.md](./05-DATABASE-AND-API-ARCHITECTURE.md) → *Section 1.1 (#8 OpenSEO Extensions)*, *Section 3.4 (SEO Suite — OpenSEO Architecture)*
  - [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) → *Section 2.2 (16 Missing SEO Endpoints & Research Stub)*
- **Scope**: Implement all `/api/seo/*` endpoints (`overview`, `domain`, `research` with keyword options & `2×` clickstream toggle, `saved-keywords`, `ranks`, `ranks/check`, `audit`, `backlinks`, `local-seo`, `gsc`, `prompt-research`, `prompt-explorer`, `prompt-tracking`, `reports`, `reports/templates`, `context`, `agent-setup`, `projects/[id]`, `projects/[id]/integrations`, `ai-generate`). Wire capability-based `querySeoWaterfall()` using Central Hub `seo` & `ai` credentials (with 15s timeouts), SHA-256 `SeoResultCache`, `SeoPlanEntitlement` / `SeoUserCreditBalance` gating, `SeoProviderBudget`, and `SeoRequestLog`.
- **Verify**: Zero `404`s on `/api/seo/*`; `/api/seo/research` returns live/cached provider data, logs `SeoRequestLog`, and enforces plan/credit limits.

### Milestone 6.2 — Real HTTP Site Crawler & AI Visibility Worker
- **Reference Docs**:
  - [05-DATABASE-AND-API-ARCHITECTURE.md](./05-DATABASE-AND-API-ARCHITECTURE.md) → *Section 3.4 (seo_audit Worker)*
  - [00-MASTER-INDEX-AND-EXECUTION-GUIDE.md](./00-MASTER-INDEX-AND-EXECUTION-GUIDE.md) → *Section 3 (SEO Suite — OpenSEO)*
- **Scope**: Implement real HTTP `seo_audit` crawler (extracting statusCode, title, meta, H1, wordCount, images, speedMs) populating `SeoAuditPage` and `SeoAuditIssue`, plus `seo.prompt_run` worker querying Central Hub AI providers.
- **Verify**: Launching a site audit on a URL crawls pages and records real issues in MySQL.

### Milestone 6.3 — Authenticated SEO MCP Server & 12 Agent Skills
- **Reference Docs**:
  - [05-DATABASE-AND-API-ARCHITECTURE.md](./05-DATABASE-AND-API-ARCHITECTURE.md) → *Section 3.4 (MCP Auth)*
  - [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) → *Section 1 (S5 MCP Auth Bypass)*, *Section 2.2 (Wrong MCP URL)*
- **Scope**: Secure `/api/seo/mcp/[projectId]` with strict SHA-256 `SeoMcpToken` Bearer validation bound to `projectId`, fix the `/api/seo/mcp/` URL in `agent-setup`, and add `Copy setup prompt`, `Copy update prompt`, and the 12 documented SEO slash skills (`?tab=skills`).
- **Verify**: Requests with missing or invalid Bearer tokens return `401`; valid project tokens execute MCP tools/resources and skills load cleanly.

### Milestone 6.4 — 16 SEO Workspace Pages & 10 Direct SEO Tools
- **Reference Docs**:
  - [03-USER-DASHBOARD-SPEC.md](./03-USER-DASHBOARD-SPEC.md) → *Section 3 (SEO Suite Pages Table)*
- **Scope**: Wire all 16 `/dashboard/seo/workspace/*` pages (including `/reports/templates`, `/settings/integrations` with Embed links & Shopify bypass, Rank Tracking position bands & `Pin to top`, Site Audit `Issues | Pages` dual view & `Copy prompt`) and all 10 `/dashboard/seo/*` direct tools (`health`, `serp`, `competitors`, `ai-visibility`, `citations`, `on-page`, `schema`, `writer`, `briefs`, `meta-studio`) to live APIs (removing all `DEMO_*` and `hashString` mocks).
- **Verify**: Every SEO page renders real project data and persists user actions in MySQL.

### Milestone 6.5 — Admin SEO Management Suite (6 Dedicated Pages)
- **Reference Docs**:
  - [04-ADMIN-PANEL-SPEC.md](./04-ADMIN-PANEL-SPEC.md) → *Section 3.4 (6 Dedicated SEO Management Pages)*
- **Scope**: Build/wire `/admin/seo/data-sources` (capability waterfall + advertising metrics toggles), `/admin/seo/limits` (guest access, per-plan entitlements, subscription resets, customer access overrides), `/admin/seo/cache` (`SeoResultCache` TTLs, hit rate, USD saved, purge), `/admin/seo/budgets` (`SeoProviderBudget`, `JobQueue` monitor, Usage & Costs by feature/provider/project), `/admin/seo/health` (provider latency & 429/error telemetry), and `/admin/seo/logs` (`SeoRequestLog` + `AuditLog` change history) — with zero duplicate API key inputs.
- **Verify**: Admin SEO pages reflect live telemetry, enforce budget caps & plan entitlements, and log every request and config change.

---

## Phase 7 — Unified Admin Console, De-Duplicated Settings, Backups & OTA Updates

### Milestone 7.1 — Admin Operations, Reports, Incidents & CopilotKit AI Copilot
- **Reference Docs**:
  - [04-ADMIN-PANEL-SPEC.md](./04-ADMIN-PANEL-SPEC.md) → *Section 3.1 (Overview, Analytics, Incidents & AI)*
  - [09-COPILOTKIT-AI-SPEC.md](./09-COPILOTKIT-AI-SPEC.md) → *All Sections (Single-Origin `/api/copilotkit`, Customizable AI Name, Role-Scoped Tools, Human Confirmation Cards, Generative UI, Token Quotas)*
- **Scope**: Wire `/admin` overview, `/admin/reports` (real MySQL aggregations + CSV export), `/admin/incidents` (`Incident` CRUD), and the full **CopilotKit AI Copilot** (`/api/copilotkit`, `<CopilotPopup>` on Public, `<CopilotSidebar>` on Dashboard & Admin, `/admin/ai/copilot` managing AI display name [default `"Loon"`], models, prompts, quotas, and tool allowlists).
- **Verify**: Removing `__wsAdminStore`; Admin overview KPIs work, renaming the AI in `/admin/ai/copilot` updates the UI live, and write/financial AI tools require Human Confirmation.

### Milestone 7.2 — CRM, Clients 360, Affiliates, KYC, GDPR & Staff RBAC
- **Reference Docs**:
  - [04-ADMIN-PANEL-SPEC.md](./04-ADMIN-PANEL-SPEC.md) → *Section 3.2 (Clients, Leads, Affiliates, KYC, GDPR & Staff)*
  - [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) → *Section 2.3 (Client 360 & Unused RBAC)*
- **Scope**: Wire `/admin/customers` (Leads CRM), `/admin/customers/registered` (`role: USER` only — isolated from `/admin/staff`) & `[id]` (**12-tab Client 360**: `Summary`, `Profile`, `Users`, `Contacts`, `Products/Services`, `Billable Items`, `Invoices`, `Transactions`, `Tickets`, `Emails`, `Notes`, `Log` + Support PIN impersonation + fixing `+$${amount}` typo), `/admin/affiliates` (separate from `/admin/customers/partners` resellers), `/admin/customers/kyc`, `/admin/customers/gdpr`, `/admin/staff`, `/admin/departments`, and `/admin/staff/roles`.
- **Verify**: All CRM, KYC, GDPR, and Staff/Role mutations persist in MySQL and enforce RBAC.

### Milestone 7.3 — Products, Orders, Billing & Checkout (Zero In-Memory Store)
- **Reference Docs**:
  - [04-ADMIN-PANEL-SPEC.md](./04-ADMIN-PANEL-SPEC.md) → *Section 3.3 (Products, Services, Orders, Billing & Checkout)*
  - [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) → *Section 2.3 (Clipped Set Draft Button & Products Prefix Bug)*
- **Scope**: Wire `/admin/products*` (fixing `custom_` prefix mismatch, `isPopular` toggle, clipped `Set Draft` button, `ProductVisibility` direct links, `ProductBundle`, and `revalidatePath` on save), `/admin/orders*`, `/admin/fulfillment` (department work execution board w/ checklists & SLA), `/admin/tasks` (internal project boards, subtasks & time tracking), `/admin/services*` (with trial management & usage/overage billing), `/admin/checkout` (no duplicate gateway keys), `/admin/billing/*` + `/admin/billing/approvals` (dual-authorization `FinancialApprovalRequest` queue), `/admin/coupons`, `/admin/discounts`, and `/admin/payments/*`.
- **Verify**: Product changes immediately update the public storefront; all order/billing data persists across server restarts.

### Milestone 7.4 — Support Inbox, CMS, Automation, Logs & Health
- **Reference Docs**:
  - [04-ADMIN-PANEL-SPEC.md](./04-ADMIN-PANEL-SPEC.md) → *Section 1 (1-to-1 Menu-to-Dedicated-Page Rule)*, *Section 3.5 (Support, CMS, Automation, Logs & Health)*
  - [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) → *Section 2.3 (Broken /admin/kb Redirect & Orphaned Inbox)*
- **Scope**: Wire `/admin/inbox` (canonical inbox link, fixing `/admin/kb` redirect), `/admin/support/*`, `/admin/announcements` vs `/admin/mass-mail` vs `/admin/support/bulk-notifications` (separate dedicated pages), `/admin/store*`, `/admin/blog` vs `/admin/store/pages`, `/admin/navigation`, `/admin/media` (`storage.ts` real uploads), `/admin/automations` (Workflow Automation Engine: `WorkflowRule` / `WorkflowRun` triggers, conditions, delays, actions), `/admin/cron`, `/admin/queues`, `/admin/audit-logs` vs `/admin/logs`, and `/admin/health` (`/api/health/readiness`).
- **Verify**: Navigating every Admin sidebar item loads live DB data with zero console errors.

### Milestone 7.5 — De-Duplicated Settings, Secured Backups & OTA Updates
- **Reference Docs**:
  - [04-ADMIN-PANEL-SPEC.md](./04-ADMIN-PANEL-SPEC.md) → *Section 3.5 (Settings, Backups & Updates)*
  - [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) → *Section 1 (S2, S3, S11)*
- **Scope**: Remove all plaintext credential fields from `/admin/settings/*` (strict section allowlist, no path traversal), build `/admin/settings/localization` with **Dynamic Currency CRUD + Auto Exchange-Rate Sync (`currency.sync`)** and **Dynamic Language Manager + Auto Language Importer (using Central Hub `translation` APIs: Google Cloud Translation / DeepL / Azure Translator)**, secure `/api/admin/backups/*` (MySQL dump in schedules, no `.env` in unencrypted zips, real restore), and secure `/api/admin/updates/*` (no path traversal or `execSync` command injection, GitHub token from Integration Hub).
- **Verify**: Zero duplicate credential fields exist outside `/admin/integrations`; backup/update endpoints reject unauthenticated calls and unsafe paths.

---

## Phase 8 — Full-Stack QA, Security Audit Verification & Promotion to `production/`

### Milestone 8.1 — Static Analysis, Typecheck & Production Build
- **Reference Docs**:
  - [00-MASTER-INDEX-AND-EXECUTION-GUIDE.md](./00-MASTER-INDEX-AND-EXECUTION-GUIDE.md) → *Section 5 (Step 8)*
- **Scope**: Inside `development/`, run `npx tsc --noEmit`, `npm run lint`, and `npm run build` and resolve any warnings or errors.
- **Verify**: Clean zero-error build output.

### Milestone 8.2 — Vitest, Playwright E2E & Security Regression Verification
- **Reference Docs**:
  - [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) → *Sections 1, 2, 3 (Full Regression Checklist)*
  - [01-EXACT-UI-UX-DESIGN-SYSTEM.md](./01-EXACT-UI-UX-DESIGN-SYSTEM.md) → *Visual Parity Verification*
- **Scope**: Run **Vitest** unit/API/security tests (IDOR, auth gating, webhook signature rejection, atomic wallet double-spend prevention, decimal-safe money math). Boot `development/` on `http://localhost:3100` and run **Playwright** E2E & visual checks across Desktop, Tablet, and Mobile for Public Frontend, Cart/Checkout (including hidden product direct links & bundles), User Dashboard, and Admin Console.
- **Verify**: All Vitest & Playwright suites pass with zero console errors, zero `404`/`500` network errors, 100% visual parity, and all security gates confirmed.

### Milestone 8.3 — Automated Promotion to `production/`
- **Reference Docs**:
  - [00-MASTER-INDEX-AND-EXECUTION-GUIDE.md](./00-MASTER-INDEX-AND-EXECUTION-GUIDE.md) → *Section 2 (Mandate #2: dev/prod separation)*
- **Scope**: Run the release/promote script to copy only verified production build artifacts (excluding dev-only files and local secrets) into `production/`, and verify `production/` boots cleanly.
- **Verify**: `production/` is clean, self-contained, and ready to push to GitHub / deploy to the live server.
