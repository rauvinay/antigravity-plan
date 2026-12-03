# 05 — Database & API Architecture Specification

> **Goal**: Define the complete production MySQL/Prisma schema, API contracts, RBAC/Auth/Crypto security architecture, PerfectPanel v2 & OpenSEO integration designs, and the exact replacement mapping for all legacy mock data.

---

## 1. Prisma Schema Additions & Updates (`prisma/schema.prisma`)

Keep all 62 existing models and 31 enums, and add/update the following for 100% live persistence:

### 1.1 New Models
1. **`AppModule` (`app_modules`)**:
   - `id` (CUID), `key` (unique: `"products_store"`, `"smm_panel"`, `"seo_suite"`, `"support_helpdesk"`, `"billing_wallet"`, `"affiliates_resellers"`, `"ai_copilot"`, `"blog_cms"`, `"knowledge_base"`, `"public_api"`), `name`, `description`, `enabled` (`Boolean @default(true)`), `configJson` (`Json?`), `sortOrder`, `updatedAt`.
2. **`CartItem` (`cart_items`)**:
   - `id`, `sessionToken` (guest cart cookie) / `userId?`, `productId`, `packageId`, `billingCycle`, `addonIds` (`Json?`), `quantity`, `requirementsJson` (`Json?`), `expiresAt`, `createdAt`.
3. **`PasswordResetToken` (`password_reset_tokens`)**:
   - `id`, `userId`, `tokenHash` (unique SHA-256), `expiresAt`, `usedAt?`, `createdAt`.
4. **`SubAccount` (`sub_accounts`)** & **`AffiliatePartner` / `AffiliatePayout` / `ReferralOrder`**:
   - Replace in-memory `SUB_ACCOUNTS_STORE` and `AFFILIATES_STORE` / `PAYOUTS_STORE` with real relational tables linked to `User`.
5. **`Incident` (`incidents`)**, **`SiteEditRequest` (`site_edit_requests`)**, **`CancellationRequest` (`cancellation_requests`)**, **`OrderConversation` (`order_conversations`)**, **`SeoMcpToken` (`seo_mcp_tokens`)**, **`UserIntegration` (`user_integrations`)**:
   - Replace remaining local-state / `__wsAdminStore` entities with real MySQL tables.
6. **`AiConversation` (`ai_conversations`)**, **`AiMessage` (`ai_messages`)**, **`AiUsageLog` (`ai_usage_logs`)**:
   - Persist CopilotKit chat threads, tool calls/results, and per-user/IP token & USD cost quotas (full Prisma definitions in `09-COPILOTKIT-AI-SPEC.md`).
7. **Hidden Products & Bundles (`Product.visibility`, `ProductBundle`, `ProductBundleItem`)**:
   - Add `ProductVisibility` enum (`PUBLIC`, `HIDDEN`, `DIRECT_LINK`) and `visibility` field on `Product` (plus `directOrderToken?` if needed), and `ProductBundle` / `ProductBundleItem` models for multi-product bundles with `BigInt` / `Decimal` discount rules.
   - **Decimal-Safe Money & Exchange-Rate Snapshot Rule**: All financial calculations (orders, invoices, wallet debits/credits, taxes, coupons, proration, currency conversion) must use integer `BigInt` cents or `Decimal` — never JavaScript floating-point math. Store `exchangeRateToUsd` (`Decimal(14, 6)`) directly on every `Order` and `Invoice` at creation time.
8. **OpenSEO Suite Extensions (`SeoPlanEntitlement`, `SeoUserCreditBalance`, `SeoReportTemplate`, `SeoRequestLog`, `SeoProjectIntegration`)**:
   - `SeoPlanEntitlement`: Links `ProductPackage` (and `"FREE"`) to monthly credit allowance (`Decimal`), max projects, max crawl pages, max tracked keywords, allowed rank schedules, and feature flags (`promptResearch`, `promptExplorer`, `renderJs`, `lighthouse`, `clickstream`, `mcp`).
   - `SeoUserCreditBalance`: Tracks monthly remaining SEO credits, top-up credits, auto-reload settings, and cycle reset date per user.
   - `SeoReportTemplate`: Custom report templates (`name`, `whenToUse`, `instructions`, `accentColor`).
   - `SeoRequestLog`: Per-call telemetry (`userId`, `projectId`, `feature`, `provider`, `cacheHit`, `statusCode`, `latencyMs`, `costUsd`, `createdAt`).
   - `SeoProjectIntegration`: Per-project `GSC`, `GA4`, `Shopify` crawler bypass, and read-only `Embed` share token.
