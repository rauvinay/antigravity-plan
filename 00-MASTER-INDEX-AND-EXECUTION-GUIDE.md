# 00 — Master Index & Autonomous Execution Guide

> **Purpose**: This document is the single entry point for an AI coding agent to rebuild **WebServicers** from scratch into a 100% database-driven, bug-free, production-ready platform—preserving **100% visual & UI/UX parity** while eliminating all mock data, security vulnerabilities, and architectural fragmentation.

---

## 1. Document Map (`/docs/REA-MASTER-PLAN/`)

| File | Scope |
| :--- | :--- |
| [00-MASTER-INDEX-AND-EXECUTION-GUIDE.md](./00-MASTER-INDEX-AND-EXECUTION-GUIDE.md) | Architecture mandates, dev/prod directory separation, tech stack, env vars, step-by-step build order, and deployment checklist. |
| [01-EXACT-UI-UX-DESIGN-SYSTEM.md](./01-EXACT-UI-UX-DESIGN-SYSTEM.md) | Exact CSS variables, hex/OKLCH tokens, typography, spacing, radii, shadows, animations, breakpoints, UI primitives, and shell layouts. |
| [02-PUBLIC-FRONTEND-SPEC.md](./02-PUBLIC-FRONTEND-SPEC.md) | Page-by-page & section-by-section spec for the Public Storefront, Auth, Checkout/Cart, KB, Blog, Legal, and cPanel Installer. |
| [03-USER-DASHBOARD-SPEC.md](./03-USER-DASHBOARD-SPEC.md) | Page-by-page spec for the Customer Portal (`/dashboard/*`), SMM Panel, SEO Suite (Direct + Workspace), Billing, Support, Affiliates, and Profile. |
| [04-ADMIN-PANEL-SPEC.md](./04-ADMIN-PANEL-SPEC.md) | Page-by-page spec for the Unified Admin Console (`/admin/*`), Central Integration Hub, App & Modules Toggle System, and Operations. |
| [05-DATABASE-AND-API-ARCHITECTURE.md](./05-DATABASE-AND-API-ARCHITECTURE.md) | Full Prisma MySQL schema, API contract inventory, RBAC/Auth/Crypto security rules, PerfectPanel v2 & OpenSEO integration specs, and mock-to-DB mapping. |
| [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) | Exhaustive audit of every security vulnerability, broken route, dead button, duplicate credential form, and missing production feature. |
| [07-PHASED-BUILD-ROADMAP.md](./07-PHASED-BUILD-ROADMAP.md) | **8-Phase Milestone Build Plan** dividing the full-stack rebuild into incremental, verifiable phases (Phase 1 through Phase 8). |
| [08-COMPLETE-REFERENCE-SCHEMA-CSS-AND-SEED.md](./08-COMPLETE-REFERENCE-SCHEMA-CSS-AND-SEED.md) | **Self-Contained Reference Appendix**: verbatim `globals.css`, 62-model `prisma/schema.prisma`, 14-service catalog seed, and 5 blog post seeds (no legacy repo needed). |
| [09-COPILOTKIT-AI-SPEC.md](./09-COPILOTKIT-AI-SPEC.md) | **CopilotKit AI Copilot Spec**: single-origin `POST /api/copilotkit`, customizable AI display name (default `"Loon"`), role-scoped tools, human-in-the-loop confirmation cards, Generative UI, and `AiConversation`/`AiUsageLog` schema. |

---

## 2. Non-Negotiable Architectural Mandates (Owner Updates)

1. **Zero Mock or Static Data Anywhere**
   - Every page, widget, table, chart, counter, notification, badge, and API response must read/write real MySQL data via Prisma or live external APIs.
   - Remove `src/server/admin-store.ts` (`globalThis.__wsAdminStore`), `src/app/(portal)/dashboard/_data/portal-store.ts` (`localStorage` mock state), `src/data/services.ts` static fallback, `src/lib/blog-data.ts` static articles, and all `DEMO_*` / `INITIAL_*` fallback constants in UI components.
   - Empty states must render clean, honest empty-state UIs (with primary action CTAs), never fabricated rows.

