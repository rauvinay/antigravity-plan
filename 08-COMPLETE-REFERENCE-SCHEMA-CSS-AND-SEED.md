# 08 — Complete Reference Appendix: Verbatim Schema, CSS & Initial Seed Data

> **Purpose**: Makes the rebuild plan **100% self-contained** when the coding agent has **no access** to the legacy codebase or running site. Contains the exact legacy prisma/schema.prisma, src/app/globals.css, src/data/services.ts, and src/lib/blog-data.ts to seed into MySQL.

---

## 1. Exact src/app/globals.css

``css
@import "tailwindcss";

/* =============================================
   WebServicers â€” Unified Design System
   Three design contexts in one stylesheet:
   1. Marketing (public frontend) â€” warm off-white
   2. Workspace (admin + user dashboard) â€” CopilotKit-inspired
   ============================================= */

/* â”€â”€â”€â”€â”€ Marketing / Frontend Tokens â”€â”€â”€â”€â”€ */
:root {
  --ws-background: #fcfbf7;
  --ws-background-warm: #fffbf5;
  --ws-foreground: #14232b;
  --ws-card: #ffffff;
  --ws-card-foreground: #14232b;
  --ws-border-color: rgba(221, 211, 197, 0.65);
  --ws-border-container: #dbdbe5;
  --ws-text-primary: #14232b;
  --ws-text-secondary: #535862;
  --ws-brand-mint: #85ecce;
  --ws-brand-lilac: #bec2ff;
  --ws-brand-lilac-deep: #5b62d4;
  --ws-brand-lilac-soft: #eee6fe;
  --ws-accent-purple: #6666fc;
  --ws-accent-blue: #45a2ff;
  --ws-brand-orange: #ffac4d;
  --ws-brand-red: #fa5f67;
  --ws-gray-1000: #181c1f;
  --ws-dark-surface: #0a091c;
  --ws-dark-card: #121129;
  --font-jakarta: "Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --font-mono: "Spline Sans Mono", "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace;
}

@theme inline {
  --color-background: var(--ws-background);
  --color-foreground: var(--ws-foreground);
  --color-brand-mint: #85ecce;
  --color-brand-lilac: #bec2ff;
  --color-brand-lilac-deep: #5b62d4;
  --color-brand-lilac-soft: #eee6fe;
  --color-accent-purple: #6666fc;
  --color-accent-blue: #45a2ff;
  --color-brand-orange: #ffac4d;
  --color-brand-red: #fa5f67;
  --color-gray-1000: #181c1f;
  --color-text-primary: #14232b;
  --color-text-secondary: #535862;
  --font-jakarta: "Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --font-mono: "Spline Sans Mono", "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace;
}

/* â”€â”€â”€â”€â”€ Workspace (Admin + User Dashboard) Tokens â”€â”€â”€â”€â”€ */
:root[data-cpki-design="workspace"],
[data-cpki-design="workspace"],
.app-shell--workspace {
  --font-sans: "Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;

  /* Light Theme */
  --sidebar: #ededf5;
  --sidebar-foreground: #434456;
  --sidebar-accent: #ffffff;
  --sidebar-accent-foreground: #4b58b5;
  --sidebar-border: #d7d8e8;

  --background: oklch(1 0 0);
  --foreground: oklch(0.255 0.014 285);
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.255 0.014 285);
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.255 0.014 285);

  --muted: oklch(0.975 0.004 295);
  --secondary: oklch(0.96 0.008 295);
  --muted-foreground: oklch(0.505 0.015 290);

  --border: #dedfe9;
  --input: #c9cbdc;

  --primary: #5966c8;
  --primary-foreground: #ffffff;
  --primary-text: #4b58b5;
  --accent: #eef0ff;
  --ring: #5966c8;

  --learning: #f1f3ff;
  --learning-foreground: #4d59b3;
  --learning-accent: #e0e5ff;
  --lilac-subtle: #ebe8fb;
  --lilac-foreground: #645190;

  --success: #087858;
  --success-subtle: #e8fbf4;
  --insight-surface: #ecfcf6;
  --insight-border: #c8ecdf;
  --insight-foreground: #087858;

  --warning: oklch(0.43 0.075 70);
  --warning-subtle: oklch(0.966 0.033 80);
  --destructive: oklch(0.5 0.16 17);
  --danger-subtle: oklch(0.965 0.021 20);

  --brand-lilac: #7480f1;
  --brand-mint: #23d5a2;
  --brand-gradient: linear-gradient(90deg, #7480f1 6.801%, #23d5a2 95.877%);

  --chart-1-stroke: #7480f1;
  --chart-2-stroke: #099975;
  --chart-3-stroke: #747dbb;
  --chart-4-stroke: #b06b24;

  --radius-control: 8px;
  --radius-surface: 12px;
  --radius-template: 0.9rem;

  --shadow-xs: 0 1px 2px oklch(0 0 0 / 0.04);
  --shadow-page: 0 2px 8px oklch(0 0 0 / 0.025);
  --overlay-shadow: 0 18px 60px oklch(0 0 0 / 0.16);
}

/* â”€â”€â”€â”€â”€ Workspace Dark Theme â”€â”€â”€â”€â”€ */
:root[data-cpki-design="workspace"][data-cpki-theme="dark"],
[data-cpki-design="workspace"][data-cpki-theme="dark"],
[data-cpki-theme="dark"] [data-cpki-design="workspace"],
[data-cpki-theme="dark"] .app-shell--workspace {
  --sidebar: #191a25;
  --sidebar-foreground: #c1c3d9;
  --sidebar-accent: #30344b;
  --sidebar-accent-foreground: #dadfff;
  --sidebar-border: #3b3f53;

  --background: oklch(0.185 0.012 285);
  --foreground: oklch(0.91 0.007 285);
  --card: oklch(0.205 0.014 285);
  --card-foreground: oklch(0.91 0.007 285);
  --popover: oklch(0.235 0.017 285);
  --popover-foreground: oklch(0.91 0.007 285);

  --secondary: oklch(0.265 0.019 285);
  --muted: oklch(0.23 0.014 285);
  --muted-foreground: oklch(0.74 0.02 285);

  --border: #343947;
  --input: #4b5367;

  --primary: #626daf;
  --primary-foreground: #ffffff;
  --primary-text: #b9c1ed;
  --accent: #30374b;
  --ring: #a9b6ff;

  --success: #76e6c5;
  --success-subtle: #183c31;
  --insight-surface: #19352d;
  --insight-border: #305247;
  --insight-foreground: #94e7ca;

  --learning: #222127;
  --learning-foreground: #c2bfe0;
  --learning-accent: #39373f;
  --lilac-subtle: #302a40;
  --lilac-foreground: #c6b8ed;

  --warning: oklch(0.78 0.11 75);
  --warning-subtle: oklch(0.28 0.04 75);
  --destructive: oklch(0.7 0.16 20);
  --danger-subtle: oklch(0.27 0.05 20);

  --shadow-xs: 0 1px 2px oklch(0 0 0 / 0.2);
  --shadow-page: 0 2px 10px oklch(0 0 0 / 0.25);
  --overlay-shadow: 0 18px 60px oklch(0 0 0 / 0.48);
}

/* â”€â”€â”€â”€â”€ Base Reset â”€â”€â”€â”€â”€ */
* {
  box-sizing: border-box;
  border-color: var(--border, var(--ws-border-color));
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  padding: 0;
  font-family: var(--font-jakarta);
  font-size: 16px;
  line-height: 1.42;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  overflow-x: hidden;
}

code,
pre,
.font-mono {
  font-family: var(--font-mono);
}

.tabular-nums {
  font-variant-numeric: tabular-nums;
}

/* â”€â”€â”€â”€â”€ Marketing Utilities â”€â”€â”€â”€â”€ */
.bg-copilot-gradient {
  background-color: #fffbf5;
  background-image:
    radial-gradient(ellipse 80% 50% at 15% 8%, rgba(190, 194, 255, 0.34), transparent 60%),
    radial-gradient(ellipse 65% 45% at 85% 12%, rgba(133, 236, 206, 0.28), transparent 58%),
    radial-gradient(ellipse 70% 50% at 50% 42%, rgba(238, 230, 254, 0.45), transparent 65%),
    radial-gradient(ellipse 60% 45% at 80% 78%, rgba(190, 194, 255, 0.22), transparent 60%);
}

.bg-dark-enterprise {
  background-color: #0a091c;
  background-image:
    radial-gradient(ellipse 60% 50% at 20% 20%, rgba(102, 102, 252, 0.2), transparent 60%),
    radial-gradient(ellipse 50% 45% at 85% 75%, rgba(133, 236, 206, 0.12), transparent 55%);
}

.font-jakarta {
  font-family: var(--font-jakarta);
}

.font-mono-label {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.display-title {
  font-family: var(--font-jakarta);
  font-weight: 600;
  letter-spacing: -0.035em;
  line-height: 1.04;
}

.hero-emphasis {
  background: linear-gradient(120deg, #5b62d4 0%, #6666fc 55%, #45a2ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.glass-pill {
  background: rgba(255, 255, 255, 0.62);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: 0 8px 32px rgba(20, 35, 43, 0.06);
}

.surface-card {
  background: rgba(255, 255, 255, 0.82);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(221, 211, 197, 0.65);
  box-shadow: 0 4px 24px rgba(20, 35, 43, 0.04);
}

.surface-card:hover {
  border-color: rgba(190, 194, 255, 0.9);
  box-shadow: 0 12px 36px rgba(91, 98, 212, 0.08);
}

@keyframes floatSlow {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-6px); }
}

.animate-float-slow {
  animation: floatSlow 6s ease-in-out infinite;
}

/* â”€â”€â”€â”€â”€ Workspace App Shell (Admin + Dashboard) â”€â”€â”€â”€â”€ */
.app-shell--workspace {
  display: grid;
  grid-template-columns: 244px minmax(0, 1fr);
  grid-template-rows: 44px minmax(0, 1fr);
  min-height: 100vh;
  padding: 10px;
  background: var(--sidebar);
}

.workspace-rail {
  grid-column: 1;
  grid-row: 1 / span 2;
  width: 244px;
  padding: 0 10px 0 0;
  display: flex;
  flex-direction: column;
  height: calc(100vh - 20px);
  position: sticky;
  top: 10px;
}

.shell-topbar {
  grid-column: 2;
  grid-row: 1;
  height: 44px;
  padding: 0 14px;
  background: var(--background);
  border: 1px solid var(--border);
  border-radius: 12px 12px 0 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.shell-content-surface {
  grid-column: 2;
  grid-row: 2;
  padding: 24px 30px 36px;
  background: var(--background);
  border: 1px solid var(--border);
  border-top: 0;
  border-radius: 0 0 12px 12px;
  box-shadow: var(--shadow-page);
  min-height: calc(100vh - 64px);
}

@media (max-width: 1024px) {
  .app-shell--workspace {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: 44px minmax(0, 1fr);
    padding: 8px;
  }
  .workspace-rail {
    display: none;
  }
  .shell-topbar,
  .shell-content-surface {
    grid-column: 1;
  }
  .shell-content-surface {
    padding: 18px 16px 28px;
  }
}

/* â”€â”€â”€â”€â”€ Component Primitives (CopilotKit-inspired) â”€â”€â”€â”€â”€ */
.cpki-card {
  background: var(--card);
  color: var(--card-foreground);
  border: 1px solid var(--border);
  border-radius: var(--radius-surface);
  box-shadow: var(--shadow-xs);
}

.cpki-card-insight {
  background: var(--insight-surface);
  border: 1px solid var(--insight-border);
  border-radius: var(--radius-surface);
  box-shadow: var(--shadow-xs);
}

.cpki-card-learning {
  background: var(--learning);
  border: 1px solid var(--learning-accent);
  border-radius: var(--radius-surface);
  box-shadow: var(--shadow-xs);
}

.cpki-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 36px;
  padding: 0 12px;
  border-radius: var(--radius-control);
  font-size: 12px;
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
  white-space: nowrap;
  text-decoration: none;
}

.cpki-btn-sm {
  min-height: 32px;
  padding: 0 10px;
  font-size: 11px;
}

.cpki-btn-xs {
  min-height: 28px;
  padding: 0 10px;
  font-size: 11px;
}

.cpki-btn-primary {
  background: var(--primary);
  color: var(--primary-foreground);
  border: 1px solid var(--primary);
}
.cpki-btn-primary:hover {
  filter: brightness(1.06);
}

.cpki-btn-outline {
  background: var(--card);
  color: var(--foreground);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-xs);
}
.cpki-btn-outline:hover {
  background: var(--muted);
}

.cpki-btn-quiet {
  background: var(--secondary);
  color: var(--foreground);
  border: 1px solid var(--border);
}
.cpki-btn-quiet:hover {
  background: var(--accent);
  color: var(--primary-text);
}

.cpki-btn-ghost {
  background: transparent;
  color: var(--muted-foreground);
  border: 1px solid transparent;
}
.cpki-btn-ghost:hover {
  background: var(--muted);
  color: var(--foreground);
}

.cpki-input,
.cpki-select,
.cpki-textarea {
  width: 100%;
  background: var(--card);
  color: var(--foreground);
  border: 1px solid var(--input);
  border-radius: var(--radius-control);
  padding: 7px 10px;
  font-size: 12px;
  line-height: 1.4;
  outline: none;
  transition: border-color 140ms ease, box-shadow 140ms ease;
}

.cpki-input:focus,
.cpki-select:focus,
.cpki-textarea:focus {
  border-color: var(--ring);
  box-shadow: 0 0 0 2px color-mix(in oklch, var(--ring) 20%, transparent);
}

.cpki-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 8px;
  line-height: 1.3;
}

.cpki-badge-sm {
  border-radius: 4px;
  font-size: 9px;
  font-weight: 600;
  padding: 2px 6px;
}

.cpki-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.cpki-table thead th {
  background: var(--muted);
  color: var(--muted-foreground);
  font-size: 11px;
  font-weight: 500;
  text-align: left;
  padding: 10px 14px;
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
}

.cpki-table tbody td {
  padding: 11px 14px;
  border-bottom: 1px solid var(--border);
  color: var(--foreground);
  vertical-align: middle;
}

.cpki-table tbody tr:last-child td {
  border-bottom: 0;
}

.cpki-table tbody tr:hover td {
  background: color-mix(in oklch, var(--muted) 55%, transparent);
}

