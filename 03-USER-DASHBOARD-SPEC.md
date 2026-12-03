# 03 — User Dashboard Specification (`/dashboard/*`)

> **Core Mandate**: Eliminate `src/app/(portal)/dashboard/_data/portal-store.ts` (`localStorage` mock state) and all `DEMO_*` / `INITIAL_*` arrays. Every view in the Customer Portal must authenticate via `ws_session` (`GET /api/auth/me`) and read/write live MySQL data via Prisma-backed APIs, respecting enabled modules from the **App & Modules** registry.

---

## 1. Shell, Sidebar & Topbar (`DashboardShell`, `DashboardSidebar`, `DashboardTopbar`)

### 1.1 Authentication & Identity
- `(portal)/layout.tsx` validates `ws_session` server-side; unauthenticated or `SUSPENDED`/`BANNED` users redirect to `/login?redirect=/dashboard`.
- `DashboardShell` fetches `GET /api/auth/me` (user `name`, `email`, `supportPin`, `role`, `kycStatus`, `twoFactorEnabled`, real wallet balance from `BalanceMovement`), `GET /api/modules/public` (enabled modules), and `GET /api/seo/projects` (real project list for the project switcher).
- Remove hardcoded `"Jordan Davis"`, `"jordan@example.com"`, `"$248.50"`, `"489210"`, and hardcoded `"2"` notifications.

### 1.2 Sidebar (`DashboardSidebar.tsx`)
- Width `244px` (`workspace-rail`), docked on desktop (`>= 1025px`), drawer on mobile.
- **Module-Gated Sections**:
  - **Account** (always visible): `Dashboard` (`/dashboard`), `Plans & pricing` (`/dashboard/plans` — gated by `products_store`).
  - **SMM Services** (collapsible, gated by `smm_panel`): `New order` (`/dashboard/smm/new-order`), `Orders` (`/dashboard/smm/orders`), `Services` (`/dashboard/smm/services`). *(Fix: point directly to canonical URLs, not redirect aliases, so active state highlights properly.)*
  - **SEO Suite** (collapsible, gated by `seo_suite`, 5 subgroups):
    - *Overview*: `SEO Overview` (`/dashboard/seo/workspace/dashboard`), `Site Health` (`/dashboard/seo/workspace/site-audit`), `Rank Tracker` (`/dashboard/seo/workspace/rank-tracking`)
    - *Research*: `Keyword Explorer` (`/dashboard/seo/workspace/keyword-research`), `SERP Analyzer` (`/dashboard/seo/serp`), `Competitor Gap` (`/dashboard/seo/competitors`), `Backlink Profile` (`/dashboard/seo/workspace/backlinks`)
    - *AI Visibility*: `LLM Mentions` (`/dashboard/seo/ai-visibility`), `Citation Share` (`/dashboard/seo/citations`), `Prompt Monitor` (`/dashboard/seo/workspace/prompt-tracking`)
    - *My Site*: `Technical Audit` (`/dashboard/seo/workspace/site-audit`), `On-Page Grader` (`/dashboard/seo/on-page`), `Schema & Meta` (`/dashboard/seo/schema`)
    - *AI Tools*: `AI Content Writer` (`/dashboard/seo/writer`), `Brief Generator` (`/dashboard/seo/briefs`), `Meta & FAQ Studio` (`/dashboard/seo/meta-studio`)
  - **Orders & Billing** (gated by `products_store` / `billing_wallet`): `All Orders` (`/dashboard/orders`), `Invoices` (`/dashboard/invoices`), `Add Funds` (`/dashboard/add-funds`).
  - **Website & Support**: `Site Settings` (`/dashboard/website`), `Integrations` (`/dashboard/integrations`), `Support` (`/dashboard/support` — gated by `support_helpdesk`).
  - **Partner** (gated by `affiliates_resellers`): `Affiliate & Reseller` (`/dashboard/affiliate`).
