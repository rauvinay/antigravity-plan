# 04 — Admin Panel Specification (`/admin/*`)

> **Core Mandate**: Every Admin page must be protected by server-side `ADMIN`/`STAFF` session + granular `RolePermission` RBAC, backed 100% by MySQL/Prisma (zero `__wsAdminStore` in-memory volatility, zero hardcoded `INITIAL_*` arrays), with **all credentials centralized** in the Integration Hub and **all platform systems controllable** via the App & Modules toggle page.

---

## 1. Admin Shell, Sidebar & Topbar (`AdminShell`, `AdminSidebar`, `AdminTopbar`)

- **Auth Guard (`(admin)/layout.tsx`)**: Server-side check of `ws_session`; must be `ACTIVE` user with `role: ADMIN | STAFF` (else redirect to `/login?redirect=/admin`).
- **Desktop Sidebar (`workspace-rail`, `244px`)**: Docked open at `>= 1025px` (matching `/dashboard`), drawer on mobile.
- **Topbar (`44px`)**: Breadcrumb `Admin HQ > {pageTitle}`, live queue count pills (fetched from `/api/admin/overview`, never hardcoded `12` / `5`), `Search (⌘K)` Command Palette, `Ask {aiName}` Copilot drawer (using dynamic name from `Setting("ai_copilot_config")`, default `"Loon"`, wired to `POST /api/copilotkit` per `09-COPILOTKIT-AI-SPEC.md`), Language/Currency/Theme switchers, live Notifications Bell (`GET /api/admin/notifications`), and dynamic Profile avatar (from `GET /api/auth/me`, never hardcoded `"AD"` / `"ops@webservicers.io"`).
- **Sidebar Navigation Fixes, 1-to-1 Dedicated Pages & Zero Orphaned Pages Rule**:
  - **1-to-1 Menu-to-Dedicated-Page Rule (No Lazy Redirects)**: Every menu item in `AdminSidebar` (and `DashboardSidebar`) **must** route to its own dedicated, purpose-built page with distinct functionality—never redirect multiple distinct menu items onto the same screen. Specifically:
    - `/admin/analytics` (real-time charts, MRR/ARR, churn, cohorts) vs `/admin/reports` (filterable exportable CSV/PDF report generator)
    - `/admin/announcements` (in-app/banner announcements) vs `/admin/mass-mail` (email campaign composer) vs `/admin/support/bulk-notifications` (push/alert broadcasts)
    - `/admin/blog` (`BlogPost` manager) vs `/admin/store/pages` (`Page` CMS manager) vs `/admin/support/kb` (`KnowledgeBase` manager — fix `/admin/kb` redirect)
    - `/admin/audit-logs` (`AuditLog` security/actor trail) vs `/admin/logs` (system/email/webhook delivery logs)
    - `/admin/automations` (workflow rules) vs `/admin/cron` (scheduled cron jobs) vs `/admin/queues` (`JobQueue` monitor)
    - `/admin/staff` (staff accounts) vs `/admin/staff/roles` (RBAC permissions matrix) vs `/admin/departments` (`Department` CRUD)
    - `/admin/coupons` (promo codes) vs `/admin/discounts` (automatic/tier discount rules)
    - *(If any two legacy menu items are true synonyms, consolidate to one clean menu item rather than keeping duplicate links.)*
  - **Clean 10-Domain Sidebar Structure**: Organize `AdminSidebar` into 10 non-overlapping domains (with `SMM Management` and `SEO Management` gated by `App & Modules`):
    1. **Overview**: Dashboard, Analytics, Incidents & Status, Reports
    2. **Clients & Users**: Customers CRM, Registered Users (`role: USER` only), Leads, Affiliates, Partners / Resellers, GDPR Queue, KYC Queue
    3. **Orders & Services**: Orders, Create Order, Cancellation Requests, Abandoned Checkouts, Fulfillment Queue, Products, Create Product, Categories, Requirements, Add-ons, Bundles, Active Services, Service Transfers, Upgrades / Downgrades, Checkout Settings
    4. **Billing & Finance**: Invoices, Create Invoice, Subscriptions, Cash & Vault Ledger, Coupons, Discounts, Payment Transactions, Payment Links, Tax & Reconciliation
    5. **SMM Management** *(gated by `smm_panel`)*: Orders Queue, Service Manager, Categories, Providers & APIs, Import Services
    6. **SEO Management** *(gated by `seo_suite`)*: System Health, Tool Data Sources, Limits & Entitlements, Cache & Processing, Budgets/Queues/Usage, Request & Change Logs
    7. **Support & Helpdesk** *(gated by `support_helpdesk`)*: Support Tickets, Customer Inbox, Predefined Replies, Custom Ticket Fields, Custom Ticket Statuses, Knowledge Base
    8. **Communications & Content**: Email Templates, Mass Mail, Announcements, Bulk Notifications, Pages, Blog, Navigation Builder, Media Library
    9. **Integrations & API**: `A. Integrations` (10 category sub-pages w/ `Active` & `All Modules` tabs, SMM exempted), `B. App & Modules` (Master System Toggles), API Keys & Webhooks
    10. **System & Maintenance**: Platform Settings (11 engines), Staff & Departments, Roles & Privileges, Hiring & Applications, Audit Logs, System Logs, Security & Access, Backup & Recovery, System Updates, Workflows & Automation, Cron Jobs, Queue Manager, System & Provider Health, AI Copilot
  - **No Orphaned Pages**: Every existing page in Admin, User Dashboard, and Public Frontend **must** have a visible navigation link in its respective Sidebar / Navbar whenever its parent module is enabled in `B. App & Modules` (and be hidden when disabled).
  - Eliminate all **duplicate React `key={item.href}`** collisions (`/admin/integrations`, `/admin/api-keys`, `/admin/settings/auth`, `/admin/settings/invoicing`, `/admin/settings/notifications`, `/admin/announcements`, `/admin/logs`, `/admin/products/addons`).
  - Fix misplaced links (`Domains & Servers` and `Provisioning` pointing to `dataforseo`/`stripe`).
  - Fix `/admin/kb` redirect (point to `/admin/support/kb`, not `/admin/store/pages`).
  - Point Support Inbox directly to real `/admin/inbox` (remove mock `/admin/support/inbox`), and include `/admin/store`, `/admin/workspace-manager`, and `/admin/products/new`.