2. **Strict `development/` and `production/` Directory Separation**
   - Organize the new repository with two top-level workspace directories:
     ```text
     /
     ├── development/          # Active Next.js + Prisma codebase (ONLY directory modified during coding)
     ├── production/           # Clean, verified build output & release artifacts (updated ONLY after tests/build pass)
     └── docs/REA-MASTER-PLAN/ # Architecture & rebuild documentation
     ```
   - **Rule**: Coding agents must **only** edit files inside `development/`. `production/` is populated solely by an automated release/promote script after `lint`, `typecheck`, `test`, and `next build` succeed, and only `production/` is pushed to the production GitHub branch or live cPanel/VPS server.

3. **Central Integration Hub (Single Source of Truth for Credentials — SMM Providers Exempted)**
   - **All** third-party API keys, OAuth client secrets, webhook secrets, SMTP passwords, payment gateway secrets, SEO/AI provider keys, captcha secrets, and remote storage credentials must be managed **exclusively** in **Admin → Integrations → A. Integrations** (`/admin/integrations`), backed by AES-256-GCM encrypted `Integration` (and linked `PaymentGateway`) records.
   - **Exemption — SMM Providers**: SMM Panel providers (`SmmProvider`: API URL + encrypted `apiKeyEnc`) are **exempted** from the Central Integration Hub and managed directly in **Admin → SMM Management → Providers** (`/admin/smm/providers`).
   - **Zero Duplicate Credential Fields**: Remove all other credential/API key inputs from `/admin/settings/*`, `/admin/checkout`, `/admin/seo/api`, `/admin/maintenance/backups`, and `/admin/maintenance/updates`.
   - Feature pages (e.g. SEO Suite, SMM Manager, Checkout, Mail/Notifications) may configure **feature-specific non-secret settings** (e.g., markup %, crawl depth, default sender name, rate limits, fallback priority) and display a read-only connection badge with a deep link (`"Manage credentials in Integration Hub →"`).

4. **Distinct Icon for Every Integration**
   - Every integration provider in the Central Integration Hub (and user-facing integration/payment cards) must have its own dedicated, crisp SVG/brand icon component or local SVG asset (e.g., Stripe, PayPal, Razorpay, PayU, Cashfree, CoinPayments, DataForSEO, SE Ranking, Semrush, Ahrefs, Serper, Mangools, OpenAI, Anthropic, Gemini, OpenRouter, Google OAuth, Microsoft OAuth, GitHub OAuth, Google Search Console, GA4, Cloudflare Turnstile, reCAPTCHA, hCaptcha, SMTP, SendGrid, Mailgun, Amazon SES, Twilio, Vonage, Cloudflare R2, AWS S3, PerfectPanel, Slack, WordPress/Shopify).

5. **100% Database-Driven Frontend Linked to User Dashboard & Admin**
   - **Dynamic Navigation & Footer**: `Navbar` and `Footer` render from `NavigationItem` and `Setting` tables in MySQL—changes in `/admin/navigation` or `/admin/settings` reflect immediately on the public site.
   - **Dynamic Service/Product Pages**: `/services` and `/services/[slug]` (plus canonical slugs) are dynamically rendered from `Product`, `ProductPackage`, `ProductAddon`, `ProductRequirement`, and `Category`. Creating or updating a product in `/admin/products` automatically creates/updates its live public service page and pricing table.
   - **Session-Aware Header**: When a user is logged in, the public `Navbar` replaces `Sign in` with a `Dashboard` button (or `Admin Console` + `Dashboard` for staff/admins) and user avatar menu.
   - **Frictionless Cart & Direct Checkout**: Clicking `Get Started` / `Buy Now` on any public service/pricing card adds the selected product, tier, billing cycle, and add-ons to a persistent Cart/Checkout session (`/checkout`):
     - If **logged in**, the user goes **directly to `/checkout`** (never bounced to `/login` or `/register`).
     - If **logged out**, `/checkout` (or `/register?redirect=/checkout`) supports inline sign-in/registration and immediately continues checkout with the selected item preserved.

