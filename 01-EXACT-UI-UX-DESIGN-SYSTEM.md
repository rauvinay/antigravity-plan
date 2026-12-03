# 01 — Exact UI/UX Design System Specification

> **Goal**: Produce a **100% visual twin** of WebServicers across the Public Storefront, User Dashboard, and Unified Admin Console with zero unauthorized design changes.

---

## 1. Typography (`src/app/layout.tsx` & `src/app/globals.css`)

### 1.1 Font Families
Loaded via Google Fonts in `src/app/layout.tsx`:
- **Primary Sans (`--font-jakarta`)**: `"Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` (weights: `400, 500, 600, 700, 800`)
- **Monospace (`--font-mono`)**: `"Spline Sans Mono", "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace` (weights: `400, 500, 600`)

### 1.2 Base & Utility Typography Rules
- `body`: `font-family: var(--font-jakarta); font-size: 16px; line-height: 1.42; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; overflow-x: hidden;`
- `.font-mono-label`: `font-family: var(--font-mono); font-size: 0.75rem (12px); font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase;`
- `.display-title`: `font-family: var(--font-jakarta); font-weight: 600; letter-spacing: -0.035em; line-height: 1.04;`
- `.hero-emphasis`: `background: linear-gradient(120deg, #5b62d4 0%, #6666fc 55%, #45a2ff 100%); -webkit-background-clip: text; background-clip: text; color: transparent;`
- `.tabular-nums`: `font-variant-numeric: tabular-nums;`

---

## 2. Color Tokens

### 2.1 Public Storefront (`:root` + `@theme inline`)
| Token | Value | Usage |
| :--- | :--- | :--- |
| `--ws-background` | `#fcfbf7` | Page background (warm off-white) |
| `--ws-background-warm` | `#fffbf5` | Gradient base |
| `--ws-foreground` / `--ws-text-primary` | `#14232b` | Primary dark ink |
| `--ws-text-secondary` | `#535862` | Secondary/muted copy |
| `--ws-card` | `#ffffff` | Card surface |
| `--ws-border-color` | `rgba(221, 211, 197, 0.65)` | Warm card/section borders |
| `--ws-border-container` | `#dbdbe5` | Container borders |
| `--ws-brand-mint` | `#85ecce` | Mint accent / dark-section CTA |
| `--ws-brand-lilac` | `#bec2ff` | Soft lilac highlight |
| `--ws-brand-lilac-deep` | `#5b62d4` | Primary brand indigo |
| `--ws-brand-lilac-soft` | `#eee6fe` | Soft lilac pill background |
| `--ws-accent-purple` | `#6666fc` | Gradient mid-stop |
| `--ws-accent-blue` | `#45a2ff` | Gradient end-stop |
| `--ws-brand-orange` | `#ffac4d` | Warning / highlight accent |
| `--ws-brand-red` | `#fa5f67` | Error / alert accent |
| `--ws-dark-surface` | `#0a091c` | Top announcement bar & enterprise section |
| `--ws-dark-card` | `#121129` | Dark enterprise cards |
| `--ws-gray-1000` | `#181c1f` | Deep charcoal CTA buttons |

**Inline Status Hexes (Marketing / Install)**:
- Success text/icon: `#087858`, Success bg: `#e8fbf4` / `#ecfcf6`, Success border: `#c8ecdf`
- Accent bg: `#eef0ff`, Neutral border: `#ddd3c5`, Code/hover bg: `#f3f2ee` / `#f7f7f9`

> **Bug Fix**: Replace all undefined `bg-[var(--ws-bg)]` usages in `services/[slug]`, `kb`, `legal`, and `cookies` with `bg-[var(--ws-background)]`.

### 2.2 Workspace (`[data-cpki-design="workspace"]` — Admin & User Portal)