---

## 2. Integrations & App Modules (New Required Architecture)

Under **Integrations & API** in `AdminSidebar`, provide two top-level sub-pages:

### 2.1 `A. Integrations` (`/admin/integrations`, `/admin/integrations/category/[category]`, `/admin/integrations/[id]`) — **Central Integration Hub**
- **Single Source of Truth (SMM Providers Exempted)**: Every third-party credential in the platform lives **only** here (`db.integration` encrypted with AES-256-GCM, plus unified hub bridge to `db.paymentGateway`). **Exception**: SMM Panel providers (`db.smmProvider`) are **exempted** from `/admin/integrations` and managed directly inside **Admin → SMM Management → Providers** (`/admin/smm/providers`).
- **Distinct Icon per Integration**: Every card renders its own brand SVG via `<IntegrationIcon slug={provider} />` (fixes search icon overlapping `"S"` in `"Search integrations..."` with `pl-9`).
- **Category-Based Sub-Pages**:
  - `/admin/integrations` acts as the Hub Overview / Category Directory (with quick counts of active vs total integrations per category), and **every category has its own dedicated page** (`/admin/integrations/category/[category]`, e.g., `payment`, `seo`, `ai`, `auth`, `mail`, `sms`, `storage`, `captcha`, `analytics`, `updater`, `translation`) so each page shows **only** the integrations belonging to that category (e.g., Payment Integrations shows only payment providers, Auth shows only OAuth/SSO providers, AI shows only LLM providers, Mail shows only email providers).
  - **Two Sections / Tabs on Every Category Page**:
    1. **`Active`** tab: Displays **only** the currently enabled/active integrations in that category for quick inspection, status checks, and configuration.
    2. **`All Modules`** tab: Displays **all** available integrations/plugins in that category so admins can browse, enable, and configure additional integrations at any time.
