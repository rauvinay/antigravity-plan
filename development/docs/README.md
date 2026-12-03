# WebServicers — Antigravity REA & Master Rebuild Plan

Exhaustive Reverse Engineering Analysis (REA) and production-ready rebuild specification for **WebServicers**, preserving 100% visual & UI/UX parity while eliminating all mock data, security vulnerabilities, and architectural fragmentation.

> **Mandatory Stack (cPanel-Ready)**: One unified **Next.js 15 + React 19 + TypeScript + Node.js + Tailwind CSS v4 + MySQL 8 / MariaDB + Prisma ORM** application. **No** separate backend servers, Docker, Redis, PostgreSQL, root access, background daemons, or extra exposed ports.

## Plan Documents

| # | Document | Description |
| :--- | :--- | :--- |
| 00 | [00-MASTER-INDEX-AND-EXECUTION-GUIDE.md](./00-MASTER-INDEX-AND-EXECUTION-GUIDE.md) | Architecture mandates, `development/` vs `production/` separation, Central Integration Hub, App & Modules toggle system, tech stack, env vars, and autonomous build order. |
| 01 | [01-EXACT-UI-UX-DESIGN-SYSTEM.md](./01-EXACT-UI-UX-DESIGN-SYSTEM.md) | Exact CSS tokens, hex/OKLCH colors, typography, spacing, radii, shadows, animations, responsive breakpoints, UI primitives, shell geometry, and integration icon system. |
| 02 | [02-PUBLIC-FRONTEND-SPEC.md](./02-PUBLIC-FRONTEND-SPEC.md) | Database-driven Navbar/Footer, session-aware auth header, dynamic `/services/[slug]` product pages, `/cart` & direct `/checkout`, auth, tools, blog, KB, legal, and installer. |
| 03 | [03-USER-DASHBOARD-SPEC.md](./03-USER-DASHBOARD-SPEC.md) | Full Customer Portal (`/dashboard/*`), PerfectPanel v2 SMM Panel, 16 SEO Workspace + 10 Direct SEO pages (OpenSEO architecture), billing, support, affiliates, and profile. |
| 04 | [04-ADMIN-PANEL-SPEC.md](./04-ADMIN-PANEL-SPEC.md) | Unified Admin Console (`/admin/*`), Central Integration Hub (`A. Integrations` + `B. App & Modules`), de-duplicated Settings, SMM Manager, SEO Suite, backups, and OTA updates. |
| 05 | [05-DATABASE-AND-API-ARCHITECTURE.md](./05-DATABASE-AND-API-ARCHITECTURE.md) | Full Prisma MySQL schema, API contracts, RBAC/Auth/Crypto security rules, PerfectPanel v2 & OpenSEO integration specs, cron/worker wiring, and mock-data replacement map. |
| 06 | [06-BUG-REPORT-AND-MISSING-FEATURES.md](./06-BUG-REPORT-AND-MISSING-FEATURES.md) | Exhaustive audit of security vulnerabilities, broken routes, dead controls, UI bugs, and missing production features. |
| 07 | [07-PHASED-BUILD-ROADMAP.md](./07-PHASED-BUILD-ROADMAP.md) | **8-Phase Milestone Build Plan** dividing the full-stack rebuild into sequential, verifiable milestones (Phase 1–8). |
| 08 | [08-COMPLETE-REFERENCE-SCHEMA-CSS-AND-SEED.md](./08-COMPLETE-REFERENCE-SCHEMA-CSS-AND-SEED.md) | **Self-Contained Reference Appendix**: verbatim `globals.css`, `prisma/schema.prisma`, initial 14-service catalog, and 5 blog posts to seed into MySQL. |
| 09 | [09-COPILOTKIT-AI-SPEC.md](./09-COPILOTKIT-AI-SPEC.md) | **CopilotKit AI Copilot Spec**: single-origin `POST /api/copilotkit`, customizable AI display name (default `"Loon"`), role-scoped tools, human confirmation cards, Generative UI, and `AiConversation`/`AiUsageLog` schema. |
