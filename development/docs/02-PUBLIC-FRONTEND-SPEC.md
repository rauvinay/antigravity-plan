# 02 — Public Frontend Specification

> **Core Mandate**: Every public page, navigation link, footer column, service/product page, pricing table, blog post, KB article, cart, and checkout flow must be **100% database-driven** and **linked to the User Dashboard & Admin Panel**, while preserving the exact visual layout and design tokens from `01-EXACT-UI-UX-DESIGN-SYSTEM.md`.

---

## 1. Global Marketing Chrome (`MarketingLayout`)

### 1.1 Top Announcement Bar
- **Visual**: Full-width `bg-[var(--ws-dark-surface)]` (`#0a091c`), white text, badge `"READY TO GROW"`, dynamic copy from `Setting("site_announcement")` (fixing the `"Thirteen"` vs `"14"` mismatch), CTA pill linking to `/talk-to-an-expert?ref=banner`.

### 1.2 Sticky Glass-Pill Navbar (`Navbar.tsx`)
- **Visual**: `sticky top-3 z-50`, `.glass-pill`, `max-w-7xl`, height `~76px`.
- **Dynamic Navigation (`NavigationItem` table)**:
  - Brand mark `W` + site name from `Setting("brand_name")`.
  - `Services` Mega-Menu: Dynamically grouped by active `Category` (`Presence`, `Promote`, `Analytics`) and active `Product` rows (`status: ACTIVE`). Every item links to its canonical `/services/[slug]` route (eliminating the broken/mismatched `/services/cro`, `/services/linkedin-ads`, etc. vs top-level route split). Dark `"All Channels"` card links to `/services`.
  - `Pricing` (`/pricing`), `Free Tools` (`/tools` — gated by `seo_suite` module), `Blog` (`/blog` — gated by `blog_cms` module), `Company` dropdown (dynamic `NavigationItem` items: About, Careers, Press, Help, Contact).
- **Session-Aware Auth Controls (Required Update)**:
  - Fetch/receive current session (`GET /api/auth/me` or SSR layout prop):
    - **Logged Out**: `Sign in` (`/login`) + `Talk to an Expert` (`/talk-to-an-expert?ref=nav`).
    - **Logged In (`USER`)**: **Cart icon** (badge with item count if > 0, links to `/cart`) + **`Dashboard`** button (`/dashboard`) + user avatar dropdown (`Dashboard`, `Orders`, `Sign out`).
    - **Logged In (`ADMIN` / `STAFF`)**: **`Admin Console`** (`/admin`) + **`Dashboard`** (`/dashboard`) + user avatar dropdown.
- **Mobile Drawer**: Accordion menus + quick links + session-aware CTA.

### 1.3 Footer (`Footer.tsx`)
- **Visual**: `border-t border-[var(--ws-border-color)] bg-white/70`, `max-w-7xl`, 4-column link grid + brand summary + CTAs (`/talk-to-an-expert?ref=footer`, `/pricing`) + 4 legal links (`Privacy`, `Terms`, `Cookie Preferences` -> `/cookie-settings` or `/cookies`, `Sitemap`).
- **Dynamic Data**: All 4 columns (`Presence`, `Promote`, `Resources`, `Company`) and copyright text loaded from `NavigationItem` (`menuId: "footer"`) and `Setting`.

---

## 2. Storefront, Catalog & Checkout Flows

### 2.1 Homepage (`/`)
- **Sections** (preserving exact visual hierarchy):
  1. **Hero + Interactive Quick Preview**: Left `.display-title` + `.hero-emphasis` headline, primary CTAs; Right interactive 5-service preview card powered by featured `Product` records from DB (`featured: true`).
  2. **Trust Stats Strip**: 4-card metrics row (backed by `Setting("homepage_stats")`).
  3. **Interactive Channel Switcher**: `"All {count} channels, ready to activate"` — category/service switcher backed by live `Product` + `ProductPackage` records.
  4. **4-Goal Growth Diagnostic Recommender**: Interactive 4-goal selector recommending matching `Product` slugs with direct `Configure & Buy` CTA.
  5. **Dark Enterprise Showcase** (`.bg-dark-enterprise`): `#0a091c` / `#121129` cards + `#85ecce` mint CTA `"Book Enterprise Briefing"` -> `/talk-to-an-expert?tier=enterprise&ref=home`.
  6. **Testimonials** (3 cards from `Setting("homepage_testimonials")`).
  7. **Blog Preview** (3 latest `published: true` `BlogPost` records linking directly to `/blog/[slug]`).
  8. **FAQ Accordion** (5 items from `Setting("homepage_faqs")`).
  9. **Final CTA**.