- **Categories (11)**:
  1. `Payment Gateways` (`stripe`, `paypal`, `razorpay`, `payu`, `cashfree`, `coinpayments`, `bank_manual`)
  2. `SEO Data Providers` (`dataforseo`, `seranking`, `semrush`, `ahrefs`, `serper`, `mangools`)
  3. `AI / LLM Providers` (`openai`, `anthropic`, `gemini`, `openrouter`, `grok`, `mistral`)
  4. `OAuth & SSO` (`google`, `microsoft`, `github`)
  5. `Email / SMTP` (`smtp`, `sendgrid`, `mailgun`, `ses`, `mailchimp`)
  6. `SMS / OTP` (`twilio`, `vonage`)
  7. `Cloud Storage` (`local`, `r2`, `s3`, `ftp`)
  8. `Captcha / Bot Shield` (`turnstile`, `recaptcha`, `hcaptcha`)
  9. `Analytics & Search` (`gsc`, `ga4`)
  10. `Release & Updater` (`github` token for OTA updates)
  11. `Translation / Localization` (`google_translate` [Google Cloud Translation API], `deepl` [DeepL API], `azure_translator` [Azure AI Translator])
- **Detail Drawer / Page (`/admin/integrations/[id]`)**:
  - Loads masked config from `GET /api/admin/integrations?category=...&provider=...`.
  - Uses proper per-field state (`Record<string, string>` — fixing the `extraField1` shared-state bug).
  - Saves encrypted config via `PATCH /api/admin/integrations` (fixes wrong `POST /api/admin/settings` call).
  - Includes live **`Test Connection`** button (`POST /api/admin/integrations/test`) that performs a real upstream health check (e.g., Stripe `GET /v1/balance`, DataForSEO sandbox/user info, PerfectPanel `action=balance`, SMTP `verify()`).
  - Delete static stub pages `/admin/integrations/stripe` and `/admin/integrations/dataforseo` so `[id]` handles all providers uniformly.

### 2.2 `B. App & Modules` (`/admin/integrations/modules`) — **Module Toggle System**
- Backed by `AppModule` table (`GET/PATCH /api/admin/modules`).
- Allows enabling/disabling entire platform systems with one toggle + optional module settings:
  1. **`products_store`** — Public Services Storefront, Cart, Checkout & Agency Orders
  2. **`smm_panel`** — SMM Services, New Order & PerfectPanel Sync
  3. **`seo_suite`** — Client SEO Workspace, Free Tools, Site Audits & MCP Server
  4. **`support_helpdesk`** — Tickets, Unified Inbox, Canned Replies & Departments
  5. **`billing_wallet`** — Invoices, Wallet Top-ups, Subscriptions & Cash Vault
  6. **`affiliates_resellers`** — Affiliate Links, Payouts & Reseller API
  7. **`ai_copilot`** — Loon AI Copilot (Admin & User)
  8. **`blog_cms`** — Public Blog & CMS Pages
  9. **`knowledge_base`** — Public & Support Knowledge Base
  10. **`public_api`** — External REST / MCP API Access
- **Behavior**: Disabling a module immediately hides its nav links in `AdminSidebar`, `DashboardSidebar`, `Navbar`, `Footer`, and Command Palette, and returns `503 Module Disabled` on its routes/APIs. Each module also supports **Beta Access** (allowlisted users/plans), **Rollout Percentage** (`0–100%`), **Per-Plan Gating**, and **Module-Level Maintenance Mode**.

---

## 3. Domain-by-Domain Admin Screens (100% Prisma-Backed)