9. **Workflow Engine, Internal Tasks, Financial Approvals & Feature Flags**:
   - `WorkflowRule` & `WorkflowRun`: Trigger/condition/delay/action rules executed asynchronously via `JobQueue`.
   - `InternalProject`, `InternalTask`, `TaskTimeLog`: Internal project boards, tasks/subtasks, staff assignments, and time tracking.
   - `FinancialApprovalRequest`: Dual-authorization queue for refunds, expenses, and manual ledger adjustments (`requestedBy`, `approvedBy`, `amountCents`, `status`, `reason`).
   - Extend `AppModule` with `betaOnly`, `rolloutPercent` (`0–100`), `maintenanceMode`, and `ClientService` with `trialEndsAt`.
10. **Dynamic Localization (`Language`) & Auto-Sync Currencies**:
    - `Language` (`languages`): `code` (unique, e.g., `"en"`, `"es"`, `"ar"`), `name`, `nativeName`, `rtl` (`Boolean`), `enabled` (`Boolean`), `isDefault` (`Boolean`), `translationsJson` (`Json`), `updatedAt`.
    - Register `currency.sync` in `cron/tick.ts` to auto-refresh `Currency.exchangeRateToUsd` for all non-locked currencies, and expose `GET /api/localization/public` returning enabled `Currency` + `Language` lists plus **resolved visitor defaults** (`saved cookie/user preference` → `Geo-IP country + Accept-Language match if enabled` → `Admin default language & currency`).

---

## 2. Security, Auth & RBAC Architecture

### 2.1 Middleware (`src/middleware.ts`) & Route Guards
- **Never** mark `/api/admin*` as public.
- Every API route **must** call `requireAuth()` (or `requirePermission(module, action)` from `src/server/auth/rbac.ts`), except explicitly public routes (`/api/auth/login|register|forgot-password|reset-password|oauth/*`, `/api/services` GET, `/api/modules/public` GET, `/api/crm/leads` POST, `/api/payments/webhook/[gateway]` POST, `/api/health*`, `/api/install/*` when unlocked).
- **`session.ts` Fix**: `validateSession()` must reject `user.status !== "ACTIVE"` (blocking both `SUSPENDED` **and** `BANNED`).
- **`oauth.ts` Fix**: Require `verified === true` email from Google/Microsoft/GitHub before auto-linking to an existing `User` account.
- **Turnstile / reCAPTCHA**: Verify captcha tokens server-side in `/api/auth/login` and `/api/auth/register` whenever a `captcha` provider is enabled in `db.integration`.
- **Impersonation**: `POST /api/admin/impersonate` requires `ADMIN` session + valid `User.supportPin` (or admin re-auth), records `impersonatedByAdminId` in `Session` table, and writes an `AuditLog`.

### 2.2 Crypto & Central Vault (`src/server/crypto.ts`, `src/server/integrations/vault.ts`)
- AES-256-GCM (`iv:authTag:ciphertext`) using `ENCRYPTION_KEY`.
- **Strict Centralization**: All secret fields (`apiKey`, `secretKey`, `clientSecret`, `webhookSecret`, `smtpPass`, `token`) are stored **only** in `Integration.configEnc`, `PaymentGateway.configEnc`, or `SmmProvider.apiKeyEnc`, and always returned masked (`••••1234`) to the client.

---

## 3. Complete API Endpoint Matrix