### 2.2 Services Catalog (`/services`)
- **UI**: Header + category filter pills (`All` + dynamic `Category` list) + live search input + 3-column grid of active **`PUBLIC`** `Product` cards (plus active `ProductBundle` cards) with starting price (formatted in active currency).
- **Hidden Products & Direct Order Links**: Products marked `HIDDEN` or `DIRECT_LINK` do **not** appear in `/services` or `/pricing` browsing, but remain directly purchasable via their admin-generated `/checkout?product=...` link (still enforcing full auth, pricing validation, and `ProductRequirement` intake).
- **Action**: `View Details` -> `/services/[slug]`; `Get Started` -> adds default tier to cart & routes to `/checkout` (if logged in) or `/checkout` inline auth step.

### 2.3 Dynamic Service / Product Detail (`/services/[slug]` + Legacy Redirects)
- **Single Source of Truth**: Consolidate the stale 6-item `SERVICES_CATALOG` in `services/[slug]/page.tsx` and the 14 top-level routes (`/website`, `/seo`, `/google-my-business`, `/pages/social-media-marketing-services`, etc.) onto **one dynamic DB-backed route `/services/[slug]`** (with 301/permanent redirects from the 14 legacy top-level URLs to `/services/[slug]` so existing links never break).
- **Auto-Creation/Update**: Creating or editing a `Product` in `/admin/products` immediately publishes/updates `/services/[slug]` (`generateMetadata` + SSR/ISR `revalidatePath`).
- **Sections**:
  1. Hero + Highlight Card (`ServiceIcon` or `product.imageUrl`).
  2. 4-card Metrics Strip.
  3. **3-Tier Pricing** (`ProductPackage`: `STANDARD`, `GROWTH`, `ENTERPRISE`) with Monthly / Annual (-20%) toggle + optional `ProductAddon` checkboxes.
  4. 4 Deliverables + 4-Step Process + FAQ Accordion + Dark Enterprise CTA.
- **Direct Checkout Handoff**: Clicking `Get Started` on any tier saves `{ productId, packageId, billingCycle, addonIds }` to `/api/cart` (or URL/session cart) and navigates directly to `/checkout`.

### 2.4 Pricing Comparison (`/pricing`)
- **UI**: Category filter pills + Monthly/Annual (-20%) toggle + Currency dropdown (loaded dynamically from `Currency` table where `enabled: true` and `exchangeRateToUsd` from DB) + comparison table of all active `Product` & `ProductPackage` rows + Dark Multi-Channel Bundle CTA.
- **Action**: `Start` -> adds selected tier to cart and routes to `/checkout`.

### 2.5 Cart (`/cart`) & Direct Checkout (`/checkout`) — **New Required Routes**
- **Why**: Fixes the broken `/checkout` 404 link and removes the broken `/register?service=...` redirect loop.
- **`/cart`**: Lists selected `CartItem`s (`Product`, `ProductPackage`, `ProductAddon`s, `billingCycle`, quantity), coupon code input (`POST /api/coupons/validate` against `Coupon` table), currency-converted subtotal/discount/total, and `Proceed to Checkout` -> `/checkout`.
- **`/checkout`**:
  - **Step 1 — Account (Conditional)**:
    - **If logged in**: Skipped automatically! Shows logged-in user badge (`name`, `email`) and wallet balance.
    - **If logged out**: Inline tab (`Sign In` | `Create Account` | `OAuth SSO`) right inside `/checkout` so the user authenticates without losing their cart.
  - **Step 2 — Project Requirements**: Dynamically renders `ProductRequirement` fields (`TEXT`, `TEXTAREA`, `SELECT`, `FILE`, `URL`, `EMAIL`, `PHONE`) for each item in the cart with client + Zod server validation.
  - **Step 3 — Payment Method**: Lists enabled `PaymentGateway`s (`GET /api/payments/gateways`, including `Wallet Balance` if sufficient funds) with integration icons.
  - **Submit**: Calls `POST /api/orders` (creates `Order` + `Invoice` + `ClientService` in transaction) -> `POST /api/payments/checkout` -> redirects to gateway checkout (or marks `PAID` via atomic wallet debit and redirects to `/dashboard/orders/[id]?welcome=1`).

---