6. **App & Modules Toggle System (Under Integrations)**
   - Under **Admin → Integrations**, split navigation into two clear sub-pages:
     - **`A. Integrations`** (`/admin/integrations`): Centralized encrypted credential vault & connection testers (with per-provider icons).
     - **`B. App & Modules`** (`/admin/integrations/modules`): Master feature-flag / module registry controlling entire platform systems (`products_store`, `smm_panel`, `seo_suite`, `support_helpdesk`, `billing_wallet`, `affiliates_resellers`, `ai_copilot`, `blog_cms`, `knowledge_base`, `public_api`).
   - Disabling a module hides its routes/navigation items from `AdminSidebar`, `DashboardSidebar`, public `Navbar`/`Footer`, Command Palette, and returns `404` / `503 Module Disabled` on its API endpoints.

---

## 3. Mandatory Technology Stack, cPanel Constraints & External References

> **Hosting Target**: Shared/Cloud **cPanel (Node.js / Passenger)** — **one unified Next.js application**.

### 3.1 Core Stack (Required)
- **Next.js 15** (App Router), **React 19**, **TypeScript**, **Node.js**
- **Tailwind CSS v4** (`@tailwindcss/postcss`), `globals.css` design tokens, `lucide-react` + custom integration SVGs
- **MySQL 8 / MariaDB** with **Prisma ORM** (`^6.2.0`), `bcryptjs`, `crypto` (AES-256-GCM vault)

### 3.2 Strict Prohibitions & Runtime Rules (cPanel Compatibility)
- **NO** independently running frontend/backend servers (must be one unified Next.js App Router app).
- **NO** hardcoded production port — the server entrypoint (`server.js` / `app.js`) **must** bind to `process.env.PORT` for CloudLinux Passenger / LiteSpeed `Setup Node.js App` single-listener startup.
- **NO** floating-point arithmetic for financial amounts — use integer `BigInt` cents or `Decimal` everywhere (orders, invoices, wallet ledger, taxes, discounts, proration, currency conversion), and **persist `exchangeRateToUsd` snapshots** on every `Order` and `Invoice` so historical rates are never lost.
- **Dynamic Multi-Language (`i18n`), Multi-Currency & Auto Geo-IP Detection**: Do NOT hardcode 3–4 currencies or languages. Both `Currency` (add/remove any ISO currency + auto exchange-rate sync) and `Language` (auto language importer + enable/disable toggles) must be 100% DB-driven. On first visit, resolve visitor currency & language using strict priority: **(1) Saved user/cookie preference (`ws_currency` / `ws_language`)** → **(2) Auto IP/Geo-location (`CF-IPCountry` / GeoIP lookup) + `Accept-Language`** (only if that currency/language is enabled in DB) → **(3) Admin default localization settings** (e.g., `English` & `USD`). Follow the `AppModule` + `ModuleGuard` + `IntegrationIcon` registry contract for extensibility.
- **NO** requirement for Docker.
- **NO** requirement for Redis (use MySQL `JobQueue` and `SeoResultCache` tables instead).
- **NO** requirement for PostgreSQL.
- **NO** requirement for unrestricted root access (must run under standard cPanel user permissions).
- **NO** reliance on unsupported background daemons (scheduled tasks must run via cPanel Cron calling `/api/cron/tick` with `CRON_SECRET`).
- **NO** unnecessary port exposure (single HTTP port managed by cPanel/Passenger).

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 15 (`App Router`, React 19, TypeScript 5.7 strict) |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/postcss`), `globals.css` design tokens, `lucide-react` + custom integration SVGs |
| **Database & ORM** | MySQL 8 / MariaDB with Prisma ORM (`^6.2.0`), `bcryptjs`, `crypto` (AES-256-GCM vault) |
| **Auth & Security** | Opaque DB-backed `ws_session` cookies (SHA-256 hashed), RFC 6238 TOTP 2FA, OAuth 2.0 (Google/Microsoft/GitHub), granular `RolePermission` RBAC, Cloudflare Turnstile / reCAPTCHA server verification |
| **SMM Engine** | **PerfectPanel API v2** (`https://demo.perfectpanel.com/api/v2`, form-urlencoded `POST`: `services`, `add`, `status`, `balance`, `refill`, `refill_status`, `cancel`) |
| **SEO Suite** | Inspired by **OpenSEO** (`https://github.com/every-app/open-seo`): DataForSEO / Serper / SE Ranking waterfall with SHA-256 result caching, daily/monthly budget caps, GSC/GA4 sync, technical site crawler, AI visibility prompt tracking, and authenticated MCP server (`/api/seo/mcp/[projectId]`) |