### 3.1 Auth & User (`/api/auth/*`, `/api/user/*`)
- `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/logout`, `GET /api/auth/me`
- `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` *(New)*
- `GET/POST /api/auth/2fa`, `GET /api/auth/oauth/[provider]`, `GET /api/auth/oauth/[provider]/callback`
- `GET /api/user/overview`, `PATCH /api/user/profile`, `POST /api/user/change-password`, `GET/DELETE /api/user/sessions`, `GET/POST/DELETE /api/user/api-keys`, `GET /api/user/notifications`, `PATCH /api/user/notifications/read`, `GET/POST/PATCH/DELETE /api/user/sub-accounts` *(Auth required!)*, `GET/POST /api/user/website`, `GET/POST/DELETE /api/user/integrations`

### 3.2 Storefront, Cart, Orders & Payments
- `GET /api/modules/public` *(New — returns enabled module keys)*
- `GET /api/navigation` *(New — returns `NavigationItem` + `Setting` for Navbar/Footer)*
- `GET /api/services`, `GET /api/services/[slug]` *(DB-backed `Product` + packages + addons + requirements)*
- `GET/POST/PATCH/DELETE /api/cart` *(New)*, `POST /api/coupons/validate` *(New)*
- `GET/POST /api/orders`, `GET/PATCH /api/orders/[id]` *(remove `__wsAdminStore` fallback)*, `GET/POST /api/orders/[id]/conversations` *(Auth + ownership)*, `GET/POST /api/orders/[id]/requirements` *(Auth + ownership)*, `POST /api/orders/[id]/cancel-request` *(New)*
- `GET /api/invoices`, `GET /api/invoices/[id]`, `GET /api/user/wallet`
- `GET/PATCH /api/payments/gateways`
- `POST /api/payments/checkout`: **Wire directly to `getPaymentGateway(slug).initiatePayment()`** in `src/server/payments/registry.ts`; wrap wallet debit in `db.$transaction` with atomic balance check to prevent double-spend.
- `POST /api/payments/webhook/[gateway]`: **Mandatory signature verification** via `getPaymentGateway(slug).verifyWebhook()` (reject missing signature headers with `401`; implement real PayPal signature verification API call; extract `invoiceId` for Cashfree).

### 3.3 SMM Panel (`/api/smm/*` — PerfectPanel API v2)
- Base protocol (`src/server/smm/perfectpanel.ts`): `POST` `application/x-www-form-urlencoded` to `provider.apiUrl` with `key` + `action`:
  - `action=services` -> syncs `SmmService` catalog
  - `action=balance` -> updates `SmmProvider.balanceUsd`
  - `action=add` (`service`, `link`, `quantity`, optional `runs`, `interval`) -> returns `{ order: externalOrderId }`
  - `action=status` (`order` or comma-separated `orders`) -> returns `{ charge, start_count, status, remains, currency }`
  - `action=refill` (`order` / `orders`) & `action=cancel` (`orders`)
- **Required Fixes**:
  - Add `8s–15s` `AbortController` timeout to `callPerfectPanel()`.
  - Wrap `POST /api/smm/orders` wallet balance check + debit inside `db.$transaction`.
  - Register `"smm_dispatch"` handler in `src/server/cron/tick.ts` (and optionally dispatch immediately on order creation) so `createOrder()` actually sends orders to PerfectPanel.
  - In `syncOrders()`, automatically credit pro-rata/full wallet refund via `BalanceMovement` when status transitions to `CANCELLED`, `REFUNDED`, or `PARTIAL`.

### 3.4 SEO Suite (`/api/seo/*` — OpenSEO Architecture)
- Implement **all** endpoints called by the 16 SEO Workspace pages:
  - `GET /api/seo/overview`, `GET /api/seo/domain`, `GET/POST/DELETE /api/seo/saved-keywords`, `GET/POST /api/seo/ranks`, `POST /api/seo/ranks/check`, `GET/POST /api/seo/audit` (alias/unify `site-audit`), `GET /api/seo/backlinks`, `GET/POST /api/seo/local-seo`, `GET /api/seo/gsc`, `POST /api/seo/prompt-research`, `GET /api/seo/prompt-explorer`, `GET/POST /api/seo/prompt-tracking`, `GET/POST /api/seo/reports`, `GET/PUT /api/seo/context`, `GET/POST /api/seo/agent-setup`, `GET/PATCH/DELETE /api/seo/projects/[id]`, `POST /api/seo/ai-generate`.
