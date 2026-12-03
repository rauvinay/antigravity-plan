# 09 — CopilotKit AI Copilot Specification (Customizable Name, Default `"Loon"`)

> **Goal**: Replace the legacy hardcoded Loon drawer with a single-origin, cPanel-compatible, role-aware **CopilotKit + Vercel AI SDK** assistant across the Public Storefront, Customer Portal (`/dashboard`), and Admin Console (`/admin`), backed by Central Integration Hub AI keys, MySQL persistence, token/cost quotas, Generative UI, mandatory human-in-the-loop confirmation, and full Admin customization (including changing the AI's display name).

---

## 1. Architecture (cPanel Single-Listener Compatible)

- **Frontend SDK**: `@copilotkit/react-core` + `@copilotkit/react-ui`
  - **Public Storefront**: `<CopilotPopup />` (bottom-right floating assistant)
  - **Customer Portal (`/dashboard/*`) & Admin Console (`/admin/*`)**: `<CopilotSidebar />` / slide-over drawer (displays the dynamic `aiName` configured in Admin, defaulting to `"Loon"`)
  - **Shared Provider**: `<CopilotKit runtimeUrl="/api/copilotkit">` wrapped conditionally when `ai_copilot` module is enabled in `B. App & Modules`.
- **Backend Runtime (`POST /api/copilotkit`)**:
  - Single Next.js App Router Route Handler running `CopilotRuntime` + **Vercel AI SDK** (`ai`, `@ai-sdk/openai`, `@ai-sdk/google`, `@ai-sdk/anthropic`, `@ai-sdk/mistral`, OpenAI-compatible adapters for Grok/Llama/OpenRouter).
  - **No separate AI HTTP server**.
- **Centralized Credentials & Failover**:
  - Reads encrypted API keys **exclusively** from `db.integration` (`category: "ai"`) via `vault.ts`.
  - Supports **priority failover** (if primary provider times out or hits 429/quota, falls back to next enabled AI provider and logs failure).

---

## 2. Full Admin Management (`/admin/ai/copilot`)

Everything about the AI Copilot (except API keys/secrets, which live in **Central Integration Hub → A. Integrations**) is managed from **Admin → AI Copilot** (`/admin/ai/copilot`) and persisted in `Setting("ai_copilot_config")`:
- **Branding & Identity**:
  - **`aiName`**: Editable display name (default `"Loon"`, e.g., rename to `"Aria"`, `"WebServicers AI"`, etc.) — updates the Topbar button (`Ask {aiName}`), drawer header, chat avatar/title, and system prompt identity across Public, Dashboard, and Admin.
  - **`welcomeMessage` & `quickPromptChips`**: Customizable greeting and per-route starter chips.
- **Global & Scope Toggles**:
  - Global `enabled` toggle (synced with `ai_copilot` in `B. App & Modules`) + per-scope toggles (`enablePublic`, `enableDashboard`, `enableAdmin`).
- **Model & Generation Controls**:
  - Default AI provider & model per scope (populated from enabled `ai` integrations in Central Hub), `temperature`, `maxTokens`, and editable `systemPrompt` per scope.
- **Quotas & Tool Governance**:
  - Daily token limits and USD spend caps per role (`Guest`, `Customer`, `Staff/Admin`), plus per-role tool allowlists and telemetry dashboard from `AiUsageLog`.

---

## 3. Database Schema (`prisma/schema.prisma`)

```prisma
model AiConversation {
  id          String       @id @default(cuid())
  userId      String?
  guestToken  String?
  scope       String       // "public" | "user" | "admin"
  title       String?
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt
  user        User?        @relation(fields: [userId], references: [id], onDelete: Cascade)
  messages    AiMessage[]
  usageLogs   AiUsageLog[]

  @@index([userId, updatedAt])
  @@index([guestToken])
  @@map("ai_conversations")
}

model AiMessage {
  id             String         @id @default(cuid())
  conversationId String
  role           String         // "user" | "assistant" | "tool"
  content        String         @db.LongText
  toolName       String?
  toolArgsJson   Json?
  toolResultJson Json?
  createdAt      DateTime       @default(now())
  conversation   AiConversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)

  @@index([conversationId, createdAt])
  @@map("ai_messages")
}

model AiUsageLog {
  id               String          @id @default(cuid())
  conversationId   String?
  userId           String?
  ipHash           String?
  scope            String          // "public" | "user" | "admin"
  provider         String          // "openai" | "gemini" | "anthropic" | ...
  model            String
  promptTokens     Int             @default(0)
  completionTokens Int             @default(0)
  totalTokens      Int             @default(0)
  estimatedCostUsd Decimal         @default(0) @db.Decimal(10, 6)
  status           String          // "success" | "rate_limited" | "error"
  createdAt        DateTime        @default(now())
  conversation     AiConversation? @relation(fields: [conversationId], references: [id], onDelete: SetNull)
  user             User?           @relation(fields: [userId], references: [id], onDelete: SetNull)

  @@index([userId, createdAt])
  @@index([ipHash, createdAt])
  @@map("ai_usage_logs")
}
```

---

## 4. Three Role-Scoped Contexts & Tool Catalog

Every request to `/api/copilotkit` resolves `ws_session` server-side, enforces `module-guard("ai_copilot")`, checks `AiUsageLog` daily quota, and exposes **only** the tools permitted for the caller's role.

### 4.1 Guest / Public Storefront (`scope: "public"`)
- **Readable Context (`useCopilotReadable`)**: Current public route, selected currency, active `Product`/`ProductPackage` catalog, `KnowledgeBase`, and `BlogPost` summaries (retrieved via MySQL keyword/full-text search — no external vector DB).
- **Tools**:
  - `search_services(query, category?)`: Searches active public `Product`s.
  - `get_pricing(slug, currency?)`: Returns exact tier prices & deliverables in requested currency.
  - `build_bundle_quote(goals[], budgetCents)`: Recommends matching products/tiers/addons and renders a **Quote Card**.
  - `explain_workflow(topic)`: Searches `KnowledgeBase` for onboarding/billing/process answers.
  - `add_to_cart_and_checkout(items[])` *(Confirmation)*: Adds recommended items to `/api/cart` and navigates to `/checkout`.
  - `navigate_to(path)` / `prefill_form(formId, values)`.

### 4.2 Customer Dashboard (`scope: "user"`, requires `ws_session`)
- **Readable Context**: Current user's profile (`name`, `kycStatus`), wallet balance, active `ClientService`s, recent `Order`s, `Invoice`s, active SEO project ID, and current `/dashboard/*` route. *(Strict `userId` ownership enforced server-side.)*
- **Read-Only Tools**:
  - `get_user_analytics()`: Summarizes active services, open orders, unpaid invoices, and wallet balance.
  - `summarize_orders(status?)`: Lists user's orders & current requirement status.
  - `generate_report_csv(reportType)`: Builds downloadable CSV/Markdown report of user's orders/invoices or SEO project.
  - **SEO (`seo_suite` enabled)**: `get_seo_project_summary(projectId)`, `find_low_kd_keywords(seed)`, `explain_rank_changes(projectId)`.
  - **SMM (`smm_panel` enabled)**: `recommend_smm_services(platform, maxRateCents)`, `check_smm_order_status(orderId?)`.
  - **Support (`support_helpdesk` enabled)**: `search_kb_deflection(question)`.
- **Write / Financial Tools (MANDATORY Human Confirmation)**:
  - `create_order_draft(productId, packageId, billingCycle, addonIds[])`
  - `create_support_ticket(subject, departmentId, priority, summary)`
  - `update_profile(fields)`
  - `run_seo_site_audit(projectId, targetUrl)` *(if `seo_suite` enabled)*
  - `place_smm_order(serviceId, link, quantity)` / `request_smm_refill(orderId)` *(if `smm_panel` enabled)*

### 4.3 Admin Console (`scope: "admin"`, requires `ADMIN` | `STAFF` + `requirePermission`)
- **Readable Context**: Current `/admin/*` route, live operational queue counts, active customer/order ID if viewing a detail page.
- **Read-Only Tools**:
  - `get_ops_briefing()`: **Morning Ops Brief** — returns pending orders, cancellation requests, overdue invoices, failed `JobQueue` jobs, low SMM provider balances, and SEO provider budgets `>80%` cap.
  - `get_all_users(query?, status?)` / `search_customers(query)`
  - `summarize_support_thread(ticketId)` (pulls client orders, LTV, unpaid invoices, and drafts a reply from `KnowledgeBase` + `PredefinedReply`).
  - `generate_revenue_report(startDate, endDate, format)`: Generates real MySQL revenue/MRR report with CSV download.
- **Write / Financial / Destructive Tools (MANDATORY Human Confirmation)**:
  - `modify_order_status(orderId, newStatus, note?)`
  - `refund_order(orderId, amountCents, destination: "wallet" | "gateway", reason)`
  - `update_user_role(userId, newRole, roleGroupId?)`
  - `cancel_client_service(serviceId, reason)`
  - `retry_failed_job(jobId)`

---

## 5. Mandatory Human-in-the-Loop Confirmation (`renderAndWaitForResponse`)

- **Rule**: Every write, financial, or destructive tool **must** pause and render a confirmation card before executing:
  - **Header**: Action title + Risk badge (`Write Action` | `Financial Action` | `Admin Action`).
  - **Body**: Affected record (e.g., `Order #WS-1042`), exact dollar amount or state transition (e.g., `$149.00 → Wallet Refund`), and summary.
  - **Buttons**: `Confirm` and `Cancel`.
- **Server-Side Double Check**: Clicking `Confirm` triggers the backend service with fresh `ws_session` + `RolePermission` + Zod validation, executes inside `db.$transaction`, and writes an `AuditLog` (`actorType: "COPILOT"`). Model output is **never** trusted as authorization.

---

## 6. Generative UI, Quick-Prompt Chips & Token Quotas

- **Generative UI Cards**:
  - **Quote & Bundle Card**: Service breakdown, tier, monthly/annual price, discount, and `Add to Cart & Checkout` CTA.
  - **Invoice / Order Summary Card**: Status badge, line items, due date, and `Pay Now` link.
  - **Morning Ops Briefing Card**: Actionable list of alerts with direct links to `/admin/orders`, `/admin/automation`, `/admin/smm/providers`, and `/admin/seo/limits`.
  - **Export Card**: Instant client-side download button for generated CSV/Markdown reports.
- **Context-Aware Quick-Prompt Chips**: 3–4 clickable starter pills rendered above the chat input based on `pathname` (also customizable in `/admin/ai/copilot`).
- **Token Quotas & Rate Limiting**: Checked before every LLM call against `AiUsageLog` daily totals (e.g., Guest: `20k` tokens/day by IP hash; Customer: `100k` tokens/day; Admin: configurable). Returns a clean `429` quota message in chat when exceeded.