### 3.1 Overview, Analytics, Incidents & AI
- **`/admin` (Operations Overview)**: `GET /api/admin/overview` aggregating real Prisma `Invoice` (`PAID` revenue, `UNPAID`/`OVERDUE` receivables), `Order`, `SmmOrder`, `User`, and live `GET /api/health/readiness` + `Integration` status.
- **`/admin/reports` (`/admin/analytics` redirect)**: Real monthly revenue/order aggregations from `Invoice` & `Order` + working CSV download (`Content-Type: text/csv`).
- **`/admin/incidents`**: Real `Incident` model CRUD (create, update status, resolve).
- **`/admin/ai/copilot`**: Full **CopilotKit AI Copilot** management console (see `09-COPILOTKIT-AI-SPEC.md`): configure **AI display name** (default `"Loon"`, editable across Public/Dashboard/Admin), welcome message, quick-prompt chips, global & per-scope (`public` / `user` / `admin`) enable toggles, default provider/model dropdowns (from enabled `ai` integrations in Central Hub), `temperature`, `maxTokens`, editable `systemPrompt` per scope, daily token/USD quotas, tool allowlists, and `AiUsageLog` telemetry — with a link to Integration Hub for API keys.

### 3.2 Clients, Leads, Affiliates, KYC, GDPR & Staff
- **`/admin/customers` & `/admin/customers/leads`**: Real `Lead` CRUD (`GET/POST/PATCH /api/crm/leads`), stage transitions (`NEW -> CONTACTED -> QUALIFIED -> CONVERTED -> LOST`), and `"Convert to Client"` creating a `User` + welcome email.
- **`/admin/customers/registered` & `/admin/customers/registered/[id]`**:
  - List: `GET /api/admin/customers` — **strictly filters `role: "USER"`** so internal `ADMIN`/`STAFF` accounts never appear in the Customer Registered Users registry (staff live exclusively in `/admin/staff`). Displays `BalanceMovement` sum, `Order` count, `supportPin`, `trustScore`, `status`.
  - Detail `[id]` (**12-Tab Client 360**): Fetches `GET /api/admin/customers/[id]` (never hardcoded `MOCK_CLIENT`), with all 12 tabs: `Summary` (KPIs, Wallet Credit/Debit, Quick Actions, Login as Client w/ 6-digit Support PIN modal for `STAFF`), `Profile` (editable + persisted), `Users` (`SubAccount`s), `Contacts`, `Products/Services` (`ClientService`s), `Billable Items`, `Invoices` (history + Create Invoice), `Transactions` (`BalanceMovement` + `PaymentEvent`, fixing `+$${amount}` double-dollar typo), `Tickets`, `Emails`, `Notes` (staff notes + Add Note), and `Log` (`AuditLog` trail).
- **`/admin/affiliates` vs `/admin/customers/partners` (Separate Registries)**:
  - `/admin/affiliates`: Referral links, holding periods, commission payouts, and self-referral fraud checks (`AffiliatePartner`, `AffiliatePayout`, `ReferralOrder`).
  - `/admin/customers/partners`: Reseller wholesale pricing tiers, custom reseller pricing, and partner wallets.
- **`/admin/customers/kyc`**: Wired to `GET/PATCH /api/crm/kyc` (`KycDocument` + `User.kycStatus`).
- **`/admin/customers/gdpr`**: Wired to `GET/POST /api/crm/gdpr` + `gdpr_delete` worker (real user export & anonymization/deletion).
- **`/admin/staff` & `/admin/staff/roles`**: Wired to `GET/POST/PATCH /api/admin/staff` and `Role` / `RolePermission` matrix CRUD.

### 3.3 Products, Services, Orders, Billing & Checkout
- **`/admin/products`, `products/new`, `products/[id]`, `categories`, `addons`, `requirements`, `bundles`**:
  - All wired to Prisma `Product`, `ProductPackage`, `ProductAddon`, `ProductRequirement`, `ProductBundle`, `Category` via `/api/admin/products` (replacing `__wsAdminStore`).
  - Support **Product Visibility** (`PUBLIC`, `HIDDEN`, `DIRECT_LINK`) with one-click **Copy Direct Checkout Link** (`/checkout?product=...`) for custom quotes, plus **Product Bundles** (multi-product packages with bundle discounts).
  - Fix `custom_` vs `custom_req_` ID prefix mismatch in `products/[id]`, auto-clear other tiers when toggling `isPopular`, fix clipped `"Set Draft"` action button, and trigger Next.js `revalidatePath("/services")` + `revalidatePath("/services/[slug]")` on save so public storefront updates immediately.