- **SEO Project Switcher**: Loads from `GET /api/seo/projects`, stores active `projectId` in React Context + URL/localStorage, and `+ New SEO project` calls `POST /api/seo/projects` (persisting `name`, `domain`, `locationCode`, `languageCode`).

### 1.3 Topbar (`DashboardTopbar.tsx`)
- Height `44px`, Breadcrumb `Dashboard > {title}`, conditional `+ New project` button on `/dashboard/seo*`, `Talk to support` (`/dashboard/support`), Language (`EN|DE|ES|FR`), Currency (from `Currency` table, formats all prices), Theme (`Light|Dark|System`), Notifications Bell (from `GET /api/user/notifications` + `PATCH /api/user/notifications/read`), Account Menu (`Profile` tabs, `Sub-Accounts`, `Add Funds`, `Download Personal Data` -> `POST /api/crm/gdpr`, `Sign out` -> `POST /api/auth/logout` + redirect `/login`).

---

## 2. Core Portal Pages (100% Live API Wiring)

1. **`/dashboard` (Overview)**:
   - Fetches `GET /api/user/overview`: real counts of `ClientService` (`ACTIVE`), `Order` (`PENDING`/`IN_PROGRESS`), `BalanceMovement` net wallet balance, unread `Ticket`s, recent 5 `Order`s, latest `SeoAudit` health & rank summary (if `seo_suite` enabled), and real usage quotas.
2. **`/dashboard/plans` (Service Catalog & Ordering)**:
   - Fetches `GET /api/services` (active `Product` + `ProductPackage` + `ProductAddon` + `ProductRequirement`).
   - `Configure Plan` modal validates real `Coupon` via `POST /api/coupons/validate` (showing clear error/discount), renders `ProductRequirement` fields, and submits `POST /api/orders` -> redirects to `/dashboard/billing/[invoiceId]?pay=1`.