| Token | Light Mode | Dark Mode (`[data-cpki-theme="dark"]`) |
| :--- | :--- | :--- |
| `--sidebar` | `#ededf5` | `#191a25` |
| `--sidebar-foreground` | `#434456` | `#c1c3d9` |
| `--sidebar-accent` | `#ffffff` | `#30344b` |
| `--sidebar-accent-foreground` | `#4b58b5` | `#dadfff` |
| `--sidebar-border` | `#d7d8e8` | `#3b3f53` |
| `--background` | `oklch(1 0 0)` (`#ffffff`) | `oklch(0.185 0.012 285)` |
| `--foreground` | `oklch(0.255 0.014 285)` (`#222229`) | `oklch(0.91 0.007 285)` |
| `--card` / `--popover` | `oklch(1 0 0)` | `oklch(0.205 0.014 285)` / `oklch(0.235 0.017 285)` |
| `--muted` | `oklch(0.975 0.004 295)` (`#f7f6f9`) | `oklch(0.23 0.014 285)` |
| `--secondary` | `oklch(0.96 0.008 295)` (`#f2f1f7`) | `oklch(0.265 0.019 285)` |
| `--muted-foreground` | `oklch(0.505 0.015 290)` (`#64636d`) | `oklch(0.74 0.02 285)` |
| `--border` / `--input` | `#dedfe9` / `#c9cbdc` | `#343947` / `#4b5367` |
| `--primary` / `--primary-text` | `#5966c8` / `#4b58b5` | `#626daf` / `#b9c1ed` |
| `--accent` / `--ring` | `#eef0ff` / `#5966c8` | `#30374b` / `#a9b6ff` |
| `--success` / `--success-subtle` | `#087858` / `#e8fbf4` | `#76e6c5` / `#183c31` |
| `--insight-surface` / `--insight-border` | `#ecfcf6` / `#c8ecdf` | `#19352d` / `#305247` |
| `--learning` / `--learning-accent` | `#f1f3ff` / `#e0e5ff` | `#222127` / `#39373f` |
| `--lilac-subtle` / `--lilac-foreground` | `#ebe8fb` / `#645190` | `#302a40` / `#c6b8ed` |
| `--warning` / `--warning-subtle` | `oklch(0.43 0.075 70)` / `oklch(0.966 0.033 80)` | `oklch(0.78 0.11 75)` / `oklch(0.28 0.04 75)` |
| `--destructive` / `--danger-subtle` | `oklch(0.5 0.16 17)` / `oklch(0.965 0.021 20)` | `oklch(0.7 0.16 20)` / `oklch(0.27 0.05 20)` |
| `--brand-lilac` / `--brand-mint` | `#7480f1` / `#23d5a2` | `#7480f1` / `#23d5a2` |
| `--brand-gradient` | `linear-gradient(90deg, #7480f1 6.801%, #23d5a2 95.877%)` | Same |

---

## 3. Surfaces, Radii, Shadows & Animations

- **Marketing Gradients**:
  - `.bg-copilot-gradient`: `#fffbf5` layered with 4 soft radial ellipses (`rgba(190,194,255,0.34)`, `rgba(133,236,206,0.28)`, `rgba(238,230,254,0.45)`, `rgba(190,194,255,0.22)`).
  - `.bg-dark-enterprise`: `#0a091c` with 2 radial glows (`rgba(102,102,252,0.2)`, `rgba(133,236,206,0.12)`).
- **Marketing Glass & Cards**:
  - `.glass-pill`: `rgba(255,255,255,0.62)`, `backdrop-filter: blur(16px)`, `border: 1px solid rgba(255,255,255,0.85)`, `box-shadow: 0 8px 32px rgba(20,35,43,0.06)`.
  - `.surface-card`: `rgba(255,255,255,0.82)`, `backdrop-filter: blur(12px)`, `border: 1px solid rgba(221,211,197,0.65)`, `box-shadow: 0 4px 24px rgba(20,35,43,0.04)` (hover border `rgba(190,194,255,0.9)`, shadow `0 12px 36px rgba(91,98,212,0.08)`).
- **Workspace Radii & Shadows**:
  - `--radius-control: 8px`, `--radius-surface: 12px`, `--radius-template: 0.9rem`.
  - Light shadows: `--shadow-xs: 0 1px 2px oklch(0 0 0 / 0.04)`, `--shadow-page: 0 2px 8px oklch(0 0 0 / 0.025)`, `--overlay-shadow: 0 18px 60px oklch(0 0 0 / 0.16)`.
- **Transitions**: `140ms ease` on `.cpki-btn` and `.cpki-input`; `@keyframes floatSlow` (`6s ease-in-out infinite`).
- **Breakpoints**: Tailwind v4 (`sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`) + workspace `@media (max-width: 1024px)`.

---

## 4. Workspace Shell Geometry (`.app-shell--workspace`)