/* â”€â”€â”€â”€â”€ Scrollbar â”€â”€â”€â”€â”€ */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: var(--border, #dedfe9);
  border-radius: 999px;
}
::-webkit-scrollbar-thumb:hover {
  background: var(--muted-foreground, #535862);
}

``

---

## 2. Exact Legacy prisma/schema.prisma (Extend with Section 1 of  5-DATABASE-AND-API-ARCHITECTURE.md)

``prisma
datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

generator client {
  provider      = "prisma-client-js"
  binaryTargets = ["native", "rhel-openssl-1.0.x", "rhel-openssl-3.0.x", "debian-openssl-1.1.x", "debian-openssl-3.0.x", "linux-musl-openssl-3.0.x"]
}

// ============================================================================
// Enums
// ============================================================================

enum UserRole {
  USER
  ADMIN
  STAFF
}

enum KycStatus {
  NONE
  PENDING
  VERIFIED
  REJECTED
}

enum UserStatus {
  ACTIVE
  SUSPENDED
  BANNED
}

enum ProductType {
  SERVICE
  DIGITAL
  SMM
}

enum ProductStatus {
  ACTIVE
  DRAFT
  ARCHIVED
}

enum PackageTier {
  STANDARD
  GROWTH
  ENTERPRISE
}

enum BillingCycle {
  MONTHLY
  QUARTERLY
  ANNUALLY
  ONCE
}

enum RequirementFieldType {
  TEXT
  TEXTAREA
  SELECT
  FILE
  URL
  EMAIL
  PHONE
}

enum OrderStatus {
  PENDING
  IN_PROGRESS
  COMPLETED
  CANCELLED
  REFUNDED
}

enum ServiceStatus {
  PENDING
  ACTIVE
  SUSPENDED
  EXPIRED
  CANCELLED
}

enum InvoiceStatus {
  DRAFT
  UNPAID
  PAID
  OVERDUE
  CANCELLED
  REFUNDED
}

enum MovementType {
  CREDIT
  DEBIT
}

enum PaymentEventStatus {
  INITIATED
  SUCCESS
  FAILED
  REFUNDED
}

enum CouponType {
  PERCENT
  FIXED
}

enum CashVaultType {
  INCOME
  EXPENSE
  TRANSFER
}

enum LeadStatus {
  NEW
  CONTACTED
  QUALIFIED
  CONVERTED
  LOST
}

enum TicketStatus {
  OPEN
  AWAITING_REPLY
  IN_PROGRESS
  RESOLVED
  CLOSED
}

enum TicketPriority {
  LOW
  MEDIUM
  HIGH
  URGENT
}

enum SenderType {
  USER
  ADMIN
  SYSTEM
}

enum KycDocStatus {
  PENDING
  APPROVED
  REJECTED
}

enum GdprType {
  EXPORT
  DELETE
}

enum GdprStatus {
  PENDING
  PROCESSING
  COMPLETED
}

enum ActiveStatus {
  ACTIVE
  INACTIVE
}

enum SmmOrderStatus {
  PENDING
  IN_PROGRESS
  COMPLETED
  PARTIAL
  CANCELLED
  REFUNDED
}

enum DeviceType {
  DESKTOP
  MOBILE
}

enum CheckSchedule {
  DAILY
  WEEKLY
  MONTHLY
}

enum AuditStatus {
  PENDING
  RUNNING
  COMPLETED
  FAILED
}

enum IssueSeverity {
  ERROR
  WARNING
  INFO
}

enum PromptFrequency {
  DAILY
  WEEKLY
  BIWEEKLY
  MONTHLY
}

enum JobStatus {
  PENDING
  RUNNING
  COMPLETED
  FAILED
  DEAD
}

enum ActorType {
  USER
  ADMIN
  SYSTEM
  COPILOT
}

// ============================================================================
// A. Identity, Auth & RBAC
// ============================================================================

model User {
  id               String     @id @default(cuid())
  name             String
  email            String     @unique
  passwordHash     String?
  role             UserRole   @default(USER)
  roleGroupId      String?
  departmentId     String?
  trustScore       Int        @default(0)
  supportPin       String?
  kycStatus        KycStatus  @default(NONE)
  twoFactorSecret  String?
  twoFactorEnabled Boolean    @default(false)
  status           UserStatus @default(ACTIVE)
  emailVerifiedAt  DateTime?
  lastLoginAt      DateTime?
  createdAt        DateTime   @default(now())
  updatedAt        DateTime   @updatedAt

  roleGroup            Role?             @relation(fields: [roleGroupId], references: [id], onDelete: SetNull)
  department           Department?       @relation(fields: [departmentId], references: [id], onDelete: SetNull)
  oauthAccounts        OAuthAccount[]
  sessions             Session[]         @relation("UserSessions")
  impersonatedSessions Session[]         @relation("ImpersonatedByAdmin")
  orders               Order[]           @relation("UserOrders")
  assignedOrders       Order[]           @relation("OrderAssignee")
  clientServices       ClientService[]
  invoices             Invoice[]
  balanceMovements     BalanceMovement[]
  assignedLeads        Lead[]
  tickets              Ticket[]          @relation("UserTickets")
  assignedTickets      Ticket[]          @relation("TicketAssignee")
  ticketMessages       TicketMessage[]
  notifications        Notification[]
  kycDocuments         KycDocument[]     @relation("UserKycDocuments")
  reviewedKycDocuments KycDocument[]     @relation("KycReviewer")
  gdprRequests         GdprRequest[]
  smmOrders            SmmOrder[]
  seoProjects          SeoProject[]
  seoReports           SeoReport[]
  mediaUploads         Media[]
  blogPosts            BlogPost[]

  @@index([roleGroupId])
  @@index([departmentId])
  @@map("users")
}

model OAuthAccount {
  id                String    @id @default(cuid())
  userId            String
  provider          String
  providerAccountId String
  accessTokenEnc    String?   @db.Text
  refreshTokenEnc   String?   @db.Text
  expiresAt         DateTime?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
  @@index([userId])
  @@map("oauth_accounts")
}

model Session {
  id                    String   @id @default(cuid())
  userId                String
  tokenHash             String   @unique
  ipAddress             String?
  userAgent             String?  @db.Text
  impersonatedByAdminId String?
  expiresAt             DateTime
  createdAt             DateTime @default(now())

  user                User  @relation("UserSessions", fields: [userId], references: [id], onDelete: Cascade)
  impersonatedByAdmin User? @relation("ImpersonatedByAdmin", fields: [impersonatedByAdminId], references: [id], onDelete: SetNull)

  @@index([userId])
  @@index([impersonatedByAdminId])
  @@map("sessions")
}

model Role {
  id          String   @id @default(cuid())
  name        String   @unique
  description String?
  permissions Json?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  users           User[]
  rolePermissions RolePermission[]

  @@map("roles")
}

model RolePermission {
  id     String @id @default(cuid())
  roleId String
  module String
  action String

  role Role @relation(fields: [roleId], references: [id], onDelete: Cascade)

  @@unique([roleId, module, action])
  @@index([roleId])
  @@map("role_permissions")
}

// ============================================================================
// B. Products, Orders & Service Lifecycle
// ============================================================================

model Category {
  id        String   @id @default(cuid())
  name      String
  slug      String   @unique
  parentId  String?
  sortOrder Int      @default(0)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  parent   Category?  @relation("CategoryHierarchy", fields: [parentId], references: [id], onDelete: SetNull)
  children Category[] @relation("CategoryHierarchy")
  products Product[]

  @@index([parentId])
  @@map("categories")
}

model Product {
  id               String        @id @default(cuid())
  categoryId       String?
  name             String
  slug             String        @unique
  type             ProductType   @default(SERVICE)
  description      String?       @db.Text
  shortDescription String?
  imageUrl         String?
  status           ProductStatus @default(DRAFT)
  featured         Boolean       @default(false)
  sortOrder        Int           @default(0)
  createdAt        DateTime      @default(now())
  updatedAt        DateTime      @updatedAt

  category       Category?            @relation(fields: [categoryId], references: [id], onDelete: SetNull)
  packages       ProductPackage[]
  addons         ProductAddon[]
  requirements   ProductRequirement[]
  orderItems     OrderItem[]
  clientServices ClientService[]

  @@index([categoryId])
  @@map("products")
}

model ProductPackage {
  id            String       @id @default(cuid())
  productId     String
  tier          PackageTier  @default(STANDARD)
  name          String
  priceCents    BigInt
  currency      String       @default("USD")
  billingCycle  BillingCycle @default(MONTHLY)
  features      Json?
  deliverables  Json?
  setupFeeCents BigInt       @default(0)
  isPopular     Boolean      @default(false)
  sortOrder     Int          @default(0)
  createdAt     DateTime     @default(now())
  updatedAt     DateTime     @updatedAt

  product        Product         @relation(fields: [productId], references: [id], onDelete: Cascade)
  orderItems     OrderItem[]
  clientServices ClientService[]

  @@index([productId])
  @@map("product_packages")
}

model ProductAddon {
  id          String   @id @default(cuid())
  productId   String
  name        String
  description String?  @db.Text
  priceCents  BigInt
  currency    String   @default("USD")
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  product Product @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@index([productId])
  @@map("product_addons")
}

model ProductRequirement {
  id          String               @id @default(cuid())
  productId   String
  fieldType   RequirementFieldType
  label       String
  placeholder String?
  required    Boolean              @default(false)
  options     Json?
  sortOrder   Int                  @default(0)
  createdAt   DateTime             @default(now())

  product Product @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@index([productId])
  @@map("product_requirements")
}

model Order {
  id         String      @id @default(cuid())
  reference  String      @unique
  userId     String
  status     OrderStatus @default(PENDING)
  totalCents BigInt
  currency   String      @default("USD")
  briefJson  Json?
  notes      String?     @db.Text
  assignedTo String?
  createdAt  DateTime    @default(now())
  updatedAt  DateTime    @updatedAt

  user           User            @relation("UserOrders", fields: [userId], references: [id], onDelete: Cascade)
  assignee       User?           @relation("OrderAssignee", fields: [assignedTo], references: [id], onDelete: SetNull)
  items          OrderItem[]
  clientServices ClientService[]
  invoices       Invoice[]

  @@index([userId])
  @@index([assignedTo])
  @@map("orders")
}

model OrderItem {
  id             String   @id @default(cuid())
  orderId        String
  productId      String
  packageId      String?
  quantity       Int      @default(1)
  unitPriceCents BigInt
  addonIds       Json?
  createdAt      DateTime @default(now())

  order   Order           @relation(fields: [orderId], references: [id], onDelete: Cascade)
  product Product         @relation(fields: [productId], references: [id], onDelete: Restrict)
  package ProductPackage? @relation(fields: [packageId], references: [id], onDelete: SetNull)

  @@index([orderId])
  @@index([productId])
  @@index([packageId])
  @@map("order_items")
}

model ClientService {
  id                 String        @id @default(cuid())
  orderId            String
  userId             String
  productId          String
  packageId          String?
  cycle              BillingCycle
  status             ServiceStatus @default(PENDING)
  activatedAt        DateTime?
  nextDueAt          DateTime?
  scheduledAction    String?
  scheduledActionAt  DateTime?
  cancellationReason String?       @db.Text
  createdAt          DateTime      @default(now())
  updatedAt          DateTime      @updatedAt

  order   Order           @relation(fields: [orderId], references: [id], onDelete: Cascade)
  user    User            @relation(fields: [userId], references: [id], onDelete: Cascade)
  product Product         @relation(fields: [productId], references: [id], onDelete: Restrict)
  package ProductPackage? @relation(fields: [packageId], references: [id], onDelete: SetNull)

  @@index([orderId])
  @@index([userId])
  @@index([productId])
  @@index([packageId])
  @@map("client_services")
}

// ============================================================================
// C. Billing, Wallet & Multi-Currency
// ============================================================================

model Invoice {
  id            String        @id @default(cuid())
  invoiceNumber String        @unique
  userId        String
  orderId       String?
  subtotalCents BigInt
  taxCents      BigInt        @default(0)
  discountCents BigInt        @default(0)
  totalCents    BigInt
  currency      String        @default("USD")
  status        InvoiceStatus @default(UNPAID)
  paidAt        DateTime?
  dueAt         DateTime?
  formalization String?
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt

  user          User           @relation(fields: [userId], references: [id], onDelete: Cascade)
  order         Order?         @relation(fields: [orderId], references: [id], onDelete: SetNull)
  items         InvoiceItem[]
  paymentEvents PaymentEvent[]

  @@index([userId])
  @@index([orderId])
  @@map("invoices")
}

model InvoiceItem {
  id          String   @id @default(cuid())
  invoiceId   String
  description String
  amountCents BigInt
  quantity    Int      @default(1)
  createdAt   DateTime @default(now())

  invoice Invoice @relation(fields: [invoiceId], references: [id], onDelete: Cascade)

  @@index([invoiceId])
  @@map("invoice_items")
}

model BalanceMovement {
  id          String       @id @default(cuid())
  userId      String
  type        MovementType
  amountCents BigInt
  currency    String       @default("USD")
  reference   String?
  description String?
  createdAt   DateTime     @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("balance_movements")
}

model PaymentGateway {
  id                String   @id @default(cuid())
  slug              String   @unique
  name              String
  isBuiltin         Boolean  @default(true)
  modulePath        String?
  enabled           Boolean  @default(false)
  commissionRateBps Int      @default(0)
  providerFeeBps    Int      @default(0)
  minAmountCents    BigInt   @default(0)
  maxAmountCents    BigInt   @default(0)
  acceptedCountries Json?
  configEnc         String?  @db.Text
  sortOrder         Int      @default(0)
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt

  paymentEvents PaymentEvent[]

  @@map("payment_gateways")
}

model PaymentEvent {
  id             String             @id @default(cuid())
  gatewaySlug    String
  gatewayEventId String?
  invoiceId      String?
  amountCents    BigInt
  currency       String             @default("USD")
  status         PaymentEventStatus @default(INITIATED)
  metadata       Json?
  createdAt      DateTime           @default(now())

  gateway PaymentGateway @relation(fields: [gatewaySlug], references: [slug], onDelete: Restrict)
  invoice Invoice?       @relation(fields: [invoiceId], references: [id], onDelete: SetNull)

  @@index([gatewaySlug])
  @@index([invoiceId])
  @@map("payment_events")
}

model Coupon {
  id                   String     @id @default(cuid())
  code                 String     @unique
  type                 CouponType
  value                Float
  maxUses              Int?
  usedCount            Int        @default(0)
  minOrderCents        BigInt     @default(0)
  applicableProductIds Json?
  expiresAt            DateTime?
  enabled              Boolean    @default(true)
  createdAt            DateTime   @default(now())
  updatedAt            DateTime   @updatedAt

  @@map("coupons")
}

model CashVault {
  id          String        @id @default(cuid())
  reference   String?
  amountCents BigInt
  currency    String        @default("USD")
  type        CashVaultType
  notes       String?       @db.Text
  createdAt   DateTime      @default(now())

  @@map("cash_vault")
}

// ============================================================================
// D. CRM, Support & Communications
// ============================================================================

model Lead {
  id         String     @id @default(cuid())
  name       String
  email      String?
  phone      String?
  source     String?
  status     LeadStatus @default(NEW)
  assignedTo String?
  notes      String?    @db.Text
  createdAt  DateTime   @default(now())
  updatedAt  DateTime   @updatedAt

  assignee User? @relation(fields: [assignedTo], references: [id], onDelete: SetNull)

  @@index([assignedTo])
  @@map("leads")
}

model Department {
  id          String   @id @default(cuid())
  name        String   @unique
  description String?
  createdAt   DateTime @default(now())

  users             User[]
  tickets           Ticket[]
  predefinedReplies PredefinedReply[]

  @@map("departments")
}

model Ticket {
  id           String         @id @default(cuid())
  ticketNumber String         @unique
  userId       String
  departmentId String?
  subject      String
  body         String         @db.Text
  status       TicketStatus   @default(OPEN)
  priority     TicketPriority @default(MEDIUM)
  assignedTo   String?
  createdAt    DateTime       @default(now())
  updatedAt    DateTime       @updatedAt

  user       User            @relation("UserTickets", fields: [userId], references: [id], onDelete: Cascade)
  department Department?     @relation(fields: [departmentId], references: [id], onDelete: SetNull)
  assignee   User?           @relation("TicketAssignee", fields: [assignedTo], references: [id], onDelete: SetNull)
  messages   TicketMessage[]

  @@index([userId])
  @@index([departmentId])
  @@index([assignedTo])
  @@map("tickets")
}

model TicketMessage {
  id          String     @id @default(cuid())
  ticketId    String
  senderId    String?
  senderType  SenderType
  body        String     @db.Text
  attachments Json?
  createdAt   DateTime   @default(now())

  ticket Ticket @relation(fields: [ticketId], references: [id], onDelete: Cascade)
  sender User?  @relation(fields: [senderId], references: [id], onDelete: SetNull)

  @@index([ticketId])
  @@index([senderId])
  @@map("ticket_messages")
}

model PredefinedReply {
  id           String   @id @default(cuid())
  name         String
  body         String   @db.Text
  departmentId String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  department Department? @relation(fields: [departmentId], references: [id], onDelete: SetNull)

  @@index([departmentId])
  @@map("predefined_replies")
}

model EmailTemplate {
  id        String   @id @default(cuid())
  slug      String   @unique
  subject   String
  bodyHtml  String   @db.Text
  variables Json?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("email_templates")
}

model Notification {
  id        String    @id @default(cuid())
  userId    String
  type      String
  title     String
  body      String    @db.Text
  href      String?
  read      Boolean   @default(false)
  readAt    DateTime?
  createdAt DateTime  @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("notifications")
}

model KycDocument {
  id              String       @id @default(cuid())
  userId          String
  documentType    String
  filePath        String
  status          KycDocStatus @default(PENDING)
  reviewedBy      String?
  reviewedAt      DateTime?
  rejectionReason String?      @db.Text
  createdAt       DateTime     @default(now())

  user     User  @relation("UserKycDocuments", fields: [userId], references: [id], onDelete: Cascade)
  reviewer User? @relation("KycReviewer", fields: [reviewedBy], references: [id], onDelete: SetNull)

  @@index([userId])
  @@index([reviewedBy])
  @@map("kyc_documents")
}

model GdprRequest {
  id          String     @id @default(cuid())
  userId      String
  type        GdprType
  status      GdprStatus @default(PENDING)
  completedAt DateTime?
  createdAt   DateTime   @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("gdpr_requests")
}

model KnowledgeBase {
  id        String   @id @default(cuid())
  category  String
  title     String
  slug      String   @unique
  bodyHtml  String   @db.Text
  published Boolean  @default(false)
  sortOrder Int      @default(0)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("knowledge_base")
}

// ============================================================================
// E. SMM Panel
// ============================================================================

model SmmProvider {
  id           String       @id @default(cuid())
  name         String
  apiUrl       String
  apiKeyEnc    String       @db.Text
  balanceUsd   Float        @default(0)
  status       ActiveStatus @default(ACTIVE)
  lastSyncedAt DateTime?
  createdAt    DateTime     @default(now())
  updatedAt    DateTime     @updatedAt

  services SmmService[]

  @@map("smm_providers")
}

model SmmService {
  id              String       @id @default(cuid())
  providerId      String
  externalId      String
  name            String
  category        String
  ratePerThousand Float
  minQty          Int
  maxQty          Int
  marginPercent   Float        @default(0)
  status          ActiveStatus @default(ACTIVE)
  createdAt       DateTime     @default(now())
  updatedAt       DateTime     @updatedAt

  provider SmmProvider @relation(fields: [providerId], references: [id], onDelete: Cascade)
  orders   SmmOrder[]

  @@unique([providerId, externalId])
  @@index([providerId])
  @@map("smm_services")
}

model SmmOrder {
  id              String         @id @default(cuid())
  userId          String
  serviceId       String
  externalOrderId String?
  link            String
  quantity        Int
  chargeCents     BigInt
  currency        String         @default("USD")
  status          SmmOrderStatus @default(PENDING)
  startCount      Int?
  remains         Int?
  createdAt       DateTime       @default(now())
  updatedAt       DateTime       @updatedAt

  user    User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  service SmmService @relation(fields: [serviceId], references: [id], onDelete: Restrict)

  @@index([userId])
  @@index([serviceId])
  @@map("smm_orders")
}

// ============================================================================
// F. SEO Suite
// ============================================================================

model SeoProject {
  id           String   @id @default(cuid())
  userId       String
  name         String
  domain       String
  brandName    String?
  locationCode String   @default("us")
  languageCode String   @default("en")
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  user           User               @relation(fields: [userId], references: [id], onDelete: Cascade)
  context        SeoProjectContext?
  savedKeywords  SeoSavedKeyword[]
  rankDomains    SeoRankDomain[]
  audits         SeoAudit[]
  promptTrackers SeoPromptTracker[]
  reports        SeoReport[]

  @@index([userId])
  @@map("seo_projects")
}

model SeoProjectContext {
  id               String   @id @default(cuid())
  projectId        String   @unique
  businessOverview String?  @db.Text
  currentGoal      String?
  positioning      String?  @db.Text
  competitors      Json?
  keyPages         Json?
  updatedAt        DateTime @updatedAt

  project SeoProject @relation(fields: [projectId], references: [id], onDelete: Cascade)

  @@map("seo_project_context")
}

model SeoSavedKeyword {
  id         String   @id @default(cuid())
  projectId  String
  keyword    String
  volume     Int?
  cpc        Float?
  difficulty Int?
  intent     String?
  tags       Json?
  createdAt  DateTime @default(now())

  project SeoProject @relation(fields: [projectId], references: [id], onDelete: Cascade)

  @@index([projectId])
  @@map("seo_saved_keywords")
}

model SeoRankDomain {
  id           String        @id @default(cuid())
  projectId    String
  domain       String
  locationCode String        @default("us")
  device       DeviceType    @default(DESKTOP)
  schedule     CheckSchedule @default(DAILY)
  nextCheckAt  DateTime?
  createdAt    DateTime      @default(now())
  updatedAt    DateTime      @updatedAt

  project  SeoProject       @relation(fields: [projectId], references: [id], onDelete: Cascade)
  keywords SeoRankKeyword[]

  @@index([projectId])
  @@map("seo_rank_domains")
}

model SeoRankKeyword {
  id               String    @id @default(cuid())
  domainId         String
  keyword          String
  position         Int?
  previousPosition Int?
  url              String?
  volume           Int?
  kd               Int?
  lastCheckedAt    DateTime?
  createdAt        DateTime  @default(now())
  updatedAt        DateTime  @updatedAt

  domain SeoRankDomain @relation(fields: [domainId], references: [id], onDelete: Cascade)

  @@index([domainId])
  @@map("seo_rank_keywords")
}

model SeoAudit {
  id                String      @id @default(cuid())
  projectId         String
  targetUrl         String
  status            AuditStatus @default(PENDING)
  maxPages          Int         @default(100)
  pagesCrawled      Int         @default(0)
  issuesFound       Int         @default(0)
  avgResponseMs     Int?
  renderJs          Boolean     @default(false)
  includeLighthouse Boolean     @default(false)
  createdAt         DateTime    @default(now())
  updatedAt         DateTime    @updatedAt

  project SeoProject      @relation(fields: [projectId], references: [id], onDelete: Cascade)
  pages   SeoAuditPage[]
  issues  SeoAuditIssue[]

  @@index([projectId])
  @@map("seo_audits")
}

model SeoAuditPage {
  id         String   @id @default(cuid())
  auditId    String
  url        String
  statusCode Int?
  title      String?
  h1         String?
  wordCount  Int?
  imageCount Int?
  speedMs    Int?
  createdAt  DateTime @default(now())

  audit SeoAudit @relation(fields: [auditId], references: [id], onDelete: Cascade)

  @@index([auditId])
  @@map("seo_audit_pages")
}

model SeoAuditIssue {
  id                 String        @id @default(cuid())
  auditId            String
  issueType          String
  severity           IssueSeverity @default(WARNING)
  pagesAffectedCount Int           @default(0)
  affectedUrls       Json?
  createdAt          DateTime      @default(now())

  audit SeoAudit @relation(fields: [auditId], references: [id], onDelete: Cascade)

  @@index([auditId])
  @@map("seo_audit_issues")
}

model SeoPromptTracker {
  id        String          @id @default(cuid())
  projectId String
  frequency PromptFrequency @default(WEEKLY)
  engines   Json?
  nextRunAt DateTime?
  createdAt DateTime        @default(now())
  updatedAt DateTime        @updatedAt

  project SeoProject       @relation(fields: [projectId], references: [id], onDelete: Cascade)
  topics  SeoPromptTopic[]
  runs    SeoPromptRun[]

  @@index([projectId])
  @@map("seo_prompt_trackers")
}

model SeoPromptTopic {
  id        String   @id @default(cuid())
  trackerId String
  name      String
  createdAt DateTime @default(now())

  tracker SeoPromptTracker   @relation(fields: [trackerId], references: [id], onDelete: Cascade)
  prompts SeoTrackedPrompt[]

  @@index([trackerId])
  @@map("seo_prompt_topics")
}

model SeoTrackedPrompt {
  id        String   @id @default(cuid())
  topicId   String
  queryText String   @db.Text
  isBranded Boolean  @default(false)
  createdAt DateTime @default(now())

  topic        SeoPromptTopic         @relation(fields: [topicId], references: [id], onDelete: Cascade)
  observations SeoPromptObservation[]

  @@index([topicId])
  @@map("seo_tracked_prompts")
}

model SeoPromptRun {
  id         String   @id @default(cuid())
  trackerId  String
  executedAt DateTime @default(now())
  costUsd    Float    @default(0)
  createdAt  DateTime @default(now())

  tracker      SeoPromptTracker       @relation(fields: [trackerId], references: [id], onDelete: Cascade)
  observations SeoPromptObservation[]

  @@index([trackerId])
  @@map("seo_prompt_runs")
}

model SeoPromptObservation {
  id               String   @id @default(cuid())
  runId            String
  promptId         String
  engine           String
  brandMentioned   Boolean  @default(false)
  competitorsNamed Json?
  citedUrls        Json?
  rawResponse      String?  @db.LongText
  createdAt        DateTime @default(now())

  run    SeoPromptRun     @relation(fields: [runId], references: [id], onDelete: Cascade)
  prompt SeoTrackedPrompt @relation(fields: [promptId], references: [id], onDelete: Cascade)

  @@index([runId])
  @@index([promptId])
  @@map("seo_prompt_observations")
}

model SeoReport {
  id          String   @id @default(cuid())
  projectId   String
  title       String
  contentMd   String   @db.LongText
  generatedBy String?
  createdAt   DateTime @default(now())

  project   SeoProject @relation(fields: [projectId], references: [id], onDelete: Cascade)
  generator User?      @relation(fields: [generatedBy], references: [id], onDelete: SetNull)

  @@index([projectId])
  @@index([generatedBy])
  @@map("seo_reports")
}

model SeoResultCache {
  cacheKey     String   @id @db.Char(64)
  provider     String
  responseJson String   @db.LongText
  costUsd      Float    @default(0)
  expiresAt    DateTime
  createdAt    DateTime @default(now())

  @@map("seo_result_cache")
}

model SeoProviderBudget {
  provider      String   @id
  dailyCapUsd   Float    @default(10)
  monthlyCapUsd Float    @default(200)
  spentTodayUsd Float    @default(0)
  spentMonthUsd Float    @default(0)
  lastResetAt   DateTime @default(now())
  updatedAt     DateTime @updatedAt

  @@map("seo_provider_budgets")
}

// ============================================================================
// G. System Infrastructure
// ============================================================================

model Integration {
  id        String   @id @default(cuid())
  category  String
  provider  String
  enabled   Boolean  @default(false)
  configEnc String?  @db.Text
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@unique([category, provider])
  @@map("integrations")
}

model JobQueue {
  id          BigInt    @id @default(autoincrement())
  queueName   String
  payload     Json
  status      JobStatus @default(PENDING)
  attempts    Int       @default(0)
  maxAttempts Int       @default(3)
  runAfter    DateTime  @default(now())
  lockedAt    DateTime?
  lastError   String?   @db.Text
  completedAt DateTime?
  createdAt   DateTime  @default(now())

  @@index([queueName, status, runAfter])
  @@map("job_queue")
}

model AuditLog {
  id         BigInt    @id @default(autoincrement())
  actorType  ActorType
  actorId    String?
  action     String
  targetType String?
  targetId   String?
  metadata   Json?
  ip         String?
  userAgent  String?   @db.Text
  createdAt  DateTime  @default(now())

  @@index([actorType, actorId])
  @@index([targetType, targetId])
  @@map("audit_logs")
}

model Setting {
  key       String   @id
  value     Json
  updatedAt DateTime @updatedAt

  @@map("settings")
}

model Page {
  id             String   @id @default(cuid())
  slug           String   @unique
  title          String
  bodyHtml       String   @db.LongText
  seoTitle       String?
  seoDescription String?
  published      Boolean  @default(false)
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  @@map("pages")
}

model NavigationItem {
  id        String   @id @default(cuid())
  menuId    String
  label     String
  url       String
  parentId  String?
  target    String   @default("_self")
  sortOrder Int      @default(0)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  parent   NavigationItem?  @relation("NavigationHierarchy", fields: [parentId], references: [id], onDelete: SetNull)
  children NavigationItem[] @relation("NavigationHierarchy")

  @@index([menuId])
  @@index([parentId])
  @@map("navigation_items")
}

model Media {
  id         String   @id @default(cuid())
  filename   String
  path       String
  mimeType   String
  sizeBytes  BigInt
  driver     String   @default("local")
  uploadedBy String?
  altText    String?
  createdAt  DateTime @default(now())

  uploader User? @relation(fields: [uploadedBy], references: [id], onDelete: SetNull)

  @@index([uploadedBy])
  @@map("media")
}

model Currency {
  code              String   @id @db.Char(3)
  symbol            String
  name              String
  exchangeRateToUsd Float    @default(1)
  enabled           Boolean  @default(true)
  updatedAt         DateTime @updatedAt

  @@map("currencies")
}

model BlogPost {
  id            String    @id @default(cuid())
  slug          String    @unique
  title         String
  excerpt       String?   @db.Text
  bodyHtml      String    @db.LongText
  category      String?
  authorId      String?
  featuredImage String?
  published     Boolean   @default(false)
  publishedAt   DateTime?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  author User? @relation(fields: [authorId], references: [id], onDelete: SetNull)

  @@index([authorId])
  @@map("blog_posts")
}

// ============================================================================
// Automated Platform Update & Backup Infrastructure
// ============================================================================

model UpdateRelease {
  id                   String      @id @default(uuid())
  version              String      @unique
  channel              String      @default("stable")
  manifestJson         String      @db.LongText
  packageUrl           String      @db.Text
  packageChecksum      String      @db.VarChar(64)
  signature            String      @db.Text
  changelog            String?     @db.LongText
  minAppVersion        String?
  minNodeVersion       String?
  hasDatabaseMigration Boolean     @default(false)
  isSecurityPatch      Boolean     @default(false)
  releasedAt           DateTime
  createdAt            DateTime    @default(now())

  jobs                 UpdateJob[]

  @@index([channel])
  @@map("update_releases")
}

model UpdateJob {
  id              String         @id @default(uuid())
  targetVersion   String
  previousVersion String
  status          String         @default("PENDING")
  progressPercent Int            @default(0)
  currentStep     String?
  errorMessage    String?        @db.Text
  errorDetails    String?        @db.LongText
  logsJson        String?        @db.LongText
  backupId        String?
  releaseId       String?
  initiatedBy     String?
  startedAt       DateTime       @default(now())
  completedAt     DateTime?
  heartbeatAt     DateTime       @default(now())

  release         UpdateRelease? @relation(fields: [releaseId], references: [id], onDelete: SetNull)

  @@index([status])
  @@index([targetVersion])
  @@map("update_jobs")
}

model UpdateProviderConfig {
  id            String    @id @default(uuid())
  providerType  String
  name          String
  enabled       Boolean   @default(true)
  priority      Int       @default(1)
  configEnc     String?   @db.Text
  lastCheckedAt DateTime?
  lastStatus    String?
  lastError     String?   @db.Text
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  @@index([enabled, priority])
  @@map("update_provider_configs")
}

model SystemBackup {
  id             String    @id @default(uuid())
  label          String
  type           String    @default("PRE_UPDATE")
  version        String
  databaseFile   String?   @db.Text
  storageArchive String?   @db.Text
  manifestJson   String?   @db.LongText
  checksum       String?
  sizeBytes      BigInt?
  storageTarget  String    @default("LOCAL")
  status         String    @default("VERIFIED")
  createdAt      DateTime  @default(now())

  @@index([status])
  @@index([type])
  @@map("system_backups")
}

``

---

## 3. Initial Product & Service Catalog Seed (src/data/services.ts → Seed into Product, ProductPackage, Category, Currency)

``ts
export type ServiceCategory = "Presence" | "Promote" | "Analytics";

export type ServiceSlug =
  | "website"
  | "website-design"
  | "seo"
  | "google-my-business"
  | "google-search-ads"
  | "google-shopping-ads"
  | "facebook-ads"
  | "instagram-ads"
  | "youtube-ads"
  | "tiktok-marketing"
  | "linkedin-marketing"
  | "android-marketing"
  | "marketing-analytics"
  | "social-media-marketing";

export type ServiceIconName =
  | "globe"
  | "layout"
  | "search"
  | "map-pin"
  | "target"
  | "shopping-bag"
  | "share-2"
  | "instagram"
  | "video"
  | "sparkles"
  | "briefcase"
  | "smartphone"
  | "bar-chart-3"
  | "megaphone";

export interface ServiceTier {
  name: "Standard" | "Growth" | "Enterprise";
  priceUsd: number;
  period: "mo";
  description: string;
  popular?: boolean;
  features: string[];
}

export interface ServiceDeliverable {
  title: string;
  description: string;
}

export interface ServiceProcessStep {
  step: string;
  title: string;
  description: string;
}

export interface ServiceMetric {
  label: string;
  value: string;
  note?: string;
}

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServiceCatalogItem {
  slug: ServiceSlug;
  href: string;
  name: string;
  shortName: string;
  category: ServiceCategory;
  iconName: ServiceIconName;
  priceUsd: number;
  period: "mo";
  tagline: string;
  description: string;
  highlights: string[];
  tiers: [ServiceTier, ServiceTier, ServiceTier];
  deliverables: ServiceDeliverable[];
  process: [
    ServiceProcessStep,
    ServiceProcessStep,
    ServiceProcessStep,
    ServiceProcessStep,
  ];
  metrics: ServiceMetric[];
  faqs: ServiceFaq[];
}

export const SERVICE_FILTER_CATEGORIES = [
  "All",
  "Presence",
  "Promote",
  "Analytics",
] as const;

export type ServiceFilterCategory = (typeof SERVICE_FILTER_CATEGORIES)[number];

export type CurrencyCode = "USD" | "EUR" | "GBP" | "CAD" | "AUD" | "INR";

export const CURRENCY_RATES: Record<
  CurrencyCode,
  { symbol: string; rate: number; label: string }
> = {
  USD: { symbol: "$", rate: 1, label: "USD ($)" },
  EUR: { symbol: "â‚¬", rate: 0.92, label: "EUR (â‚¬)" },
  GBP: { symbol: "Â£", rate: 0.79, label: "GBP (Â£)" },
  CAD: { symbol: "CA$", rate: 1.38, label: "CAD (CA$)" },
  AUD: { symbol: "A$", rate: 1.52, label: "AUD (A$)" },
  INR: { symbol: "â‚¹", rate: 84, label: "INR (â‚¹)" },
};

export function formatServicePrice(
  priceUsd: number,
  currency: CurrencyCode = "USD",
  annualDiscount = false
): string {
  const { symbol, rate } = CURRENCY_RATES[currency];
  const discounted = annualDiscount ? priceUsd * 0.8 : priceUsd;
  const converted = Math.round(discounted * rate);
  return `${symbol}${converted.toLocaleString("en-US")}`;
}

export const SERVICES: ServiceCatalogItem[] = [
  {
    slug: "website",
    href: "/website",
    name: "Managed Website",
    shortName: "Managed Website",
    category: "Presence",
    iconName: "globe",
    priceUsd: 49,
    period: "mo",
    tagline: "Always-on hosting, security, and continuous updates without the dev overhead.",
    description:
      "Keep your business website fast, secure, and continuously updated. We handle cloud hosting, SSL, daily backups, Core Web Vitals tuning, and monthly content edits on one predictable plan.",
    highlights: [
      "99.98% uptime SLA with global edge caching",
      "SSL, WAF & automated daily off-site backups",
      "Unlimited minor copy & image updates included",
      "Core Web Vitals & mobile responsiveness monitoring",
    ],
    tiers: [
      {
        name: "Standard",
        priceUsd: 49,
        period: "mo",
        description: "Essential managed hosting, security, and uptime protection.",
        features: [
          "Managed cloud hosting + global CDN",
          "Free SSL certificate & malware scanning",
          "Daily automated backups (30-day retention)",
          "2 content updates per month (48h SLA)",
        ],
      },
      {
        name: "Growth",
        priceUsd: 99,
        period: "mo",
        popular: true,
        description: "For growing teams needing rapid edits and speed optimization.",
        features: [
          "Everything in Standard + staging environment",
          "Core Web Vitals & image compression pipeline",
          "6 content or landing section updates / mo",
          "Monthly uptime, speed & security audit report",
        ],
      },
      {
        name: "Enterprise",
        priceUsd: 199,
        period: "mo",
        description: "Multi-region resilience with dedicated engineering support.",
        features: [
          "Dedicated edge cluster & DDoS mitigation",
          "Unlimited content updates (same-day SLA)",
          "Custom integrations & webhook monitoring",
          "Dedicated Slack channel & quarterly tech review",
        ],
      },
    ],
    deliverables: [
      {
        title: "Managed Edge Hosting",
        description: "High-availability cloud hosting with automatic TLS and edge caching.",
      },
      {
        title: "Security & Backups",
        description: "Continuous vulnerability patching, WAF rules, and daily restore points.",
      },
      {
        title: "Speed Optimization",
        description: "Asset minification, next-gen image formats, and LCP/CLS tuning.",
      },
      {
        title: "On-Demand Content Edits",
        description: "Submit copy, pricing, or media changes anytime via your portal.",
      },
    ],
    process: [
      {
        step: "01",
        title: "Site Audit & Migration",
        description: "We benchmark your current site and migrate DNS with zero downtime.",
      },
      {
        step: "02",
        title: "Hardening & Speed Pass",
        description: "Configure SSL, WAF, CDN caching, and Core Web Vitals optimizations.",
      },
      {
        step: "03",
        title: "24/7 Monitoring Live",
        description: "Automated uptime, broken-link, and security checks run continuously.",
      },
      {
        step: "04",
        title: "Ongoing Edits & Reports",
        description: "Request updates anytime and review monthly health metrics.",
      },
    ],
    metrics: [
      { label: "Uptime SLA", value: "99.98%", note: "Edge-cached delivery" },
      { label: "Avg. LCP Speed", value: "1.2s", note: "Mobile & desktop" },
      { label: "Backup Cadence", value: "Daily", note: "1-click rollback" },
      { label: "Edit Turnaround", value: "< 24h", note: "Growth & Enterprise" },
    ],
    faqs: [
      {
        question: "Can you migrate my existing WordPress, Next.js, or static site?",
        answer:
          "Yes. Our engineers handle the full migration including DNS cutover, SSL provisioning, and redirect verification with zero downtime.",
      },
      {
        question: "What counts as a content update?",
        answer:
          "Text changes, swapping images, updating pricing tables, adding team members, publishing blog posts, or embedding forms and tracking scripts.",
      },
      {
        question: "Do I still own my domain and website code?",
        answer:
          "100%. You retain full ownership of your domain, brand assets, content, and codebase at all times.",
      },
      {
        question: "Is there a long-term lock-in contract?",
        answer:
          "No. All plans are month-to-month (or annual with a 20% discount) and can be upgraded or cancelled anytime.",
      },
    ],
  },
  {
    slug: "website-design",
    href: "/website-design",
    name: "Website Design",
    shortName: "Website Design",
    category: "Presence",
    iconName: "layout",
    priceUsd: 149,
    period: "mo",
    tagline: "Conversion-engineered custom websites designed to turn visitors into pipeline.",
    description:
      "Bespoke responsive design, clear messaging hierarchy, and fast modern frontend architecture. Built from the ground up for SEO, accessibility, and lead capture.",
    highlights: [
      "Custom Figma design system & responsive layouts",
      "Conversion-focused copywriting & wireframe architecture",
      "Built for Core Web Vitals & WCAG accessibility",
      "CRM, calendar & analytics integrations out of the box",
    ],
    tiers: [
      {
        name: "Standard",
        priceUsd: 149,
        period: "mo",
        description: "Clean 5-page business website built for credibility and leads.",
        features: [
          "Up to 5 custom-designed responsive pages",
          "Mobile-first UI & brand typography setup",
          "Lead capture forms & Google Analytics 4",
          "On-page SEO metadata & schema markup",
        ],
      },
      {
        name: "Growth",
        priceUsd: 299,
        period: "mo",
        popular: true,
        description: "Full marketing site with CMS, blog, and conversion funnels.",
        features: [
          "Up to 12 pages + dynamic CMS / blog",
          "Custom interactive components & pricing tables",
          "CRM & booking calendar integration",
          "Quarterly CRO layout refresh & A/B testing",
        ],
      },
      {
        name: "Enterprise",
        priceUsd: 549,
        period: "mo",
        description: "Multi-product or multi-region web platform with custom workflows.",
        features: [
          "Unlimited pages & multi-locale support",
          "Bespoke design system & component library",
          "Custom API integrations & gated portals",
          "Dedicated product designer & frontend engineer",
        ],
      },
    ],
    deliverables: [
      {
        title: "UX Wireframes & Copy",
        description: "Information architecture and conversion-focused page messaging.",
      },
      {
        title: "Custom Visual Design",
        description: "Tailored typography, color tokens, and interactive UI states.",
      },
      {
        title: "Production Build",
        description: "Clean, fast, accessible frontend engineered for search and speed.",
      },
      {
        title: "Launch & Tracking",
        description: "Full QA, redirect mapping, GA4 events, and Search Console setup.",
      },
    ],
    process: [
      {
        step: "01",
        title: "Discovery & Positioning",
        description: "Align on ICP, offer hierarchy, and conversion goals in a 45-min kickoff.",
      },
      {
        step: "02",
        title: "Wireframes & Design",
        description: "Review interactive prototypes and visual direction before code.",
      },
      {
        step: "03",
        title: "Build & Integrations",
        description: "Develop responsive pages, CMS collections, forms, and analytics.",
      },
      {
        step: "04",
        title: "QA & Launch",
        description: "Cross-browser testing, speed tuning, and live deployment in 7â€“14 days.",
      },
    ],
    metrics: [
      { label: "Launch Timeline", value: "7â€“14d", note: "From kickoff to live" },
      { label: "Lighthouse Score", value: "95+", note: "Performance & SEO" },
      { label: "Avg. CVR Lift", value: "+38%", note: "Post-redesign" },
      { label: "Responsive", value: "100%", note: "Mobile, tablet & desktop" },
    ],
    faqs: [
      {
        question: "How fast can my new website go live?",
        answer:
          "Standard 5-page sites typically launch within 7 to 10 business days; Growth sites with custom CMS and integrations launch in 14 days.",
      },
      {
        question: "Do you write the website copy or do I provide it?",
        answer:
          "We handle conversion copywriting and messaging structure based on a brief kickoff interview, and you review every word before launch.",
      },
      {
        question: "Are revisions included during design?",
        answer:
          "Yesâ€”two structured feedback rounds during design plus ongoing post-launch refinements are built into every plan.",
      },
      {
        question: "Can this pair with Managed SEO?",
        answer:
          "Yes. Every site is built with clean semantic HTML, schema markup, and fast Core Web Vitals so SEO campaigns compound faster.",
      },
    ],
  },
  {
    slug: "seo",
    href: "/seo",
    name: "SEO Tool & Managed SEO",
    shortName: "Managed SEO",
    category: "Presence",
    iconName: "search",
    priceUsd: 199,
    period: "mo",
    tagline: "Compound organic traffic with technical SEO, content clusters, and live rank tracking.",
    description:
      "Combine our built-in SEO workspace with hands-on execution. We fix technical crawl issues, target high-intent commercial keywords, build authority backlinks, and track rankings daily.",
    highlights: [
      "Full technical site audit & Core Web Vitals fixes",
      "Commercial keyword research & topic cluster roadmap",
      "SEO-optimized landing pages & editorial content",
      "Live rank tracking & Search Console reporting in portal",
    ],
    tiers: [
      {
        name: "Standard",
        priceUsd: 199,
        period: "mo",
        description: "Technical foundation, on-page optimization, and rank tracking.",
        features: [
          "Monthly technical crawl & issue remediation",
          "20 tracked commercial keywords",
          "On-page optimization for up to 10 pages",
          "Portal access to SEO Workspace & rank reports",
        ],
      },
      {
        name: "Growth",
        priceUsd: 399,
        period: "mo",
        popular: true,
        description: "Content velocity + authority building for competitive markets.",
        features: [
          "Everything in Standard + 75 tracked keywords",
          "4 long-form SEO articles or landing pages / mo",
          "High-authority editorial backlink outreach",
          "Competitor gap & AI search visibility tracking",
        ],
      },
      {
        name: "Enterprise",
        priceUsd: 799,
        period: "mo",
        description: "Programmatic SEO and multi-market organic acquisition.",
        features: [
          "250+ tracked keywords across regions",
          "10+ SEO content assets & programmatic templates / mo",
          "Digital PR & high-DR link acquisition",
          "Dedicated SEO strategist & bi-weekly sprint calls",
        ],
      },
    ],
    deliverables: [
      {
        title: "Technical SEO Audit",
        description: "Fix crawlability, indexation, canonicals, schema, and internal links.",
      },
      {
        title: "Keyword & Intent Map",
        description: "Target bottom-of-funnel queries that drive qualified demos and sales.",
      },
      {
        title: "Content Production",
        description: "Search-briefed articles, comparison pages, and service landing pages.",
      },
      {
        title: "Authority & Reporting",
        description: "Clean link acquisition and transparent GSC/GA4 organic attribution.",
      },
    ],
    process: [
      {
        step: "01",
        title: "Crawl & Benchmark",
        description: "Audit site health, backlink profile, and current keyword footprint.",
      },
      {
        step: "02",
        title: "Technical Fixes",
        description: "Resolve indexation bottlenecks, schema gaps, and speed issues.",
      },
      {
        step: "03",
        title: "Content & Links",
        description: "Publish high-intent pages and earn relevant domain authority.",
      },
      {
        step: "04",
        title: "Compound & Scale",
        description: "Double down on winning clusters and expand AI/SERP visibility.",
      },
    ],
    metrics: [
      { label: "Avg. Organic Lift", value: "+142%", note: "Within 6 months" },
      { label: "Technical Health", value: "98/100", note: "Crawl & schema score" },
      { label: "Rank Updates", value: "Daily", note: "In client portal" },
      { label: "Contract", value: "Flexible", note: "No annual lock-in" },
    ],
    faqs: [
      {
        question: "How long does SEO take to show measurable results?",
        answer:
          "Technical fixes and on-page improvements often lift impressions within 3â€“6 weeks, while compounding non-branded traffic typically accelerates over months 3â€“6.",
      },
      {
        question: "Do I get access to the SEO software tools too?",
        answer:
          "Yes. Every SEO plan includes access to your WebServicers SEO Workspace for keyword research, site audits, backlink checks, and rank tracking.",
      },
      {
        question: "Are backlinks white-hat?",
        answer:
          "Strictly. We focus on digital PR, editorial placements, and relevant industry directoriesâ€”never PBNs or spammy link farms.",
      },
      {
        question: "Can you optimize for AI search (ChatGPT, Perplexity, AI Overviews)?",
        answer:
          "Yes. Our Growth and Enterprise plans include structured entity markup and prompt-visibility tracking across major AI answer engines.",
      },
    ],
  },
  {
    slug: "google-my-business",
    href: "/google-my-business",
    name: "Google My Business",
    shortName: "Google Business",
    category: "Presence",
    iconName: "map-pin",
    priceUsd: 49,
    period: "mo",
    tagline: "Dominate Google Maps & local pack searches when nearby buyers are ready to act.",
    description:
      "Turn your Google Business Profile into a 24/7 local lead engine. We optimize categories, citations, weekly posts, Q&A, photo updates, and review workflows to win the Map Pack.",
    highlights: [
      "Complete Google Business Profile optimization & verification",
      "NAP citation consistency across 40+ local directories",
      "Weekly Google Posts, service updates & geo-tagged media",
      "Automated review request & response workflows",
    ],
    tiers: [
      {
        name: "Standard",
        priceUsd: 49,
        period: "mo",
        description: "Single-location profile optimization and local ranking protection.",
        features: [
          "1 Google Business Profile fully optimized",
          "Primary & secondary category + attribute tuning",
          "2 Google Posts & photo updates / mo",
          "Monthly Map Pack ranking & call tracking report",
        ],
      },
      {
        name: "Growth",
        priceUsd: 119,
        period: "mo",
        popular: true,
        description: "Active local SEO with citation building and review velocity.",
        features: [
          "Everything in Standard + 40+ directory citations",
          "Weekly Google Posts & Q&A management",
          "Review generation templates & reply management",
          "Local competitor heat-grid rank tracking",
        ],
      },
      {
        name: "Enterprise",
        priceUsd: 249,
        period: "mo",
        description: "Multi-location management for franchises and regional brands.",
        features: [
          "Up to 5 locations (customizable for more)",
          "Centralized bulk updates & holiday hour sync",
          "Location-specific landing page SEO guidance",
          "Dedicated local growth manager",
        ],
      },
    ],
    deliverables: [
      {
        title: "Profile Architecture",
        description: "Optimize business categories, service areas, products, and attributes.",
      },
      {
        title: "Citation Sync",
        description: "Align Name, Address, and Phone across top local directories.",
      },
      {
        title: "Weekly Activity",
        description: "Consistent Google Posts, offers, and fresh visual uploads.",
      },
      {
        title: "Review Engine",
        description: "Increase 5-star review velocity with compliant follow-up flows.",
      },
    ],
    process: [
      {
        step: "01",
        title: "Profile & Grid Audit",
        description: "Map current local rankings across your target radius.",
      },
      {
        step: "02",
        title: "Optimize & Clean Citations",
        description: "Fix duplicate listings and align NAP data everywhere.",
      },
      {
        step: "03",
        title: "Posts & Review Velocity",
        description: "Publish weekly updates and launch review request workflows.",
      },
      {
        step: "04",
        title: "Track Calls & Directions",
        description: "Measure phone calls, website clicks, and direction requests monthly.",
      },
    ],
    metrics: [
      { label: "Map Pack Visibility", value: "Top 3", note: "Target local radius" },
      { label: "Avg. Call Lift", value: "+64%", note: "First 90 days" },
      { label: "Citation Accuracy", value: "99%", note: "40+ directories" },
      { label: "Starting Price", value: "$49/mo", note: "Per location" },
    ],
    faqs: [
      {
        question: "Do I need a physical storefront to rank on Google Maps?",
        answer:
          "No. Service-area businesses (plumbers, consultants, agencies) can hide their street address and still rank across their service cities.",
      },
      {
        question: "Can you help if my Google Business Profile is suspended?",
        answer:
          "Yes. We audit guideline compliance, gather supporting documentation, and manage the reinstatement appeal with Google.",
      },
      {
        question: "Do you reply to customer reviews for us?",
        answer:
          "On Growth and Enterprise plans, we craft keyword-aware, brand-safe responses to both positive and negative reviews.",
      },
      {
        question: "How many locations can you manage?",
        answer:
          "We support everything from single local shops to 50+ location regional franchises with consolidated reporting.",
      },
    ],
  },
  {
    slug: "google-search-ads",
    href: "/google-search-ads",
    name: "Google Search Ads",
    shortName: "Google Search Ads",
    category: "Promote",
    iconName: "target",
    priceUsd: 149,
    period: "mo",
    tagline: "Capture high-intent buyers at the exact moment they search for what you sell.",
    description:
      "Precision-built Google Search campaigns with tight negative keyword lists, SKAG/intent-grouped ad sets, conversion tracking, and continuous bid optimization to maximize ROAS.",
    highlights: [
      "High-intent keyword architecture & negative keyword pruning",
      "Responsive search ads with high Quality Score copy",
      "Server-side & GA4 conversion tracking setup",
      "Weekly bid, budget & search-term optimization",
    ],
    tiers: [
      {
        name: "Standard",
        priceUsd: 149,
        period: "mo",
        description: "Ideal for focused local or niche search campaigns (up to $2k/mo spend).",
        features: [
          "Up to 2 core search campaigns",
          "Keyword & negative keyword management",
          "Conversion tracking & call-click attribution",
          "Monthly performance & ROAS summary",
        ],
      },
      {
        name: "Growth",
        priceUsd: 299,
        period: "mo",
        popular: true,
        description: "Full-funnel search + retargeting for scaling lead volume (up to $10k/mo spend).",
        features: [
          "Up to 6 campaigns + competitor & brand protection",
          "Dedicated landing page A/B copy recommendations",
          "Weekly search-term mining & bid tuning",
          "Live Looker/portal dashboard + bi-weekly sync",
        ],
      },
      {
        name: "Enterprise",
        priceUsd: 599,
        period: "mo",
        description: "High-budget multi-region search management ($10k+/mo spend).",
        features: [
          "Unlimited campaigns & Performance Max integration",
          "Offline CRM conversion import (GCLID)",
          "Custom scripts for automated pacing & anomaly alerts",
          "Dedicated paid search lead & weekly reporting",
        ],
      },
    ],
    deliverables: [
      {
        title: "Campaign Architecture",
        description: "Intent-segmented ad groups built for maximum Quality Score and low CPC.",
      },
      {
        title: "Ad Copy & Extensions",
        description: "Compelling RSAs with sitelinks, callouts, and structured snippets.",
      },
      {
        title: "Conversion Tracking",
        description: "Accurate form, call, and purchase tracking tied to actual revenue.",
      },
      {
        title: "Waste Elimination",
        description: "Ongoing negative keyword hygiene so budget never leaks on irrelevant clicks.",
      },
    ],
    process: [
      {
        step: "01",
        title: "Account & Margin Audit",
        description: "Review historical spend, target CPA/ROAS, and unit economics.",
      },
      {
        step: "02",
        title: "Build & Tracking",
        description: "Launch clean campaign structures with verified conversion events.",
      },
      {
        step: "03",
        title: "Weekly Optimization",
        description: "Prune wasted search terms, test ad copy, and tune bidding strategies.",
      },
      {
        step: "04",
        title: "Scale Winners",
        description: "Shift budget toward highest-converting keywords and geographies.",
      },
    ],
    metrics: [
      { label: "Avg. ROAS", value: "4.2x", note: "Across managed accounts" },
      { label: "Wasted Spend Cut", value: "-31%", note: "First 30 days" },
      { label: "Launch Speed", value: "5 Days", note: "From kickoff to live" },
      { label: "Ad Account Ownership", value: "100%", note: "Always in your name" },
    ],
    faqs: [
      {
        question: "Is my Google Ads spend included in the monthly fee?",
        answer:
          "No. Your ad spend is billed directly by Google to your own payment method so you have 100% transparency and account ownership.",
      },
      {
        question: "Can you fix an existing Google Ads account that is losing money?",
        answer:
          "Yes. Most new clients come to us with bloated Performance Max or broad-match waste. We audit and restructure within the first week.",
      },
      {
        question: "Do you set up conversion tracking?",
        answer:
          "Yes. We configure Google Tag Manager, GA4 events, enhanced conversions, and call tracking before spending a dollar.",
      },
      {
        question: "How often do you optimize bids and keywords?",
        answer:
          "We monitor pacing daily and run structured search-term, bid, and ad-copy optimizations every week.",
      },
    ],
  },
  {
    slug: "google-shopping-ads",
    href: "/google-shopping-ads",
    name: "Google Shopping Ads",
    shortName: "Google Shopping",
    category: "Promote",
    iconName: "shopping-bag",
    priceUsd: 249,
    period: "mo",
    tagline: "Turn your product catalog into a high-margin revenue engine on Google Shopping.",
    description:
      "We optimize your Merchant Center feed, segment SKUs by margin and velocity, and manage Standard Shopping + Performance Max campaigns to drive profitable ecommerce scale.",
    highlights: [
      "Google Merchant Center feed optimization & error resolution",
      "Margin-based SKU segmentation & custom labels",
      "Dynamic remarketing & Performance Max asset tuning",
      "Product-level ROAS & contribution margin reporting",
    ],
    tiers: [
      {
        name: "Standard",
        priceUsd: 249,
        period: "mo",
        description: "Feed cleanup and Shopping campaigns for catalogs up to 500 SKUs.",
        features: [
          "Merchant Center setup & disapproval fixes",
          "Title, GTIN & attribute optimization (up to 500 SKUs)",
          "Standard Shopping + PMax campaign management",
          "Monthly SKU-level ROAS report",
        ],
      },
      {
        name: "Growth",
        priceUsd: 449,
        period: "mo",
        popular: true,
        description: "Margin-segmented scaling for growing Shopify & WooCommerce stores.",
        features: [
          "Up to 5,000 SKUs with custom margin labels",
          "Dynamic retargeting & negative keyword sculpting",
          "Feed rules & automated price-competitiveness checks",
          "Bi-weekly ecommerce growth review",
        ],
      },
      {
        name: "Enterprise",
        priceUsd: 899,
        period: "mo",
        description: "Multi-country, high-SKU retail growth with custom feed engineering.",
        features: [
          "Unlimited SKUs & multi-currency feeds",
          "Supplemental feeds & inventory-velocity bidding",
          "YouTube + Shopping full-funnel integration",
          "Dedicated ecommerce paid media lead",
        ],
      },
    ],
    deliverables: [
      {
        title: "Feed Optimization",
        description: "Keyword-rich product titles, clean categories, and zero Merchant Center errors.",
      },
      {
        title: "Margin Segmentation",
        description: "Separate hero, high-margin, and clearance SKUs so bids match profit.",
      },
      {
        title: "PMax & Standard Split",
        description: "Balanced campaign architecture that prevents PMax from hoarding low-intent spend.",
      },
      {
        title: "Revenue Attribution",
        description: "Accurate purchase value tracking with server-side enhanced conversions.",
      },
    ],
    process: [
      {
        step: "01",
        title: "Feed & Store Audit",
        description: "Inspect Merchant Center health, checkout tracking, and SKU margins.",
      },
      {
        step: "02",
        title: "Feed Enrichment",
        description: "Rewrite titles, fix attributes, and apply custom profit labels.",
      },
      {
        step: "03",
        title: "Campaign Launch",
        description: "Deploy segmented Shopping and PMax campaigns with strict ROAS targets.",
      },
      {
        step: "04",
        title: "SKU-Level Scaling",
        description: "Promote top converters and suppress zero-return products weekly.",
      },
    ],
    metrics: [
      { label: "Avg. Shopping ROAS", value: "5.1x", note: "Ecommerce benchmark" },
      { label: "Feed Approval", value: "99.4%", note: "Merchant Center health" },
      { label: "Platforms", value: "Shopify+", note: "Woo, BigCommerce, Custom" },
      { label: "Reporting", value: "SKU-Level", note: "Profit-aware" },
    ],
    faqs: [
      {
        question: "Do you fix Google Merchant Center suspensions or misrepresentations?",
        answer:
          "Yes. We audit policy compliance (shipping, returns, checkout, contact info) and resolve feed disapprovals before scaling.",
      },
      {
        question: "Which ecommerce platforms do you support?",
        answer:
          "Shopify, WooCommerce, BigCommerce, Magento, and custom headless storefronts via XML/API feeds.",
      },
      {
        question: "How do you stop Performance Max from wasting budget?",
        answer:
          "We use brand exclusions, account-level negative lists, and margin-segmented asset groups paired with Standard Shopping fallbacks.",
      },
      {
        question: "Can we target multiple countries?",
        answer:
          "Yesâ€”our Enterprise plan supports multi-country, multi-currency feeds and localized shipping rules.",
      },
    ],
  },
  {
    slug: "facebook-ads",
    href: "/facebook-ads",
    name: "Facebook Advertising",
    shortName: "Facebook Ads",
    category: "Promote",
    iconName: "share-2",
    priceUsd: 149,
    period: "mo",
    tagline: "Full-funnel Facebook ad campaigns engineered for predictable CAC and scalable demand.",
    description:
      "Reach your ideal buyers with scroll-stopping creative, Meta Pixel & Conversions API tracking, lookalike audiences, and disciplined creative testing.",
    highlights: [
      "Meta Pixel + Conversions API (CAPI) server-side setup",
      "Prospecting, retargeting & lookalike funnel structure",
      "Static, carousel & short-form video ad creative testing",
      "Weekly creative fatigue & CPA optimization",
    ],
    tiers: [
      {
        name: "Standard",
        priceUsd: 149,
        period: "mo",
        description: "Core prospecting and retargeting for local or niche offers.",
        features: [
          "Meta Business Manager & CAPI tracking audit",
          "2 core campaigns (Prospecting + Retargeting)",
          "4 ad creative variations / mo",
          "Monthly CPA, CTR & ROAS reporting",
        ],
      },
      {
        name: "Growth",
        priceUsd: 299,
        period: "mo",
        popular: true,
        description: "Structured creative testing and scaling for brands ready to grow.",
        features: [
          "Full-funnel Meta architecture + Advantage+ testing",
          "10 ad creative variations (static + motion) / mo",
          "Custom & Lookalike audience engineering",
          "Bi-weekly creative performance reviews",
        ],
      },
      {
        name: "Enterprise",
        priceUsd: 599,
        period: "mo",
        description: "High-velocity creative sprints for $15k+/mo Meta advertisers.",
        features: [
          "Weekly creative testing matrix (20+ variants / mo)",
          "Dynamic product catalog & lead-form CRM sync",
          "Incrementality & blended MER tracking",
          "Dedicated paid social strategist & designer",
        ],
      },
    ],
    deliverables: [
      {
        title: "CAPI & Event Setup",
        description: "Accurate server-side purchase and lead tracking post-iOS14.",
      },
      {
        title: "Creative Testing",
        description: "Hooks, angles, and formats tested systematically to beat ad fatigue.",
      },
      {
        title: "Audience Architecture",
        description: "Broad, interest, and high-LTV lookalike cohorts structured cleanly.",
      },
      {
        title: "Retargeting Flows",
        description: "Recover cart abandoners and site visitors with tailored social proof.",
      },
    ],
    process: [
      {
        step: "01",
        title: "Pixel & Funnel Audit",
        description: "Verify domain, CAPI deduplication, and historical creative winners.",
      },
      {
        step: "02",
        title: "Creative & Offer Brief",
        description: "Develop high-contrast hooks and direct-response ad copy.",
      },
      {
        step: "03",
        title: "Launch & Test",
        description: "Run controlled creative sprints to identify sub-target CPA winners.",
      },
      {
        step: "04",
        title: "Scale Budgets",
        description: "Graduate winning ads into scaling campaigns while refreshing fatigue.",
      },
    ],
    metrics: [
      { label: "Avg. CTR Lift", value: "+46%", note: "With creative sprints" },
      { label: "Tracking Match", value: "9.2/10", note: "Meta CAPI quality" },
      { label: "Creative Cadence", value: "Weekly", note: "Fresh hooks tested" },
      { label: "Ad Account", value: "Yours", note: "Full asset ownership" },
    ],
    faqs: [
      {
        question: "Do you design the ad creatives or do we need to supply them?",
        answer:
          "We design static, carousel, and motion graphics using your brand assets and product photos, and we provide exact shot lists if UGC/video is needed.",
      },
      {
        question: "Do you set up the Meta Conversions API (CAPI)?",
        answer:
          "Yes. Server-side CAPI setup and event deduplication are included so Meta's algorithm receives clean conversion signals.",
      },
      {
        question: "Can we run Facebook Lead Forms straight into our CRM?",
        answer:
          "Yes, we connect Meta Instant Forms to HubSpot, Salesforce, Pipedrive, or webhooks so leads hit your sales team in real time.",
      },
      {
        question: "What minimum ad spend do you recommend?",
        answer:
          "We typically recommend at least $1,000/month in direct Meta ad spend so campaigns exit the learning phase reliably.",
      },
    ],
  },
  {
    slug: "instagram-ads",
    href: "/instagram-ads",
    name: "Instagram Advertising",
    shortName: "Instagram Ads",
    category: "Promote",
    iconName: "instagram",
    priceUsd: 149,
    period: "mo",
    tagline: "Visual-first Reels, Stories, and Feed ads built for modern mobile discovery.",
    description:
      "Capture attention where your customers scroll daily. We craft native 9:16 Reels, Stories, and carousel ads tailored to Instagram's visual culture and shopping behavior.",
    highlights: [
      "Native 9:16 Reels & Stories creative production",
      "Instagram Shop & product tag integration",
      "Creator-style UGC & aesthetic brand storytelling",
      "Placement-specific optimization & ROAS tracking",
    ],
    tiers: [
      {
        name: "Standard",
        priceUsd: 149,
        period: "mo",
        description: "Targeted Feed & Stories campaigns for growing consumer brands.",
        features: [
          "Instagram placement-dedicated campaigns",
          "4 vertical Stories/Feed creatives / mo",
          "Pixel & CAPI conversion tracking",
          "Monthly engagement & ROAS report",
        ],
      },
      {
        name: "Growth",
        priceUsd: 299,
        period: "mo",
        popular: true,
        description: "Reels-first creative testing + dynamic retargeting.",
        features: [
          "Reels, Stories & Explore full-funnel campaigns",
          "10 native vertical & carousel creatives / mo",
          "Instagram Shop & catalog retargeting",
          "Bi-weekly creative & audience optimization",
        ],
      },
      {
        name: "Enterprise",
        priceUsd: 599,
        period: "mo",
        description: "Always-on Reels studio and creator whitelisting at scale.",
        features: [
          "20+ Reels & Stories variants / mo",
          "Partnership / creator whitelisting ad setup",
          "Multi-market localization & catalog splits",
          "Dedicated paid social lead",
        ],
      },
    ],
    deliverables: [
      {
        title: "9:16 Vertical Creative",
        description: "Thumb-stopping Reels and Stories engineered for mobile sound-on/off.",
      },
      {
        title: "Catalog & Shop Sync",
        description: "Tag products directly in ads for seamless in-app discovery.",
      },
      {
        title: "Audience Layering",
        description: "Target high-intent shoppers, engagers, and lookalike cohorts.",
      },
      {
        title: "Placement Reporting",
        description: "Compare Reels vs. Stories vs. Feed efficiency transparently.",
      },
    ],
    process: [
      {
        step: "01",
        title: "Visual & Offer Audit",
        description: "Align brand aesthetic with high-converting direct-response hooks.",
      },
      {
        step: "02",
        title: "Vertical Creative Build",
        description: "Produce native Reels, Stories, and carousel variations.",
      },
      {
        step: "03",
        title: "Placement Testing",
        description: "Test hooks in the first 3 seconds to maximize thumbstop rate.",
      },
      {
        step: "04",
        title: "Scale & Refresh",
        description: "Rotate winning creative angles before frequency climbs.",
      },
    ],
    metrics: [
      { label: "3s Thumbstop", value: "38%+", note: "Reels benchmark" },
      { label: "Mobile-First", value: "9:16", note: "Native vertical" },
      { label: "Creative Refresh", value: "Bi-weekly", note: "Anti-fatigue" },
      { label: "Setup Time", value: "5â€“7d", note: "Kickoff to launch" },
    ],
    faqs: [
      {
        question: "How is Instagram Advertising different from Facebook Ads?",
        answer:
          "Instagram requires native vertical 9:16 creative, faster visual hooks in the first 2 seconds, and aesthetic alignmentâ€”especially for Reels and Stories.",
      },
      {
        question: "Can you run creator whitelisting / Partnership Ads?",
        answer:
          "Yes, on Growth and Enterprise plans we set up Partnership Ads so you can amplify creator posts with paid targeting.",
      },
      {
        question: "Do you handle Instagram Shop tagging?",
        answer:
          "Yes, we connect your product catalog to Commerce Manager and enable product tags in eligible ad formats.",
      },
      {
        question: "Can I combine Instagram and Facebook under one strategy?",
        answer:
          "Absolutely. Many clients pair both for unified Meta budget efficiency while keeping placement-tailored creative.",
      },
    ],
  },
  {
    slug: "youtube-ads",
    href: "/youtube-ads",
    name: "YouTube Advertising",
    shortName: "YouTube Ads",
    category: "Promote",
    iconName: "video",
    priceUsd: 199,
    period: "mo",
    tagline: "Turn high-intent video storytelling into measurable demand and conversions.",
    description:
      "Reach buyers on the world's largest video platform with skippable in-stream, Shorts, and Demand Gen campaigns backed by custom-intent audience targeting.",
    highlights: [
      "In-Stream, YouTube Shorts & Demand Gen campaigns",
      "Custom-intent audiences built from Google search behavior",
      "Hook-scripted video editing & CTA overlay setup",
      "View-through & direct conversion attribution",
    ],
    tiers: [
      {
        name: "Standard",
        priceUsd: 199,
        period: "mo",
        description: "Targeted YouTube In-Stream & Shorts campaigns for brand & leads.",
        features: [
          "Up to 2 YouTube video campaigns",
          "Custom-intent & remarketing audience setup",
          "Video hook & CTA companion banner setup",
          "Monthly CPV, view-rate & conversion report",
        ],
      },
      {
        name: "Growth",
        priceUsd: 399,
        period: "mo",
        popular: true,
        description: "Full-funnel video demand generation with active hook testing.",
        features: [
          "In-Stream + YouTube Shorts + Demand Gen",
          "4 edited video hook variations / mo from your footage",
          "Placement exclusions (kids/gaming channels filtered)",
          "Bi-weekly optimization & attribution review",
        ],
      },
      {
        name: "Enterprise",
        priceUsd: 749,
        period: "mo",
        description: "High-reach video scaling with brand-lift and cross-channel attribution.",
        features: [
          "Multi-market YouTube + Search synergy",
          "8+ edited video & Shorts cuts / mo",
          "Sequential video retargeting funnels",
          "Dedicated video growth strategist",
        ],
      },
    ],
    deliverables: [
      {
        title: "Custom-Intent Targeting",
        description: "Target users actively researching your competitors or category on Google.",
      },
      {
        title: "5-Second Hook Editing",
        description: "Re-cut existing footage with high-retention opening hooks and captions.",
      },
      {
        title: "Placement Hygiene",
        description: "Exclude low-quality mobile apps and irrelevant channels automatically.",
      },
      {
        title: "Conversion Attribution",
        description: "Track engaged-view and click-through conversions cleanly in GA4.",
      },
    ],
    process: [
      {
        step: "01",
        title: "Audience & Video Audit",
        description: "Define target buyer segments and evaluate existing video assets.",
      },
      {
        step: "02",
        title: "Hook & Cut Production",
        description: "Script and edit 5-second hooks for In-Stream and Shorts.",
      },
      {
        step: "03",
        title: "Campaign Launch",
        description: "Deploy with strict placement exclusions and conversion tracking.",
      },
      {
        step: "04",
        title: "Optimize & Retarget",
        description: "Retarget video viewers with Search and Display closing offers.",
      },
    ],
    metrics: [
      { label: "Avg. View Rate", value: "34%", note: "In-Stream skippable" },
      { label: "Avg. CPV", value: "$0.03", note: "Targeted B2B/B2C" },
      { label: "Formats", value: "3x", note: "In-Stream, Shorts, Demand" },
      { label: "Brand Hygiene", value: "100%", note: "Excluded junk placements" },
    ],
    faqs: [
      {
        question: "Do we need a big studio video shoot to start YouTube Ads?",
        answer:
          "No. Founder talking-head videos, product demos, or customer testimonials edited with strong 5-second hooks often outperform polished commercials.",
      },
      {
        question: "How do you prevent ads from showing on kids' channels?",
        answer:
          "We apply curated exclusion lists, content suitability filters, and negative placement scripts from day one.",
      },
      {
        question: "Are YouTube Shorts ads included?",
        answer:
          "Yes, vertical Shorts placements are supported on all plans and actively tested on Growth and Enterprise.",
      },
      {
        question: "Can YouTube Ads target people who searched specific keywords on Google?",
        answer:
          "Yesâ€”using Google Custom Segments, we can serve video ads to users based on their recent Google search activity.",
      },
    ],
  },
  {
    slug: "tiktok-marketing",
    href: "/tiktok-marketing",
    name: "TikTok Marketing",
    shortName: "TikTok Marketing",
    category: "Promote",
    iconName: "sparkles",
    priceUsd: 249,
    period: "mo",
    tagline: "High-velocity short-form creative and TikTok Ads built for rapid customer acquisition.",
    description:
      "Win attention on TikTok with native, lo-fi storytelling, Spark Ads, TikTok Pixel tracking, and rapid creative iteration that turns viral reach into measurable sales.",
    highlights: [
      "TikTok Ads Manager & TikTok Pixel / Events API setup",
      "Native Spark Ads & creator-style creative briefs",
      "TikTok Shop & catalog sales campaign support",
      "Weekly creative hook & sound trend iteration",
    ],
    tiers: [
      {
        name: "Standard",
        priceUsd: 249,
        period: "mo",
        description: "Launch TikTok Ads with pixel tracking and core creative testing.",
        features: [
          "TikTok Pixel & Events API verification",
          "2 core acquisition & retargeting campaigns",
          "4 native vertical ad edits / mo",
          "Monthly CPA, thumbstop & ROAS report",
        ],
      },
      {
        name: "Growth",
        priceUsd: 449,
        period: "mo",
        popular: true,
        description: "Continuous creative sprints and Spark Ads scaling.",
        features: [
          "Full-funnel TikTok + Spark Ads amplification",
          "10 native video variations / mo",
          "Creator brief templates & UGC sourcing guidance",
          "Bi-weekly creative & trend optimization",
        ],
      },
      {
        name: "Enterprise",
        priceUsd: 849,
        period: "mo",
        description: "High-spend TikTok Shop & creator-led acquisition engine.",
        features: [
          "20+ native creative cuts & hook tests / mo",
          "TikTok Shop & affiliate campaign management",
          "Cross-channel halo attribution analysis",
          "Dedicated TikTok growth lead",
        ],
      },
    ],
    deliverables: [
      {
        title: "Events API Tracking",
        description: "Clean server-side purchase and lead tracking for TikTok's algorithm.",
      },
      {
        title: "Native Creative Cuts",
        description: "Fast-paced edits with native captions, hooks, and trend pacing.",
      },
      {
        title: "Spark Ads Setup",
        description: "Boost top-performing organic or creator posts with paid precision.",
      },
      {
        title: "Creative Analytics",
        description: "2-second, 6-second, and completion-rate diagnostics on every ad.",
      },
    ],
    process: [
      {
        step: "01",
        title: "Pixel & Creative Audit",
        description: "Configure Events API and map winning TikTok angles for your niche.",
      },
      {
        step: "02",
        title: "Script & Edit Sprints",
        description: "Produce native-feeling vertical videos with multiple opening hooks.",
      },
      {
        step: "03",
        title: "Broad + Interest Tests",
        description: "Let TikTok's algorithm find buyers while controlling CPA guardrails.",
      },
      {
        step: "04",
        title: "Iterate Weekly",
        description: "Refresh fatigued hooks rapidly to sustain low-cost acquisition.",
      },
    ],
    metrics: [
      { label: "Avg. CPM", value: "$4.80", note: "Below Meta & LinkedIn" },
      { label: "Creative Sprint", value: "Weekly", note: "Hook & pacing tests" },
      { label: "Spark Ads", value: "Included", note: "Organic + paid boost" },
      { label: "Events API", value: "Verified", note: "Server-side tracking" },
    ],
    faqs: [
      {
        question: "Do I need an active organic TikTok account to run TikTok Ads?",
        answer:
          "It helps for Spark Ads, but you can also run ads via a brand identity profile without posting daily organically.",
      },
      {
        question: "Does TikTok work for B2B or only B2C?",
        answer:
          "While B2C, ecommerce, and apps see the fastest volume, B2B SaaS and local services also perform well when using educational, founder-led hooks.",
      },
      {
        question: "How quickly do TikTok creatives fatigue?",
        answer:
          "Usually faster than Metaâ€”every 2 to 3 weeks at scaleâ€”which is why our Growth and Enterprise plans bake in continuous hook refreshes.",
      },
      {
        question: "Do you support TikTok Shop?",
        answer:
          "Yes, we help connect your product catalog and run Video Shopping Ads and LIVE/Shop campaigns.",
      },
    ],
  },
  {
    slug: "linkedin-marketing",
    href: "/linkedin-marketing",
    name: "LinkedIn Marketing",
    shortName: "LinkedIn Marketing",
    category: "Promote",
    iconName: "briefcase",
    priceUsd: 299,
    period: "mo",
    tagline: "Account-based B2B campaigns targeting exact decision-makers by title, company, and seniority.",
    description:
      "Put your offer in front of VPs, founders, and enterprise buyers. We manage Sponsored Content, Thought Leader Ads, Lead Gen Forms, and ABM target-account lists.",
    highlights: [
      "Job-title, industry, company-size & ABM list targeting",
      "Thought Leader Ads & Sponsored Content",
      "LinkedIn Insight Tag & CRM lead-form sync",
      "Pipeline & SQL attribution beyond vanity clicks",
    ],
    tiers: [
      {
        name: "Standard",
        priceUsd: 299,
        period: "mo",
        description: "Precision B2B lead generation for focused ICP segments.",
        features: [
          "LinkedIn Insight Tag & conversion tracking",
          "2 core ICP campaigns + retargeting",
          "4 B2B ad creatives + Lead Gen Form setup",
          "Monthly CPL, CTR & company-engagement report",
        ],
      },
      {
        name: "Growth",
        priceUsd: 549,
        period: "mo",
        popular: true,
        description: "Full ABM + Thought Leader Ads for B2B SaaS and services.",
        features: [
          "Account-Based Marketing (ABM) company list uploads",
          "Thought Leader Ads boosting executive posts",
          "8 creative variants (carousels, video, single image) / mo",
          "CRM pipeline sync & bi-weekly strategy calls",
        ],
      },
      {
        name: "Enterprise",
        priceUsd: 999,
        period: "mo",
        description: "Multi-region enterprise demand gen & Conversation Ads.",
        features: [
          "Multi-persona ABM tiers + Conversation Ads",
          "16+ B2B creatives & landing page alignment",
          "Offline CRM opportunity & revenue attribution",
          "Dedicated B2B paid media director",
        ],
      },
    ],
    deliverables: [
      {
        title: "ICP & ABM Lists",
        description: "Clean firmographic targeting with strict job-function and seniority exclusions.",
      },
      {
        title: "Thought Leader Ads",
        description: "Amplify credible founder and subject-matter posts for 2â€“3x higher CTR.",
      },
      {
        title: "Lead Gen & CRM Sync",
        description: "One-click pre-filled forms routed straight into HubSpot or Salesforce.",
      },
      {
        title: "Company-Level Insights",
        description: "See which target accounts are engaging and clicking every week.",
      },
    ],
    process: [
      {
        step: "01",
        title: "ICP & Offer Alignment",
        description: "Define target titles, company sizes, and high-converting B2B offers.",
      },
      {
        step: "02",
        title: "Insight Tag & ABM Setup",
        description: "Install tracking, upload target account lists, and build exclusions.",
      },
      {
        step: "03",
        title: "Launch Multi-Format Ads",
        description: "Run Thought Leader, Document, and Single-Image ads in parallel.",
      },
      {
        step: "04",
        title: "Optimize for Pipeline",
        description: "Shift spend toward segments producing qualified demos and SQLs.",
      },
    ],
    metrics: [
      { label: "ICP Precision", value: "99%", note: "Title & company match" },
      { label: "Thought Leader CTR", value: "2.4x", note: "vs. standard company ads" },
      { label: "CRM Sync", value: "Real-time", note: "HubSpot, Salesforce" },
      { label: "Lead Quality", value: "Verified", note: "Work email & title" },
    ],
    faqs: [
      {
        question: "Why is LinkedIn CPC higher than Meta or Google?",
        answer:
          "LinkedIn lets you target exact decision-makers (e.g., VP of Engineering at 200+ person SaaS companies). Higher CPCs are offset by dramatically higher deal sizes and SQL quality.",
      },
      {
        question: "What are Thought Leader Ads?",
        answer:
          "Ads that sponsor organic posts from your CEO or team members rather than your company pageâ€”they look native in the feed and consistently earn higher engagement.",
      },
      {
        question: "Can we upload a CSV of target accounts?",
        answer:
          "Yes. On Growth and Enterprise plans we match your ABM target account list and layer seniority/function filters on top.",
      },
      {
        question: "Should we send traffic to our website or use LinkedIn Lead Gen Forms?",
        answer:
          "We test both: Lead Gen Forms lower CPL with pre-filled work data, while website landing pages qualify intent deeper.",
      },
    ],
  },
  {
    slug: "android-marketing",
    href: "/android-marketing",
    name: "Android & App Marketing",
    shortName: "App Marketing",
    category: "Promote",
    iconName: "smartphone",
    priceUsd: 249,
    period: "mo",
    tagline: "Drive high-retention mobile installs with App Store Optimization and Google App Campaigns.",
    description:
      "Grow your Android and cross-platform mobile app efficiently. We combine Google Play ASO, Google App Campaigns (UAC), Firebase event tracking, and creative testing to lower CPI and boost Day-7 retention.",
    highlights: [
      "Google Play Store ASO (title, short/long copy, screenshots)",
      "Google App Campaigns across Search, Play, YouTube & Display",
      "Firebase / MMP in-app event & ROAS bidding setup",
      "Install-to-activation & Day-7 retention optimization",
    ],
    tiers: [
      {
        name: "Standard",
        priceUsd: 249,
        period: "mo",
        description: "Google Play ASO + foundational App Install campaigns.",
        features: [
          "Google Play Store listing & keyword optimization",
          "1 Google App Campaign (tCPI) setup & management",
          "Firebase / GA4 install & key-event verification",
          "Monthly CPI, install volume & Play rank report",
        ],
      },
      {
        name: "Growth",
        priceUsd: 449,
        period: "mo",
        popular: true,
        description: "Scale qualified users with in-app action bidding and creative tests.",
        features: [
          "ASO + Play Store A/B screenshot & icon experiments",
          "Multi-geo Google App Campaigns (tCPA / tROAS)",
          "8 app ad creatives (video + HTML5/image) / mo",
          "Bi-weekly cohort retention & LTV review",
        ],
      },
      {
        name: "Enterprise",
        priceUsd: 899,
        period: "mo",
        description: "Cross-channel UA across Google, Meta, and TikTok with MMP attribution.",
        features: [
          "AppsFlyer / Adjust / Branch MMP integration",
          "Google + Meta + TikTok App Install orchestration",
          "Localized store listings for 5+ markets",
          "Dedicated mobile UA growth lead",
        ],
      },
    ],
    deliverables: [
      {
        title: "Play Store ASO",
        description: "Keyword-indexed descriptions, localized metadata, and high-converting screenshots.",
      },
      {
        title: "Universal App Campaigns",
        description: "Automated placement coverage across Play Store, Search, and YouTube.",
      },
      {
        title: "In-App Event Bidding",
        description: "Optimize beyond raw installs toward signups, trials, and purchases.",
      },
      {
        title: "Creative Asset Packs",
        description: "Portrait, landscape, and square app preview assets built to UAC specs.",
      },
    ],
    process: [
      {
        step: "01",
        title: "ASO & SDK Audit",
        description: "Audit Play Store conversion rate and Firebase/MMP event firing.",
      },
      {
        step: "02",
        title: "Storefront Upgrade",
        description: "Refresh Play Store copy, keywords, and visual screenshot story.",
      },
      {
        step: "03",
        title: "Launch UAC Campaigns",
        description: "Deploy asset groups targeting install and post-install events.",
      },
      {
        step: "04",
        title: "Optimize for LTV",
        description: "Shift budget toward geos and creatives with highest Day-7/30 retention.",
      },
    ],
    metrics: [
      { label: "Play Store CVR", value: "+28%", note: "Post-ASO refresh" },
      { label: "Bidding", value: "tCPA/ROAS", note: "Post-install events" },
      { label: "Networks", value: "Play + YT", note: "Search & Display" },
      { label: "Tracking", value: "Firebase+", note: "AppsFlyer / Adjust" },
    ],
    faqs: [
      {
        question: "Do you only support Android or iOS too?",
        answer:
          "This service specializes in Android (Google Play ASO + Google App Campaigns), and our Enterprise tier also supports cross-platform iOS UA.",
      },
      {
        question: "What tracking SDK do we need?",
        answer:
          "Google Analytics for Firebase is the fastest free option for Android. We also integrate with AppsFlyer, Adjust, and Branch.",
      },
      {
        question: "Can you optimize for in-app purchases or subscriptions instead of just installs?",
        answer:
          "Yes. Once we have sufficient event volume, we transition campaigns to target-CPA or target-ROAS on your key activation or purchase events.",
      },
      {
        question: "Will ASO help my organic Play Store rankings?",
        answer:
          "Yes. Keyword-indexed titles and descriptions paired with higher store-listing conversion rates directly improve organic Play visibility.",
      },
    ],
  },
  {
    slug: "marketing-analytics",
    href: "/marketing-analytics",
    name: "Marketing Analytics",
    shortName: "Analytics",
    category: "Analytics",
    iconName: "bar-chart-3",
    priceUsd: 99,
    period: "mo",
    tagline: "Single-source-of-truth attribution, clean GA4 tracking, and executive revenue dashboards.",
    description:
      "Stop guessing which channels actually drive revenue. We audit and fix Google Tag Manager, GA4, server-side tracking, UTM governance, and build live cross-channel dashboards.",
    highlights: [
      "GA4 & Google Tag Manager full event audit & setup",
      "Server-side tagging & enhanced conversion accuracy",
      "Cross-channel Looker Studio / portal attribution",
      "Clean UTM taxonomy & CRM revenue reconciliation",
    ],
    tiers: [
      {
        name: "Standard",
        priceUsd: 99,
        period: "mo",
        description: "Clean GA4, GTM, and conversion tracking foundation.",
        features: [
          "GA4 + Google Tag Manager audit & clean setup",
          "Up to 10 custom conversion events tracked",
          "UTM governance template & link builder",
          "Monthly executive traffic & conversion summary",
        ],
      },
      {
        name: "Growth",
        priceUsd: 199,
        period: "mo",
        popular: true,
        description: "Unified multi-channel dashboard and server-side accuracy.",
        features: [
          "Live Looker Studio / Portal cross-channel dashboard",
          "Google, Meta, LinkedIn & TikTok cost + ROAS blend",
          "Server-side GTM & enhanced conversions setup",
          "Bi-weekly data QA & anomaly monitoring",
        ],
      },
      {
        name: "Enterprise",
        priceUsd: 399,
        period: "mo",
        description: "Warehouse-ready attribution and CRM closed-loop reporting.",
        features: [
          "BigQuery export & multi-touch attribution modeling",
          "CRM closed-won revenue sync (HubSpot / Salesforce)",
          "Custom cohort LTV & CAC payback dashboards",
          "Dedicated analytics engineer",
        ],
      },
    ],
    deliverables: [
      {
        title: "GTM & GA4 Architecture",
        description: "Zero duplicate events, clean ecommerce/lead schemas, and consent mode.",
      },
      {
        title: "Blended ROAS Dashboard",
        description: "See spend, CAC, MER, and pipeline across every channel in one view.",
      },
      {
        title: "Server-Side Tagging",
        description: "Recover lost browser signals from ad blockers and iOS privacy limits.",
      },
      {
        title: "Ongoing Data QA",
        description: "Automated alerts if a pixel, form, or checkout event ever stops firing.",
      },
    ],
    process: [
      {
        step: "01",
        title: "Tracking & Tag Audit",
        description: "Identify broken pixels, double-counted conversions, and missing UTMs.",
      },
      {
        step: "02",
        title: "Clean GTM Deployment",
        description: "Implement standardized events and server-side tagging.",
      },
      {
        step: "03",
        title: "Dashboard Build",
        description: "Connect ad platforms, GA4, and CRM into one live reporting view.",
      },
      {
        step: "04",
        title: "Monitor & Refine",
        description: "Continuous QA checks and quarterly attribution reviews.",
      },
    ],
    metrics: [
      { label: "Data Accuracy", value: "99.5%", note: "Server-side verified" },
      { label: "Signal Recovery", value: "+22%", note: "vs. client-only pixels" },
      { label: "Channels Unified", value: "All 14", note: "In one dashboard" },
      { label: "Setup Time", value: "5 Days", note: "Full GTM + GA4" },
    ],
    faqs: [
      {
        question: "Why do my Meta and Google Ads dashboards disagree with GA4?",
        answer:
          "Each ad platform uses different attribution windows (view-through vs. last-click). We build a unified blended view alongside platform metrics so you see the true picture.",
      },
      {
        question: "Do you set up Google Consent Mode v2?",
        answer:
          "Yes, we configure Consent Mode v2 with your cookie banner so tracking remains GDPR/CCPA compliant.",
      },
      {
        question: "Can you connect our CRM (HubSpot/Salesforce) to ad spend?",
        answer:
          "Yes, on Growth and Enterprise plans we tie ad spend to actual SQLs and closed-won revenue.",
      },
      {
        question: "Do we keep ownership of all dashboards and GTM containers?",
        answer:
          "Always. Everything is built inside your own Google Analytics, Tag Manager, and Looker Studio accounts.",
      },
    ],
  },
  {
    slug: "social-media-marketing",
    href: "/pages/social-media-marketing-services",
    name: "Social Media Marketing",
    shortName: "Social Media",
    category: "Promote",
    iconName: "megaphone",
    priceUsd: 199,
    period: "mo",
    tagline: "Consistent, on-brand organic content calendars, community management, and multi-channel growth.",
    description:
      "Build lasting brand authority across Instagram, LinkedIn, Facebook, and TikTok without spending 20 hours a week on content. We handle strategy, design, copywriting, scheduling, and engagement.",
    highlights: [
      "Cross-platform content calendar & monthly approval",
      "Custom branded carousels, graphics & short-form edits",
      "Platform-native copywriting & hashtag/keyword SEO",
      "Community management & monthly growth analytics",
    ],
    tiers: [
      {
        name: "Standard",
        priceUsd: 199,
        period: "mo",
        description: "Consistent presence across 2 core social platforms.",
        features: [
          "2 platforms (e.g., Instagram + LinkedIn or Facebook)",
          "12 custom posts / mo (graphics + copy)",
          "Full scheduling & calendar approval in portal",
          "Monthly reach & engagement report",
        ],
      },
      {
        name: "Growth",
        priceUsd: 399,
        period: "mo",
        popular: true,
        description: "Multi-channel storytelling with Reels/video and community replies.",
        features: [
          "Up to 4 platforms (IG, LinkedIn, FB, TikTok/X)",
          "20 posts / mo including 4 short-form Reels/videos",
          "Comment & DM triage guidelines + engagement",
          "Bi-weekly content performance review",
        ],
      },
      {
        name: "Enterprise",
        priceUsd: 749,
        period: "mo",
        description: "Daily multi-channel publishing, executive ghostwriting & paid boost.",
        features: [
          "All major platforms + executive LinkedIn ghostwriting",
          "30+ posts / mo including 10 short-form videos",
          "Active daily community management",
          "Dedicated social media director",
        ],
      },
    ],
    deliverables: [
      {
        title: "Content Calendar",
        description: "Approve an entire month of posts in 10 minutes via our clean review flow.",
      },
      {
        title: "Branded Visuals & Reels",
        description: "Carousels, quote cards, product spotlights, and short-form video cuts.",
      },
      {
        title: "Native Copywriting",
        description: "Voice-matched captions tailored to each platform's algorithm.",
      },
      {
        title: "Growth Reporting",
        description: "Track follower growth, saves, shares, and referral traffic monthly.",
      },
    ],
    process: [
      {
        step: "01",
        title: "Brand Voice & Pillars",
        description: "Define 4 content pillars, visual templates, and tone of voice.",
      },
      {
        step: "02",
        title: "Batch Production",
        description: "Design graphics, edit short videos, and write platform-native copy.",
      },
      {
        step: "03",
        title: "Review & Schedule",
        description: "You approve the monthly calendar; we schedule at peak engagement hours.",
      },
      {
        step: "04",
        title: "Engage & Optimize",
        description: "Double down on top-saving and top-sharing formats each month.",
      },
    ],
    metrics: [
      { label: "Publishing Cadence", value: "3â€“7x/wk", note: "Consistent presence" },
      { label: "Time Saved", value: "18h/wk", note: "For your team" },
      { label: "Approval Flow", value: "1-Click", note: "Monthly calendar" },
      { label: "Platforms", value: "All Major", note: "IG, LI, FB, TikTok, X" },
    ],
    faqs: [
      {
        question: "Do I get to approve posts before they go live?",
        answer:
          "Yes. Every month's content calendar is shared for your review and feedback before anything is scheduled.",
      },
      {
        question: "Can you match our brand guidelines and tone of voice?",
        answer:
          "Yes. During onboarding we ingest your brand kit, fonts, colors, and past winning posts to build a dedicated style guide.",
      },
      {
        question: "Do you create short-form videos / Reels?",
        answer:
          "Yes. Growth and Enterprise plans include short-form Reels/TikTok edits using your raw clips, product footage, or motion graphics.",
      },
      {
        question: "Can we boost top organic posts with paid ads?",
        answer:
          "Yesâ€”this pairs seamlessly with our Facebook, Instagram, LinkedIn, or TikTok paid ad services.",
      },
    ],
  },
];

export function getServiceBySlug(slug: string): ServiceCatalogItem | undefined {
  return SERVICES.find((s) => s.slug === slug);
}

export function getServicesByCategory(
  category: ServiceFilterCategory
): ServiceCatalogItem[] {
  if (category === "All") return SERVICES;
  return SERVICES.filter((s) => s.category === category);
}

``

---

## 4. Initial Blog Posts Seed (src/lib/blog-data.ts → Seed into BlogPost)

``ts
export type BlogCategory =
  | "SEO"
  | "Paid Ads"
  | "Web Design"
  | "Analytics"
  | "Growth Strategy";

export interface BlogArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: BlogCategory;
  readTime: string;
  publishedAt: string;
  author: {
    name: string;
    role: string;
  };
  takeaways: string[];
  sections: {
    heading: string;
    paragraphs: string[];
    checklist?: string[];
  }[];
}