3. **`/dashboard/orders` & `/dashboard/orders/[id]`**:
   - List: `GET /api/orders` with server/client status filtering (`ALL`, `PENDING`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`).
   - Detail (`[id]`): `GET /api/orders/[id]` (returns real 404 UI if not found/not owned—no fabricated `"Managed Growth Service"` fallback).
     - `Requirements` tab: `GET/POST /api/orders/[id]/requirements` (persisted in `Order.briefJson` / `OrderRequirementResponse`, supports all `RequirementFieldType`s).
     - `Order Messages` tab: `GET/POST /api/orders/[id]/conversations` (authenticated, `SenderType.USER`).
     - `Request Cancellation` modal: `POST /api/orders/[id]/cancel-request` (authenticated user endpoint, creates cancellation request on `Order`/`ClientService`, never calls `/api/admin/orders`).
4. **`/dashboard/invoices` & `/dashboard/billing/[id]` (`/dashboard/invoices/[id]`)**:
   - List: `GET /api/invoices` (real `Invoice` rows, outstanding due, total paid).
   - Detail (`[id]`): `GET /api/invoices/[id]`, `Print` (`window.print()`), `Download PDF/HTML`, `Pay Now` modal fetching enabled gateways from `GET /api/payments/gateways` (with `IntegrationIcon`), submitting `POST /api/payments/checkout` -> real gateway redirect (Stripe/PayPal/Razorpay/etc.) or atomic `wallet` debit.
5. **`/dashboard/add-funds` (Wallet & Ledger)**:
   - Fetches `GET /api/user/wallet` (balance + `BalanceMovement` ledger).
   - `Deposit Funds` modal creates a top-up `Invoice` + calls `POST /api/payments/checkout`. **Never** credits wallet balance immediately before payment webhook confirmation (Bank Manual creates `UNPAID` invoice + pending `PaymentEvent` with UTR reference for admin approval).
6. **`/dashboard/smm/*` (`services`, `new-order`, `orders`)**:
   - `services`: `GET /api/smm/services` (active services with admin markup applied).
   - `new-order`: Validates integer quantity (`minQty <= qty <= maxQty`) and target URL, displays real USD wallet balance, submits `POST /api/smm/orders` (atomically debits wallet + dispatches to PerfectPanel `action=add` via queue/immediate worker).
   - `orders`: `GET /api/smm/orders` + `Refresh` button calling `POST /api/smm/orders/sync` (queries PerfectPanel `action=status`, updates `startCount`, `remains`, `status`, and auto-refunds wallet on `CANCELLED`/`REFUNDED`/`PARTIAL`).
7. **`/dashboard/website` (Client Site & Edit Requests)**:
   - Fetches `GET /api/user/website` (client's primary domain/service health from `ClientService` + `SiteEditRequest` table) and `POST /api/user/website/edits` (persisting `summary`, `targetUrl`, `priority`, and `details`).
8. **`/dashboard/integrations` (Client Property Connections)**:
   - Manages **per-user** connections (`GSC`, `GA4`, `WordPress/Shopify`, `Slack Webhook`) and user MCP API key (`Reveal`, `Copy`, `Rotate`) backed by `UserIntegration` / `UserApiKey` in MySQL (never local `useState`).
9. **`/dashboard/support` (Helpdesk)**:
   - Split-pane ticket list + thread backed by `GET/POST /api/crm/tickets` and `PATCH /api/crm/tickets/[id]` (resolve/reopen), plus `Department` selector.
10. **`/dashboard/affiliate` (Affiliate & Reseller Studio)**:
    - Fetches user-scoped `GET /api/affiliates/me`, real `ReferralOrder` stats, `POST /api/affiliates/payout` (optional `payoutDetails` when method is `"Wallet Balance"`), and `PATCH /api/affiliates/reseller` (persists `resellerBrand`, `resellerDomain`, and key rotation).
11. **`/dashboard/sub-accounts` (Team Access)**:
    - Authenticated `GET/POST/PATCH/DELETE /api/user/sub-accounts` backed by `SubAccount` table in Prisma, with real invitation tokens and RBAC enforcement when sub-accounts log in.
12. **`/dashboard/profile` (8 Tabs)**:
    - Reads `?tab=` from `useSearchParams()` so all Topbar deep links work.
    - All tabs wired to real APIs: `PATCH /api/user/profile` (profile, accountType, address, billingEmail, taxId, emailPrefs), `GET/POST /api/auth/2fa` (no fake success on `401`/error!), `POST /api/user/change-password` (verifies `currentPassword`), `GET/DELETE /api/user/sessions`, `POST /api/user/api-keys` (fixes `"Copy & Close"` to actually copy raw key), `POST /api/crm/gdpr` (real export & deletion request).

---

## 3. SEO Suite Pages (`/dashboard/seo/*` — OpenSEO Architecture)

Inspired by `every-app/open-seo` (`app.openseo.so`), **all 16 workspace pages and 10 direct tools** must be backed by real `/api/seo/*` endpoints (zero `DEMO_*` fallbacks, zero 404s) with plan/credit entitlement gating:

| Page | Backend Endpoint | Real Data Source & OpenSEO Features |
| :--- | :--- | :--- |
| `workspace/dashboard` | `GET /api/seo/overview?projectId=` | 3 tabs (`Overview`, `Keywords`, `Backlinks`), Onboarding checklist, GSC/GA4 connect cards, Rankings, Site health + top issues, New backlinks. |
| `workspace/domain-overview` | `GET /api/seo/domain?projectId=&domain=` | `querySeoWaterfall()` + `SeoResultCache` (Subdomains/Domain scope, Country, Organic traffic, Top keywords, Top pages, Competitor quick-lookups). |
| `workspace/keyword-research` | `POST /api/seo/research` + `POST /api/seo/saved-keywords` | Wildcard search (`best * for dogs`), Country/City, Options popover (`150/300/500`, `Auto/Phrase/Category/PASF`, `Clickstream 2× credits`, `Group similar`), pre-search suggestions. |
| `workspace/saved-keywords` | `GET/DELETE/POST /api/seo/saved-keywords` | `SeoSavedKeyword` with `Import keywords` modal (multiline/CSV, Tag, optional `"Fetch volume, difficulty and CPC now"`), tag filter, CSV export. |
| `workspace/rank-tracking` | `GET/POST /api/seo/ranks` + `POST /api/seo/ranks/check` | `Add domain` modal (`Country`, `Language`, `City/Region`, `Mobile/Desktop/Both`, `Daily/Weekly/Monthly/By hand`, `Top 40`, live cost estimator), `Positions over time` (`Top 3`, `4–10`, `11–20`, `Below 20`), `Biggest moves`, `Pin to top`, `Match case`. |
| `workspace/site-audit` | `GET/POST /api/seo/audit` | `Pages to crawl` (`10–10,000` by plan), `Options` (`Lighthouse`, `Render JS`, `Skip these paths` wildcards), dual `Issues` (`Group by Issue`, `How to fix`, `Copy prompt`, `Copy URLs`, `Every issue on <path>`) & `Pages` views. |
| `workspace/backlinks` | `GET /api/seo/backlinks?projectId=` | `querySeoWaterfall()` + `SeoResultCache` (referring domains, authority, anchor text, 12-month links won/lost, top earning pages). |
| `workspace/local-seo` | `GET/POST /api/seo/local-seo` | `Add business` modal (Business name, City → Find listing), DataForSEO Maps/Local Pack grid check. |
| `workspace/gsc-insights` | `GET /api/seo/gsc?projectId=` | Per-project Google OAuth GSC/GA4 token (`Performance`, `What moved`, `Opportunities` pos 5–20). |
| `workspace/prompt-research`, `prompt-explorer`, `prompt-tracking` | `GET/POST /api/seo/prompts*` | Plan-gated `Prompt Research` & `Prompt Explorer` (4 models side-by-side: ChatGPT, Claude, Gemini, Perplexity); `Prompt Tracking` (`Prompts`, `Competitors`, `Citations` views, `Add prompts` + AI `Generate`, `All/Non-branded/Branded` filter, `Tracking settings` modal). |
| `workspace/reports` (+ `/reports/templates`) | `GET/POST /api/seo/reports*` | `SeoReport` + `SeoReportTemplate` (`Name`, `When to use`, quick-insert `Audience/Sections/Tone/Sign-off/Accent colour`, `Instructions`), prompt starters. |
| `workspace/context` | `GET/PUT /api/seo/context` | Sticky anchor nav (`The business` + `Writing preferences`, `Competitors`, `Key pages`, `Custom sections`, `Research log`). |
| `workspace/agent-setup` | `GET/POST /api/seo/agent-setup` | Generates scoped `SeoMcpToken` for `/api/seo/mcp/[projectId]`, `Copy setup prompt`, `Copy update prompt`, and `Skills` tab (12 documented SEO slash skills). |
| `workspace/settings` (+ `/settings/integrations`) | `GET/PATCH/DELETE /api/seo/projects/[id]` | General (`Name`, `Website`, `Country`, `Language`, `Archive`) + Project Integrations (`GSC`, `GA4`, read-only `Embed links`, `Shopify` crawler bypass). |
| Direct AI Tools (`writer`, `briefs`, `meta-studio`) | `POST /api/seo/ai-generate` | Uses Central Hub `ai` provider + saves drafts/schemas to project (`SeoReport`). |
| Direct Analysis Tools (`health`, `serp`, `competitors`, `ai-visibility`, `citations`, `on-page`) | Reuses `/api/seo/audit`, `/api/seo/research`, `/api/seo/domain`, `/api/seo/prompts`, and real `fetch()` HTML parser | Zero `hashString` fake math. |
