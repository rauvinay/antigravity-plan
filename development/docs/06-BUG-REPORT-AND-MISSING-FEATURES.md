# 06 — Complete Bug Report, Security Audit & Missing Features

> **Scope**: Every critical security flaw, broken route, dead control, UI/visual defect, state/database mismatch, and missing production feature observed across the source code and live deployment (`http://localhost:3100`).

---

## 1. Critical Security Vulnerabilities (Fix Immediately)

| # | Location | Vulnerability | Required Fix |
| :--- | :--- | :--- | :--- |
| **S1** | `src/app/api/admin/*` (28+ routes) + `src/middleware.ts` | `/api/admin` is in `PUBLIC_PATHS`; **no auth check** on `/api/admin/settings`, `billing`, `commerce`, `impersonate`, `inbox`, `overview`, `orders*`, `products`, `services`, ALL 8 `/api/admin/backups/*` routes, and ALL 9 `/api/admin/updates/*` routes. Exposes DB dumps, `.env` secrets, GitHub tokens, and admin mutations. | Remove `/api/admin` from `PUBLIC_PATHS`; enforce `requireAuth(["ADMIN", "STAFF"])` + granular `requirePermission()` on every admin route. |
| **S2** | `src/app/api/admin/updates/upload/route.ts` | Unauthenticated file upload with **path traversal** (`path.join(stagingDir, file.name)`) and **shell command injection** (`execSync` interpolating `packagePath`). | Require `ADMIN` auth, sanitize filename with `path.basename`, extract via Node library (`unzipper`/`tar`) without shell, verify Ed25519 signature. |
| **S3** | `src/app/api/admin/settings/route.ts` | Unauthenticated `GET/POST/PATCH` + `section` param allows `../` path traversal when writing `storage/settings-${sec}.json`. | Require `ADMIN` auth, validate `section` against strict enum allowlist, store only in `db.setting`. |
| **S4** | `src/app/api/payments/webhook/[gateway]/route.ts` | Sending a POST **without** `x-webhook-signature` bypasses HMAC verification and marks any `invoiceId` as `PAID`. Also, `registry.ts` PayPal `verifyWebhook` only checks header existence, not cryptographic signature. | Reject missing signatures with `401`; route all gateways through `registry.ts` `verifyWebhook()` with real cryptographic/API verification. |
| **S5** | `src/app/api/seo/mcp/[projectId]/route.ts` | Sending any dummy `Authorization: Bearer anything` header bypasses both authentication and project ownership checks. | Validate Bearer token against SHA-256 hashed `SeoMcpToken` bound to `projectId`. |
| **S6** | `src/app/api/orders/[id]/conversations`, `requirements`, `/api/user/sub-accounts`, `/api/affiliates` | **Zero authentication** (`sub-accounts` imports `getSessionFromCookies` but never calls it). Exposes reseller keys and allows spoofing `ADMIN` order messages & approving requirements/payouts. | Enforce `requireAuth()` + ownership/role checks on every method. |
| **S7** | `src/app/api/orders/[id]/route.ts` | `GET` fallback to `getAdminStore()` skips `userId` ownership check. | Delete `admin-store.ts` fallback; query Prisma with strict `userId` / `ADMIN` check. |
| **S8** | `src/app/api/auth/oauth/[provider]/callback/route.ts` | Auto-links existing `User` by email without guaranteeing provider email is verified (account takeover risk). | Require verified email flag from provider before linking. |
| **S9** | `src/server/auth/session.ts` | `validateSession()` only blocks `SUSPENDED`, allowing `BANNED` users to stay authenticated. | Reject any `user.status !== "ACTIVE"`. |
| **S10** | `src/app/api/payments/checkout`, `api/smm/orders`, `api/orders` | Wallet balance & coupon `maxUses` checks happen outside `$transaction` (race condition / double-spend). | Wrap balance check + debit and coupon increment inside `db.$transaction` with atomic conditional update. |
| **S11** | `src/app/api/admin/backups/create` & `schedules/run` | Copies plaintext `.env` / `.env.local` (all secrets) into downloadable backup ZIPs; scheduled backup still looks for SQLite `dev.db` instead of MySQL. | Exclude `.env` from unencrypted archives (or encrypt); use `dumpDatabaseToSql()` in scheduled backups. |
| **S12** | `src/server/payments/registry.ts` | `loadZipPaymentModule` uses Node `vm.runInNewContext` (not a security sandbox) with no Zip64/zip-bomb guard. | Remove arbitrary runtime JS ZIP execution or isolate in a separate worker/signed-plugin model. |

---

## 2. Broken Routes, Dead Wiring & Functional Bugs

### 2.1 Public Frontend
- **Broken `/checkout` 404**: `services/[slug]/page.tsx` links to `/checkout?service=...&plan=...`, which does not exist.
- **Conflicting Service Catalogs**: `Navbar`/`Footer`/`sitemap` link to `/services/*` routes that hit a stale 6-item `SERVICES_CATALOG` (`$399–$999`) or a `$699` fallback, bypassing the 14 canonical services in `src/data/services.ts` (`$49–$299/mo`) and their top-level URLs.
- **Copy Mismatch**: Announcement bar, Footer, `about`, `press`, `login`, `talk-to-an-expert` say `"Thirteen services"` / `"13+"`, while hero and services say `"14"`.
- **Dropped Query Params**: `/register` drops `?service=&tier=&billing=`; `/login` drops `?redirect=`; `/talk-to-an-expert` drops `?service=&tier=&ref=`; `/contact` drops `?topic=&role=` (and lacks `Careers` option).
- **Dead Auth/Consent Controls**: OAuth buttons on `/login` & `/register` show static `ssoNotice` instead of calling `/api/auth/oauth/[provider]`; Captcha Shield is a fake checkbox; Forgot Password shows static `/help` notice; `/kb` search is non-functional and all 13 links go to `/help`; `/legal` links to `/privacy#gdpr` (missing anchor); `/cookie-settings` never persists preferences.