- **`/admin/orders`, `orders/new`, `orders/[id]`, `orders/cancellations`, `orders/abandoned-checkouts`**:
  - All wired to Prisma `Order`, `OrderItem`, `OrderConversation`, `CancellationRequest`, `CartSession` (abandoned).
- **`/admin/fulfillment`** (*Department Work Execution Board*): Paid orders awaiting assignment, department-based queues, staff workload balancing, milestone task checklists, SLA deadlines, delivery submission, and customer QA approval.
- **`/admin/tasks`** (*Internal Tasks & Project Management*): Standalone internal project boards, tasks & subtasks, staff assignment, deadlines, internal comments, and staff time tracking (`InternalProject`, `InternalTask`, `TaskTimeLog`) independent of customer tickets.
- **`/admin/services`, `transfers`, `updowngrades`**: Wired to `ClientService` with real proration calculation, **trial management** (`trialEndsAt`), and **usage/overage billing** rules.
- **`/admin/checkout` & `/admin/payment-gateways`**:
  - Manages checkout UX settings (guest checkout, tax display, invoice auto-generation) and gateway enablement/fees/min-max/country rules (`db.paymentGateway`), **without** duplicate API key/secret fields (links to Integration Hub).
  - Fix custom gateway `.zip` upload to send `multipart/form-data` (verified by `ADMIN`, no unsafe `vm` execution).
- **`/admin/billing/invoices`, `invoices/new`, `subscriptions`, `cash`, `approvals`, `coupons`, `discounts`, `payments/*`**:
  - All wired to Prisma `Invoice`, `InvoiceItem`, `ClientService`, `CashVault`, `Coupon`, `PaymentEvent`.
  - **Financial Approval & Dual-Authorization Queue (`/admin/billing/approvals`)**: Configurable thresholds for refunds, expenses, and manual wallet/ledger adjustments (`FinancialApprovalRequest`) requiring dual authorization / `ADMIN` / `Finance Manager` sign-off and recording an immutable `AuditLog` + `CashVault` entry.

### 3.4 SMM Manager (`/admin/smm/*`) & SEO Suite (`/admin/seo/*`)
- **`/admin/smm/*`**:
  - `orders`: Real `SmmOrder` table + `Retry Dispatch` / `Sync Status` / `Refund` actions via `perfectpanel.ts`.
  - `services` & `categories`: Real `SmmService` CRUD + bulk margin update.
  - `providers`: Manages SMM Providers directly (`SmmProvider`: name, base URL, encrypted `apiKeyEnc`, default markup %) — **exempted from Central Integration Hub** — plus live `Test Balance` (`action=balance`).
  - `import`: Fetches live catalog from PerfectPanel `action=services`, previews margin markup, and bulk-upserts into `SmmService`.
- **`/admin/seo/*` (6 Dedicated SEO Management Pages — Zero Duplicate API Keys)**:
  - *Credentials*: Master SEO & AI keys live **only** in Central Integration Hub (`/admin/integrations/category/seo` & `ai`); customer per-project GSC/GA4/Shopify/Embeds live in User Dashboard.
  - **`/admin/seo/data-sources`** (*Tool Data Sources & Advertising Metrics*): Capability-based waterfall priority lists (`Keyword Research`, `SERP & Rank Tracking`, `Backlinks`, `Local SEO Maps`, `On-Page/Lighthouse`, `AI Visibility`) + toggles for **Clickstream-refined volumes** (`2×` credit multiplier), **CPC**, **Paid Competition**, and **Ad Spend Estimates**.
  - **`/admin/seo/limits`** (*Guest Access, Plans, Entitlements, Subscriptions & Customer Access*): Public `/tools` guest rate limits; per-`ProductPackage` tier matrix (`Free`, `Standard`, `Growth`, `Enterprise`: monthly credit allowance auto-reset on `ClientService` renewal, max projects, max crawl pages `50`–`10,000`, max tracked keywords, allowed rank schedules, feature gates for `Prompt Research`, `Prompt Explorer`, `Render JS`, `Lighthouse`, `Clickstream`, `MCP`); plus per-user/project **Customer Access Overrides** (bonus credits, custom limits, suspend).
  - **`/admin/seo/cache`** (*Result Processing & Cache*): `SeoResultCache` TTL per feature, live **Cache Hit Rate %**, **Estimated USD Saved**, **Purge Expired** & **Purge by Domain/Feature**.
  - **`/admin/seo/budgets`** (*Budgets, Queues & Usage/Costs*): `SeoProviderBudget` daily/monthly USD caps (`80%` alert + `100%` circuit breaker), `JobQueue` monitor (`seo_audit`, `seo.rank_check`, `seo.prompt_run` with Retry/Cancel/Run Now), and **Usage & Costs** analytics (`Spend by Feature`, `Spend by Provider`, `Top Spending Customers/Projects`, `Revenue vs API Cost Margin`).
  - **`/admin/seo/health`** (*System Health*): Live provider latency (`ms`), `200` vs `429`/`5xx` error rates, crawler health, last successful check.
  - **`/admin/seo/logs`** (*Request Logs & Change History*): Filterable `SeoRequestLog` (timestamp, user, project, feature, provider, cacheHit, statusCode, latencyMs, costUsd) + immutable `AuditLog` change history for admin SEO config edits.