- **Desktop (`>= 1025px`)**:
  - CSS Grid: `grid-template-columns: 244px minmax(0, 1fr)`, `grid-template-rows: 44px minmax(0, 1fr)`, `padding: 10px`, `min-height: 100vh`, `background: var(--sidebar)`.
  - **Sidebar Rail (`.workspace-rail`)**: `width: 244px`, `padding: 0 10px 0 0`, `height: calc(100vh - 20px)`, `position: sticky; top: 10px`. *(Fix: Ensure `/admin` also keeps the `244px` sidebar docked at `>= 1024px` just like `/dashboard`.)*
  - **Topbar (`.shell-topbar`)**: `height: 44px`, `padding: 0 14px`, `border-radius: 12px 12px 0 0`, `border: 1px solid var(--border)`, `background: var(--background)`.
  - **Content Surface (`.shell-content-surface`)**: `padding: 24px 30px 36px`, `border-radius: 0 0 12px 12px`, `border: 1px solid var(--border); border-top: 0`, `min-height: calc(100vh - 64px)`, `box-shadow: var(--shadow-page)`.
- **Mobile (`<= 1024px`)**: `grid-template-columns: minmax(0, 1fr)`, `padding: 8px`, drawer `w-72 max-w-[85vw]` (`288px`).

---

## 5. UI Primitives (`src/components/ui/`)

| Component | Variants / Props | Notes & Required Fixes |
| :--- | :--- | :--- |
| `Badge` | `variant`: `default \| sm`; `tone`: `neutral \| primary \| success \| warning \| danger \| lilac` | Pill `999px` (`10px`, `2px 8px`), `sm` `4px` (`9px`, `2px 6px`). |
| `Button` | `variant`: `primary \| outline \| quiet \| ghost \| danger`; `size`: `default (36px) \| sm (32px) \| xs (28px)` | **Fix**: Add `.cpki-btn-danger` CSS in `globals.css` (`bg: var(--destructive)`, `color: #fff`). |
| `Card` | `Card`, `CardInsight`, `CardLearning` | `--radius-surface` (`12px`), `--shadow-xs`. |
| `DataTable` | `columns`, `data`, `rowKey`, `emptyMessage`, `onRowClick` | Horizontal scroll wrapper + `.cpki-table` (`13px` body, `11px` `--muted` header). |
| `Dropdown` | `trigger`, `items` (`label`, `onClick`, `icon`, `disabled`, `danger`, `separator`), `align` | Keyboard Escape/Enter/Space + outside-click close. |
| `Input` / `Select` / `Textarea` | `label`, `error`, `hint` | Auto `useId()`, `aria-invalid`, `--ring` focus shadow. |
| `Modal` | `isOpen`, `onClose`, `title`, `maxWidth` (`520px` default) | Locks body scroll, `bg-black/45 backdrop-blur-[2px]`. |
| `PageHeader` | `title`, `subtitle`, `actions` | `pb-4 mb-6 border-b border-[var(--border)]`. |
| `Tabs` | `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` | Controlled/uncontrolled context-driven tabs. |

---

## 6. Iconography & Integration Icon System

- **General UI**: `lucide-react` (`^0.469.0`) across all marketing, dashboard, and admin views.
- **Integration Icons (`src/components/icons/IntegrationIcon.tsx`)**: New dedicated SVG icon registry mapping every integration slug (`stripe`, `paypal`, `razorpay`, `payu`, `cashfree`, `coinpayments`, `bank_manual`, `dataforseo`, `seranking`, `semrush`, `ahrefs`, `serper`, `mangools`, `openai`, `anthropic`, `gemini`, `openrouter`, `grok`, `mistral`, `google`, `microsoft`, `github`, `gsc`, `ga4`, `turnstile`, `recaptcha`, `hcaptcha`, `smtp`, `sendgrid`, `mailgun`, `ses`, `twilio`, `vonage`, `r2`, `s3`, `ftp`, `local`, `perfectpanel`, `slack`, `wordpress`, `shopify`, `google_translate`, `deepl`, `azure_translator`) to a crisp `20x20` / `24x24` brand SVG mark.
- **UI Bug Fixes**:
  - Add `pl-9` padding to search inputs with a leading `Search` icon (fixes `/admin/integrations` icon overlapping `"S"` in `"Search integrations..."`).
  - Ensure `DataTable` Actions columns use `whitespace-nowrap` / compact `xs` buttons so `"Set Draft"` never clips at `1440px` (`/admin/products`).