### 2.2 User Dashboard (`/dashboard/*`)
- **100% Disconnected from Backend**: `portal-store.ts` (`localStorage`) powers `/dashboard`, `plans`, `orders`, `invoices`, `billing/[id]`, `add-funds`, `smm/*`, `support`, `profile`—never calling existing Prisma APIs.
- **Topbar & Shell Bugs**: Hardcodes `"Jordan Davis"` / `"jordan@example.com"` / `"$248.50"` / PIN `"489210"`; `Sign out` never calls `POST /api/auth/logout`; `"Download Personal Data"` triggers `alert()`; all 7 `?tab=` links fail because `profile/page.tsx` ignores `useSearchParams()`; sidebar active state breaks on 7 redirected links; `DashboardShell` project switcher never calls `/api/seo/projects`.
- **Order Detail (`orders/[id]`)**: Seeded ID mismatch (`ord_1042` vs `ord_1001`) causes `404` on requirements/conversations; unknown IDs render a fake `"Managed Growth Service"` fallback; cancellation calls broken/unauthenticated `PATCH /api/admin/orders`.
- **Profile (`profile/page.tsx`)**: `"Copy & Close"` API key button does not copy; `address`/`billingEmail`/`taxId`/`emailPrefs` don't persist; `handleChangePassword` ignores `currentPassword`; `2fa` masks `401`/errors as success; `Delete Account` is a fake `setTimeout` + `alert()`.
- **SEO Workspace (`seo/workspace/*`)**: **All 16 pages** call `/api/seo/*` endpoints that return `404` (`overview`, `domain`, `keywords`, `saved-keywords`, `ranks`, `site-audit`, `backlinks`, `local-seo`, `gsc`, `prompt-research`, `prompt-explorer`, `prompt-tracking`, `reports`, `context`, `agent-setup`, `projects/current`) and fall back to `DEMO_*` data; `agent-setup` displays wrong MCP URL (`/api/seo-mcp/...` instead of `/api/seo/mcp/...`).
- **`/api/seo/research` Stub**: Ignores `querySeoWaterfall()` and always returns `0`s (`buildFallbackResearch`).

### 2.3 Admin Panel & Workers
- **Duplicate React Keys (Live Console Errors)**: `AdminSidebar.tsx` renders duplicate `href` keys (`/admin/integrations`, `/admin/api-keys`, `/admin/settings/auth`, `/admin/settings/invoicing`, `/admin/settings/notifications`, `/admin/announcements`, `/admin/logs`, `/admin/products/addons`).
- **Live UI/Visual Bugs**:
  - `/admin/integrations`: Search magnifying glass icon overlaps `"S"` in `"Search integrations..."`.
  - `/admin/products`: `"Set Draft"` button clipped at right edge at `1440px`.
  - `/admin` at `1440x900`: Sidebar collapsed behind hamburger menu (inconsistent with `/dashboard` docked `244px` rail).
  - `/admin/customers/registered/[id]`: `+$${row.amount}` double-dollar typo; `MOCK_CLIENT` ignores `[id]`.
- **Broken Integrations & Duplicate Credentials**: `/admin/integrations/[id]` posts to `/api/admin/settings` instead of `/api/admin/integrations` and binds all custom fields to a single `extraField1` state; duplicate plaintext credential forms exist in `settings/*`, `checkout`, `seo/api`, `smm/providers`, `backups`, `updates`.
- **Wrong Redirects & Missing Links**: `/admin/kb` redirects to `/admin/store/pages`; `AdminSidebar` points to mock `/admin/support/inbox` instead of real `/admin/inbox`, and omits `/admin/smm/*` and `/admin/seo/*`.
- **Dead Queue Handlers (`cron/tick.ts`)**: `smm_dispatch`, `seo_audit`, and `gdpr_delete` jobs are marked `DEAD` on cron tick because no handlers are registered; `syncOrders()` does not refund wallet on cancelled/partial SMM orders.
- **Unused RBAC**: `src/server/auth/rbac.ts` (`hasPermission`) is never called by any API route.

---

## 3. Missing Production Features Checklist

1. **Separate `development/` & `production/` workflow** with automated promote/build script.
2. **Central Integration Hub** (`/admin/integrations`) with distinct provider icons, live `Test Connection`, and zero duplicate credential fields anywhere else.
3. **App & Modules Toggle System** (`/admin/integrations/modules`) gating all modules across Frontend, User Dashboard, Admin Panel, and APIs.
4. **Real Cart (`/cart`) & Direct Checkout (`/checkout`)** linked seamlessly to User Dashboard & DB `Product`s.
5. **Password Reset Flow** (`/forgot-password`, `/reset-password`, `PasswordResetToken`).
6. **Live Payment Gateway Execution** (wiring `checkout` + `webhook` to `payments/registry.ts`).
7. **Live PerfectPanel v2 Dispatch & Auto-Refund** (`smm_dispatch` + `syncOrders` refunds).
8. **Live OpenSEO Suite** (all 16 workspace endpoints, real HTTP site crawler, GSC/GA4 OAuth sync, authenticated MCP server).
9. **Real GDPR Erasure, DB Restore, & Sub-Account Login/RBAC**.