- **Wire `querySeoWaterfall()`** (`src/server/seo/providers.ts`) into `/api/seo/research`, `/domain`, `/backlinks`, `/ranks/check` (removing `buildFallbackResearch` all-zeros stub), add 15s HTTP timeouts, and make budget spend updates atomic.
- **Implement `"seo_audit"` Worker**: Real HTTP crawler (`fetch` + HTML parser extracting title, meta, H1, wordCount, images, statusCode, responseMs) populating `SeoAuditPage` and `SeoAuditIssue`.
- **Secure `/api/seo/mcp/[projectId]`**: Validate `Authorization: Bearer <token>` against hashed `SeoMcpToken` in DB bound to `projectId` (never accept arbitrary non-empty Bearer strings).

### 3.5 Admin & System (`/api/admin/*`, `/api/crm/*`, `/api/cron/*`)
- **Protect ALL 32+ `/api/admin/*` routes** with `requireAuth(["ADMIN", "STAFF"])` + `requirePermission(module, action)`.
- **New/Updated Admin Endpoints**:
  - `GET/PATCH /api/admin/modules` (App & Modules toggle system)
  - `POST /api/admin/integrations/test` (live upstream credential tests)
  - `GET /api/admin/overview`, `customers`, `customers/[id]`, `orders`, `products`, `services`, `billing`, `commerce`, `logs`, `incidents` -> 100% Prisma queries (delete `src/server/admin-store.ts`).
- **Worker & Cron (`cron/tick.ts` & `worker.ts`)**:
  - Register handlers for `mail.send`, `sms.send`, `smm.sync`, `smm_dispatch`, `seo_audit`, `seo.prompt_run`, and `gdpr_delete`.
  - Add stale-lock reaper (`status = 'RUNNING' AND lockedAt < NOW() - INTERVAL 10 MINUTE`) in `worker.ts`.
  - Require `CRON_SECRET` in production on `/api/cron/tick`.
- **Backups & Updates Security**:
  - Remove `.env` secret files from downloadable backup ZIPs (or encrypt archives); use `dumpDatabaseToSql()` in scheduled backups; implement real restore.
  - Sanitize filenames (`path.basename`) and replace `execSync` shell interpolation in `/api/admin/updates/upload` with safe Node extraction (`unzipper` / `tar` library) + Ed25519 signature verification.

---

## 4. Legacy Mock Data Replacement Map

| Legacy Mock Source | Replacement |
| :--- | :--- |
| `src/server/admin-store.ts` (`__wsAdminStore`) | Prisma models (`Order`, `Product`, `Invoice`, `CashVault`, `PaymentEvent`, `Coupon`, `ClientService`) |
| `src/app/(portal)/dashboard/_data/portal-store.ts` (`localStorage`) | `/api/user/*`, `/api/orders`, `/api/invoices`, `/api/smm/*`, `/api/crm/tickets` |
| `src/data/services.ts` (14 static services) & `services/[slug]` `SERVICES_CATALOG` | Prisma `Product`, `ProductPackage`, `ProductAddon`, `ProductRequirement`, `Category`, `Currency` (seeded via `prisma/seed.ts`) |
| `src/lib/blog-data.ts` (5 static articles) | Prisma `BlogPost` |
| `src/app/(marketing)/kb/page.tsx` static links | Prisma `KnowledgeBase` |
| `src/app/api/user/sub-accounts/route.ts` `SUB_ACCOUNTS_STORE` | Prisma `SubAccount` + auth check |
| `src/app/api/affiliates/route.ts` `AFFILIATES_STORE` | Prisma `AffiliatePartner`, `AffiliatePayout`, `ReferralOrder` + auth check |
| `seo-client.ts` `DEMO_*` fallbacks & `seo/research` `buildFallbackResearch` | Live `/api/seo/*` endpoints + `querySeoWaterfall()` |
| `AdminShell` hardcoded Loon reply & `AdminTopbar` hardcoded counts | `POST /api/copilotkit` & `GET /api/admin/overview` |