## 3. Auth, Tools, Blog, KB, Leads, Legal & Installer

### 3.1 Auth Pages (`/login`, `/register`, `/forgot-password`, `/reset-password`)
- **`/login`**:
  - Email, Password (show/hide), optional 6-digit TOTP field (shown dynamically when `401 { requiresTwoFactor: true }`), `Remember me` checkbox, **real Cloudflare Turnstile / reCAPTCHA widget** (only rendered if enabled in Central Integration Hub, verified server-side).
  - **Working OAuth SSO Buttons** (`Google`, `Microsoft`, `GitHub` — shown only for enabled `oauth` integrations in Central Hub) linking directly to `/api/auth/oauth/[provider]?redirect=...`.
  - **Honest `?redirect=` Handling**: Honors valid relative `?redirect=` query params (e.g., `/checkout`, `/dashboard/plans`, `/admin`); otherwise routes `ADMIN`/`STAFF` -> `/admin`, `USER` -> `/dashboard`.
  - **Forgot Password**: Links to `/forgot-password` -> `POST /api/auth/forgot-password` (sends real email via `mail.ts` with hashed `PasswordResetToken`) -> `/reset-password?token=...`.
- **`/register`**:
  - Full Name, Work Email, Password, Confirm Password, Terms checkbox, Turnstile/reCAPTCHA, OAuth SSO buttons.
  - Honors `?redirect=` (defaults to `/dashboard`; if coming from `/checkout`, returns to `/checkout`).

### 3.2 Free SEO Tools (`/tools`)
- 4 client-side interactive tabs (Meta Tag Analyzer, SERP Previewer Desktop/Mobile, Keyword Density Checker, Robots.txt Generator with Copy & `.txt` Download). Gated by `seo_suite` module; CTA links to `/talk-to-an-expert?ref=tools`.

### 3.3 Blog (`/blog` & `/blog/[slug]`)
- Gated by `blog_cms` module.
- `/blog`: SSR/API query of `BlogPost` (`published: true`) with category filter pills and live search.
- `/blog/[slug]`: Dynamic SSR page by `slug` (no static `generateStaticParams` lock-in), author relation, Key Takeaways, HTML body, CTA banner, and 2 related posts from DB.

### 3.4 Knowledge Base (`/kb`) & Help (`/help`)
- Gated by `knowledge_base` module.
- `/kb`: Reads `KnowledgeBase` (`published: true`) grouped by `category`. Search input filters articles live by title/content; clicking any article opens `/kb/[slug]` (or inline reader modal), never hardcoded `href="/help"`.
- `/help`: Reads FAQ items from `Setting("help_faqs")` with live search accordion + CTA to `/contact`.

### 3.5 Lead Capture (`/talk-to-an-expert`, `/contact`)
- **`/talk-to-an-expert`**: Reads `?service=`, `?tier=`, `?ref=` via `useSearchParams()` to pre-select service chips and record `source: ref || "talk-to-an-expert"`. Submits to `POST /api/crm/leads` (DB-required, no fake `persisted: false` success).
- **`/contact`**: Reads `?topic=` and `?role=` via `useSearchParams()`, includes `Careers` in topic `<select>`, loads support/sales email from `Setting`, submits to `POST /api/crm/leads`.

### 3.6 Company & Legal (`/about`, `/careers`, `/press`, `/legal`, `/privacy`, `/terms`, `/cookies`, `/cookie-settings`, `/sitemap`)
- `/about`, `/careers`, `/press`: Consistent channel count copy, dynamic `Setting` stats/press releases; `Apply Now` on `/careers` pre-fills `/contact?topic=careers&role=...`.
- `/legal`: Links to `/terms`, `/privacy`, `/cookies`, `/privacy#gdpr` (ensure `#gdpr` anchor exists on `/privacy`).
- `/cookie-settings`: Persists consent preferences (`Functional`, `Analytics`, `Marketing`) to a `ws_cookie_consent` cookie + `localStorage` (and `POST /api/user/consent` if logged in) and respects them before loading analytics scripts.
- `/sitemap`: Dynamically lists active `Product`s, `BlogPost`s, `KnowledgeBase` categories, and static pages.

### 3.7 cPanel Installer (`/install`)
- Standalone layout (without marketing `Navbar`/`Footer`) when unlocked; 4-step wizard (`GET /api/install/check` -> `POST /api/install/database` -> `POST /api/install/admin` -> `POST /api/install/finalize`). Locked state returns clean completion screen.