export const BLOG_CATEGORIES: ("All" | BlogCategory)[] = [
  "All",
  "SEO",
  "Paid Ads",
  "Web Design",
  "Analytics",
  "Growth Strategy",
];

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: "technical-seo-architecture-playbook",
    title: "The 2026 Technical SEO Architecture Playbook for Compounding Traffic",
    excerpt:
      "How to structure crawl budgets, canonical clusters, and Core Web Vitals so every new landing page ranks faster without cannibalization.",
    category: "SEO",
    readTime: "8 min read",
    publishedAt: "Nov 18, 2026",
    author: {
      name: "Maya Lin",
      role: "Head of Organic Search",
    },
    takeaways: [
      "Keep high-intent commercial pages within 3 clicks of the homepage.",
      "Eliminate parameter-based duplicate URLs using strict self-referencing canonicals.",
      "Target INP < 200ms and LCP < 2.5s on mobile templates before scaling content.",
    ],
    sections: [
      {
        heading: "1. Design a Shallow, Intent-Mapped URL Hierarchy",
        paragraphs: [
          "Search engines allocate crawl budget based on authority and internal link depth. When service pages or comparison hubs sit five clicks deep behind paginated archives, discovery slows and rankings plateau.",
          "Group your commercial pages into clean topic clusters: a pillar service hub linking bi-directionally to supporting use-case pages, case studies, and interactive tools.",
        ],
        checklist: [
          "Audit click depth across all revenue-generating URLs",
          "Enforce lowercase, trailing-slash-consistent canonical tags",
          "Submit segmented XML sitemaps for services, blog, and tools",
        ],
      },
      {
        heading: "2. Core Web Vitals as a Conversion Multiplier",
        paragraphs: [
          "Passing Core Web Vitals isn't just a ranking tie-breakerâ€”it directly lowers paid and organic bounce rates. Deferring non-critical third-party tag scripts and serving AVIF/WebP hero media routinely lifts form submissions by 12â€“18%.",
        ],
      },
    ],
  },
  {
    slug: "google-search-ads-roas-guardrails",
    title: "Google Search Ads: Building Tight ROAS Guardrails Without Starving Scale",
    excerpt:
      "A practical framework for negative keyword hygiene, exact-match intent sculpting, and offline conversion imports.",
    category: "Paid Ads",
    readTime: "7 min read",
    publishedAt: "Nov 12, 2026",
    author: {
      name: "Devon Brooks",
      role: "Director of Performance Media",
    },
    takeaways: [
      "Feed qualified CRM pipeline stages back into Google Ads via GCLID offline imports.",
      "Separate high-intent non-brand exact campaigns from broad discovery tests.",
      "Review search term reports weekly to prune low-intent informational queries.",
    ],
    sections: [
      {
        heading: "1. Stop Optimizing for Raw Form Fills",
        paragraphs: [
          "Smart Bidding algorithms optimize for whatever signal you give them. If your conversion action fires on every unverified lead form, automated bidding will chase cheap, low-intent clicks.",
          "By syncing CRM lead qualification back to Google Ads, Target ROAS and Maximize Conversion Value bids shift budget toward prospects that actually close.",
        ],
        checklist: [
          "Capture GCLID on every landing page form submission",
          "Assign tiered conversion values to MQL, SQL, and Closed-Won",
          "Maintain shared negative keyword lists across all search campaigns",
        ],
      },
    ],
  },
  {
    slug: "high-converting-service-landing-pages",
    title: "Anatomy of a High-Converting B2B Service Page",
    excerpt:
      "Why above-the-fold clarity, proof-adjacent CTAs, and transparent pricing anchors outperform clever copy.",
    category: "Web Design",
    readTime: "6 min read",
    publishedAt: "Nov 05, 2026",
    author: {
      name: "Elena Rostova",
      role: "Principal Product Designer",
    },
    takeaways: [
      "State who it's for, what outcome it drives, and how fast it launches in the first 5 seconds.",
      "Place concrete social proof (metrics, logos, or deliverables) directly beside primary CTAs.",
      "Reduce form friction to 4â€“5 essential fields on initial capture.",
    ],
    sections: [
      {
        heading: "1. Clarity Beats Cleverness Every Time",
        paragraphs: [
          "Visitors arriving from search or paid ads decide in under five seconds whether your page solves their problem. Replace vague slogans with specific outcomes, clear deliverables, and a frictionless next step.",
        ],
        checklist: [
          "Hero H1 states the exact service and measurable outcome",
          "Primary CTA contrasts clearly against the background surface",
          "Mobile viewport shows headline, subcopy, and CTA without scrolling",
        ],
      },
    ],
  },
  {
    slug: "ga4-server-side-attribution-blueprint",
    title: "GA4 & Server-Side Attribution: Fixing Dark-Funnel Blind Spots",
    excerpt:
      "How to unify UTM governance, first-party cookies, and CRM revenue attribution in one clean reporting pipeline.",
    category: "Analytics",
    readTime: "9 min read",
    publishedAt: "Oct 28, 2026",
    author: {
      name: "Arjun Mehta",
      role: "Lead Analytics Engineer",
    },
    takeaways: [
      "Standardize UTM naming conventions across paid social, search, and email.",
      "Move critical conversion events server-side to prevent ad-blocker data loss.",
      "Reconcile ad platform conversions against CRM closed revenue monthly.",
    ],
    sections: [
      {
        heading: "1. Standardize Your UTM Taxonomy",
        paragraphs: [
          "Inconsistent casing or ad-hoc campaign tags fragment your acquisition reports. Enforce lowercase, hyphenated UTMs across every channel so GA4 and your CRM agree on source/medium.",
        ],
      },
    ],
  },
  {
    slug: "unifying-seo-and-paid-media-budget",
    title: "How to Unify SEO and Paid Media Under One Growth Budget",
    excerpt:
      "Stop running organic and paid teams in silos. Use paid search data to validate SEO keywords before investing in content.",
    category: "Growth Strategy",
    readTime: "5 min read",
    publishedAt: "Oct 19, 2026",
    author: {
      name: "Maya Lin",
      role: "Head of Organic Search",
    },
    takeaways: [
      "Test commercial keyword conversion rates with Search Ads in 14 days before writing 2,000-word guides.",
      "Reallocate paid spend away from terms where you already hold #1 organic + map pack visibility.",
      "Measure blended CAC across all 13 channels rather than siloed channel vanity metrics.",
    ],
    sections: [
      {
        heading: "1. Paid Data Fuels Smarter Organic Content",
        paragraphs: [
          "Keyword volume tools rarely tell you which queries actually convert into paying customers. Running a focused 2-week search campaign reveals true click-through rates, CPCs, and lead qualityâ€”giving your SEO team a validated roadmap.",
        ],
      },
    ],
  },
];

export function getArticleBySlug(slug: string): BlogArticle | undefined {
  return BLOG_ARTICLES.find((a) => a.slug === slug);
}

``