---

## 4. Required Environment Variables (`.env`)

```env
DATABASE_URL="mysql://USER:PASS@HOST:3306/DB_NAME"
SESSION_SECRET="<64-char-hex>"
ENCRYPTION_KEY="<64-char-hex-32-bytes>"
CRON_SECRET="<48-char-hex>"
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
NEXT_PUBLIC_APP_NAME="WebServicers"
NODE_ENV="production"
```
*(All third-party API keys—Stripe, DataForSEO, OpenAI, SMTP, OAuth, Turnstile, etc.—live encrypted in the `integrations` / `payment_gateways` / `smm_providers` DB tables, NOT in `.env`.)*

---

## 5. Step-by-Step Autonomous Build Order (For Next AI Agent)

1. **Workspace Setup**: Create `development/` and `production/` directories; initialize Next.js 15 + Tailwind v4 + Prisma inside `development/`.
2. **Design System & Primitives**: Copy exact CSS tokens into `src/app/globals.css`, load `Plus Jakarta Sans` & `Spline Sans Mono`, build `src/components/ui/*` (fixing `.cpki-btn-danger`) and integration SVG icon registry.
3. **Database Schema & Seed**: Author `prisma/schema.prisma` (all 62+ models including `AppModule`, `CartItem`, `PasswordResetToken`), run `prisma db push`, and write `prisma/seed.ts` (roles, permissions, currencies, gateways, default modules, navigation items, initial products, and admin account).
4. **Core Security, Auth & Vault**: Implement `crypto.ts`, `vault.ts`, `session.ts` (blocking both `SUSPENDED` & `BANNED`), `rbac.ts` (enforcing `RolePermission` on every route), `oauth.ts` (verified-email check), `totp.ts`, and `module-guard.ts`.
5. **Central Integration Hub & App/Modules APIs**: Build `/api/admin/integrations` (with live `Test Connection` handlers) and `/api/admin/modules` + `/api/modules/public`.
6. **Domain APIs & Workers**:
   - Storefront/Orders/Cart/Checkout (`/api/services`, `/api/cart`, `/api/orders`, `/api/payments/checkout` wired to `payments/registry.ts`, `/api/payments/webhook/[gateway]` with mandatory signature verification).
   - SMM (`/api/smm/*` wired to `perfectpanel.ts` + `smm_dispatch` worker + auto-refund on cancel/partial).
   - SEO (`/api/seo/*` implementing all 16 workspace endpoints, `querySeoWaterfall()`, real crawler for `seo_audit`, and strict Bearer token validation on `/api/seo/mcp/[projectId]`).
   - CRM/Support/Admin (`/api/crm/*`, `/api/admin/*` all protected by `requireAuth` + RBAC, real `backups` & `updates` with path-traversal/command-injection fixes).
7. **UI Implementation**:
   - Shells (`Navbar`, `Footer`, `DashboardShell`, `AdminShell` with duplicate-key fixes & module gating).
   - Public Frontend + Cart + Checkout.
   - User Dashboard (wired 100% to real APIs, zero `portal-store.ts`).
   - Admin Panel (Central Integration Hub + App & Modules page + de-duplicated Settings + all CRUD screens).
8. **Verification & Promote to `production/`**: Run `npx tsc --noEmit`, `npm run lint`, `npm run build`, **Vitest** unit/API/security tests, and **Playwright** live E2E/visual checks (Desktop/Tablet/Mobile) on `http://localhost:3100`, and only then sync verified artifacts into `production/`.