### 3.5 Support, CMS, Automation, Settings, Backups & Updates
- **`/admin/inbox`**: Real `GET/POST/PATCH /api/admin/inbox` (`Lead` + `Ticket` unified view).
- **`/admin/support/{tickets,kb,canned,fields,statuses,bulk-notifications}`**: Wired to Prisma `Ticket`, `KnowledgeBase`, `PredefinedReply`, `Setting`, `Notification`.
- **`/admin/store`, `store/pages`, `blog`, `navigation`, `media`**: Wired to `Setting`, `Page`, `BlogPost`, `NavigationItem`, `Media` + `storage.ts` (real file uploads).
- **`/admin/automations`** (*Workflow Automation Engine*): Trigger → Condition → Delay → Action rule builder (`WorkflowRule`, `WorkflowRun`) automating order status transitions, invoice reminders, lead follow-ups, subscription renewals, and support ticket escalations via `JobQueue`.
- **`/admin/cron` & `/admin/queues`**: Dedicated scheduled cron registry and `JobQueue` monitor (pending, running, failed, dead-letter, manual retry/replay).
- **`/admin/audit-logs` & `/admin/logs` (Single Audit Engine, Filtered Views)**:
  - `/admin/audit-logs`: `AuditLog` filtered for staff activity, impersonation, role changes, financial approvals, and security events.
  - `/admin/logs`: System, email, and webhook delivery logs.
- **`/admin/health`**: Wired to `GET /api/health/readiness` (real DB, storage, queue, and integration status).
- **`/admin/settings/*`**: Remove all plaintext credential fields (`auth` secrets, `notifications` SMTP/API keys, `security` Turnstile secret, `developer` Master API key); keep only non-secret operational settings, protected by `requireAuth(["ADMIN"])` and strict section allowlist (no path traversal).
  - **Localization & Currency (`/admin/settings/localization`)**:
    - **Currencies (`Currency`) & Default Fallback**: Add, edit, enable/disable, and remove any ISO-4217 currency (no fixed 3–4 limit), set the site **Default Currency** (e.g., `USD`), and use the **Sync Exchange Rates** button + scheduled `currency.sync` cron job (plus optional manual rate lock).
    - **Languages, Auto Importer (`Language`) & Auto Geo-IP Detection**: Enable/disable any language, set the site **Default Language** (e.g., `en`), toggle **Auto IP / Geo-Location Detection** (resolves visitor's currency & language from IP/Geo headers + `Accept-Language` when enabled in DB, falling back to site defaults if unavailable, and always overridden by a user's saved cookie/profile preference), and run the **Auto Language Importer** via Central Hub `translation` integrations (`Google Cloud Translation`, `DeepL`, or `Azure Translator`).
- **`/admin/maintenance/backups` & `updates`**: Protected by `requireAuth(["ADMIN"])`, fix SQLite `dev.db` reference in scheduled backups to use MySQL `dumpDatabaseToSql()`, implement real DB restore, fix path traversal & command injection in `updates/upload`, and pull GitHub/S3 tokens from Central Integration Hub.
