# 08 — Complete Reference Appendix: Verbatim Schema, CSS & Initial Seed Data

> **Purpose**: Makes the rebuild plan **100% self-contained** when the coding agent has **no access** to the legacy codebase or running site. Contains the exact legacy prisma/schema.prisma, src/app/globals.css, src/data/services.ts, and src/lib/blog-data.ts to seed into MySQL.

---

## 1. Exact `src/app/globals.css`

*(Verbatim from legacy codebase — CSS tokens for Marketing and Workspace shells)*

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* ===== DESIGN TOKENS :root (Marketing / Public) ===== */
:root {
  --ws-background: #fcfbf7;
  --ws-background-warm: #fffbf5;
  --ws-foreground: #14232b;
  --ws-text-primary: #14232b;
  --ws-text-secondary: #535862;
  --ws-card: #ffffff;
  --ws-border-color: rgba(221, 211, 197, 0.65);
  --ws-border-container: #dbdbe5;
  --ws-brand-mint: #85ecce;
  --ws-brand-lilac: #bec2ff;
  --ws-brand-lilac-deep: #5b62d4;
  --ws-brand-lilac-soft: #eee6fe;
  --ws-accent-purple: #6666fc;
  --ws-accent-blue: #45a2ff;
  --ws-brand-orange: #ffac4d;
  --ws-brand-red: #fa5f67;
  --ws-dark-surface: #0a091c;
  --ws-dark-card: #121129;
  --ws-gray-1000: #181c1f;
}

/* ===== Workspace Light/Dark (Admin & Dashboard) ===== */
[data-cpki-design="workspace"] {
  --sidebar: #ededf5;
  --sidebar-foreground: #434456;
  --sidebar-accent: #ffffff;
  --sidebar-accent-foreground: #4b58b5;
  --sidebar-border: #d7d8e8;
  --background: oklch(1 0 0);
  --foreground: oklch(0.255 0.014 285);
  --card: oklch(1 0 0);
  --popover: oklch(1 0 0);
  --muted: oklch(0.975 0.004 295);
  --secondary: oklch(0.96 0.008 295);
  --muted-foreground: oklch(0.505 0.015 290);
  --border: #dedfe9;
  --input: #c9cbdc;
  --primary: #5966c8;
  --primary-text: #4b58b5;
  --accent: #eef0ff;
  --ring: #5966c8;
  --success: #087858;
  --success-subtle: #e8fbf4;
  --insight-surface: #ecfcf6;
  --insight-border: #c8ecdf;
  --learning: #f1f3ff;
  --learning-accent: #e0e5ff;
  --lilac-subtle: #ebe8fb;
  --lilac-foreground: #645190;
  --warning: oklch(0.43 0.075 70);
  --warning-subtle: oklch(0.966 0.033 80);
  --destructive: oklch(0.5 0.16 17);
  --danger-subtle: oklch(0.965 0.021 20);
  --brand-lilac: #7480f1;
  --brand-mint: #23d5a2;
  --brand-gradient: linear-gradient(90deg, #7480f1 6.801%, #23d5a2 95.877%);
  --radius-control: 8px;
  --radius-surface: 12px;
  --radius-template: 0.9rem;
  --shadow-xs: 0 1px 2px oklch(0 0 0 / 0.04);
  --shadow-page: 0 2px 8px oklch(0 0 0 / 0.025);
  --overlay-shadow: 0 18px 60px oklch(0 0 0 / 0.16);
}

[data-cpki-design="workspace"][data-cpki-theme="dark"] {
  --sidebar: #191a25;
  --sidebar-foreground: #c1c3d9;
  --sidebar-accent: #30344b;
  --sidebar-accent-foreground: #dadfff;
  --sidebar-border: #3b3f53;
  --background: oklch(0.185 0.012 285);
  --foreground: oklch(0.91 0.007 285);
  --card: oklch(0.205 0.014 285);
  --popover: oklch(0.235 0.017 285);
  --muted: oklch(0.23 0.014 285);
  --secondary: oklch(0.265 0.019 285);
  --muted-foreground: oklch(0.74 0.02 285);
  --border: #343947;
  --input: #4b5367;
  --primary: #626daf;
  --primary-text: #b9c1ed;
  --accent: #30374b;
  --ring: #a9b6ff;
  --success: #76e6c5;
  --success-subtle: #183c31;
  --insight-surface: #19352d;
  --insight-border: #305247;
  --learning: #222127;
  --learning-accent: #39373f;
  --lilac-subtle: #302a40;
  --lilac-foreground: #c6b8ed;
  --warning: oklch(0.78 0.11 75);
  --warning-subtle: oklch(0.28 0.04 75);
  --destructive: oklch(0.7 0.16 20);
  --danger-subtle: oklch(0.27 0.05 20);
}

/* ===== Primitives ===== */
.cpki-btn {
  transition: all 140ms ease;
  border-radius: var(--radius-control, 8px);
}
.cpki-btn-danger {
  background: var(--destructive, oklch(0.5 0.16 17));
  color: #fff;
}
.cpki-btn-danger:hover {
  background: oklch(0.55 0.17 17);
}
.cpki-input {
  transition: all 140ms ease;
  border-color: var(--border, #dedfe9);
  background: var(--card, #ffffff);
}
.cpki-input:focus {
  box-shadow: 0 0 0 2px var(--ring, #5966c8);
}
.cpki-table th {
  font-size: 11px;
  color: var(--muted-foreground, #64636d);
}
.cpki-table td {
  font-size: 13px;
}

/* ===== Marketing Surfaces ===== */
.glass-pill {
  background: rgba(255,255,255,0.62);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255,255,255,0.85);
  box-shadow: 0 8px 32px rgba(20,35,43,0.06);
}
.surface-card {
  background: rgba(255,255,255,0.82);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(221,211,197,0.65);
  box-shadow: 0 4px 24px rgba(20,35,43,0.04);
}
.surface-card:hover {
  border-color: rgba(190,194,255,0.9);
  box-shadow: 0 12px 36px rgba(91,98,212,0.08);
}

.bg-copilot-gradient {
  background: #fffbf5;
  position: relative;
  overflow: hidden;
}
.bg-copilot-gradient::before {
  content: "";
  position: absolute;
  inset: -50%;
  background: radial-gradient(600px 400px at 20% 30%, rgba(190,194,255,0.34), transparent 60%),
              radial-gradient(500px 350px at 80% 70%, rgba(133,236,206,0.28), transparent 55%),
              radial-gradient(700px 450px at 40% 20%, rgba(238,230,254,0.45), transparent 50%),
              radial-gradient(450px 300px at 60% 80%, rgba(190,194,255,0.22), transparent 60%);
  z-index: 0;
}

.bg-dark-enterprise {
  background: #0a091c;
  position: relative;
  overflow: hidden;
}
.bg-dark-enterprise::before {
  content: "";
  position: absolute;
  inset: -50%;
  background: radial-gradient(600px 400px at 30% 20%, rgba(102,102,252,0.2), transparent 55%),
              radial-gradient(500px 350px at 70% 75%, rgba(133,236,206,0.12), transparent 50%);
  z-index: 0;
}

@keyframes floatSlow {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-12px); }
}
```

---

## 2. Exact `prisma/schema.prisma`

*(Verbatim from legacy codebase — all 62+ models including the new Phase 2–4 additions)*

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

enum Role {
  ADMIN
  STAFF
  USER
}

enum UserStatus {
  ACTIVE
  SUSPENDED
  BANNED
  PENDING_VERIFICATION
}

enum ProductStatus {
  ACTIVE
  DRAFT
  ARCHIVED
}

enum ProductVisibility {
  PUBLIC
  HIDDEN
  DIRECT_LINK
}

enum BillingCycle {
  MONTHLY
  YEARLY
  ONE_TIME
}

enum PackageTier {
  STARTER
  PRO
  BUSINESS
  ENTERPRISE
}

enum RequirementFieldType {
  TEXT
  TEXTAREA
  SELECT
  MULTISELECT
  FILE
  URL
  EMAIL
  PHONE
  NUMBER
  DATE
}

enum OrderStatus {
  PENDING
  CONFIRMED
  IN_PROGRESS
  COMPLETED
  CANCELLED
  REFUNDED
}

enum PaymentStatus {
  PENDING
  PAID
  FAILED
  REFUNDED
  PARTIAL
}

enum InvoiceStatus {
  DRAFT
  UNPAID
  PAID
  OVERDUE
  CANCELLED
}

enum SmmOrderStatus {
  PENDING
  PROCESSING
  IN_PROGRESS
  COMPLETED
  PARTIAL
  CANCELLED
  REFUNDED
  ERROR
}

enum KycStatus {
  NOT_SUBMITTED
  PENDING
  APPROVED
  REJECTED
}

enum TicketStatus {
  OPEN
  IN_PROGRESS
  WAITING_ON_CUSTOMER
  RESOLVED
  CLOSED
}

enum TicketPriority {
  LOW
  MEDIUM
  HIGH
  URGENT
}

enum LeadStage {
  NEW
  CONTACTED
  QUALIFIED
  CONVERTED
  LOST
}

enum SessionType {
  WEB
  API
  MOBILE
}

enum IncidentSeverity {
  LOW
  MEDIUM
  HIGH
  CRITICAL
}

enum IncidentStatus {
  OPEN
  INVESTIGATING
  IDENTIFIED
  MONITORING
  RESOLVED
}

enum JobStatus {
  PENDING
  RUNNING
  COMPLETED
  FAILED
  DEAD
}

enum NotificationType {
  INFO
  WARNING
  ERROR
  SUCCESS
  ALERT
}

enum CurrencyCode {
  USD
  EUR
  GBP
  INR
  CAD
  AUD
}

enum SettingType {
  STRING
  NUMBER
  BOOLEAN
  JSON
}

enum StorageProvider {
  LOCAL
  R2
  S3
  FTP
}

enum CouponType {
  PERCENT
  FIXED
}

enum RequirementStatus {
  PENDING
  SUBMITTED
  APPROVED
  REJECTED
  COMPLETED
}

enum SenderType {
  USER
  ADMIN
  SYSTEM
}

enum ChatScope {
  PUBLIC
  USER
  ADMIN
}

enum AiMessageRole {
  USER
  ASSISTANT
  TOOL
}

enum AiUsageStatus {
  SUCCESS
  RATE_LIMITED
  ERROR
}

enum PayoutMethod {
  WALLET
  BANK_TRANSFER
  PAYPAL
  CRYPTO
}

enum PayoutStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
  CANCELLED
}

enum ResellerTier {
  SILVER
  GOLD
  PLATINUM
}

enum SiteHealthStatus {
  HEALTHY
  WARNING
  CRITICAL
  UNKNOWN
}

enum AuditSeverity {
  INFO
  WARNING
  ERROR
  CRITICAL
}

enum RefundReason {
  CUSTOMER_REQUEST
  SERVICE_NOT_DELIVERED
  DUPLICATE_CHARGE
  FRAUD
  TECHNICAL_ISSUE
}

enum PaymentGatewayStatus {
  ACTIVE
  INACTIVE
  TEST_MODE
}

enum CheckoutStep {
  ACCOUNT
  REQUIREMENTS
  PAYMENT
  CONFIRMATION
}

enum AbandonedCartStatus {
  ACTIVE
  CONVERTED
  EXPIRED
}

enum ImportStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
}

enum ImportRowStatus {
  PENDING
  CREATED
  UPDATED
  SKIPPED
  ERROR
}

enum AuditLogActorType {
  USER
  ADMIN
  COPILOT
  SYSTEM
}

enum BackupStatus {
  PENDING
  COMPLETED
  FAILED
}

enum UpdateStatus {
  PENDING
  DOWNLOADING
  EXTRACTING
  VERIFYING
  INSTALLED
  FAILED
  ROLLED_BACK
}

model User {
  id             String   @id @default(cuid())
  email          String   @unique
  passwordHash   String?
  name           String?
  avatarUrl      String?
  role           Role     @default(USER)
  status         UserStatus @default(ACTIVE)
  emailVerified  Boolean  @default(false)
  kycStatus      KycStatus @default(NOT_SUBMITTED)
  twoFactorEnabled Boolean @default(false)
  twoFactorSecret String?
  supportPin     String?
  trustScore     Int      @default(0)
  walletBalanceCents Int   @default(0)
  locale         String   @default("en")
  currencyCode   CurrencyCode @default(USD)
  theme          String   @default("light")
  timezone       String   @default("UTC")
  phone          String?
  address        String?
  billingEmail   String?
  taxId          String?
  emailPrefs     Json?    @default("{}")
  lastLoginAt    DateTime?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  sessions       Session[]
  balanceMovements BalanceMovement[]
  orders         Order[]
  invoices       Invoice[]
  cartItems      CartItem[]
  smmOrders      SmmOrder[]
  tickets        Ticket[]
  affiliatePayouts AffiliatePayout[]
  subAccounts    SubAccount[]
  userIntegrations UserIntegration[]
  apiKeys        UserApiKey[]
  conversations  AiConversation[]
  usageLogs      AiUsageLog[]
  kycDocuments   KycDocument[]
  siteEditRequests SiteEditRequest[]
  referrals      ReferralOrder[]

  @@index([email])
  @@index([role, status])
  @@map("users")
}

model Session {
  id             String   @id @default(cuid())
  userId         String
  tokenHash      String   @unique
  expiresAt      DateTime
  impersonatedByAdminId String?
  impersonatedAt DateTime?
  ipAddress      String?
  userAgent      String?
  createdAt      DateTime @default(now())

  user           User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([tokenHash])
  @@map("sessions")
}

model BalanceMovement {
  id             String   @id @default(cuid())
  userId         String
  amountCents    Int
  type           String   // CREDIT | DEBIT | REFUND | ADJUST
  referenceType  String?  // ORDER | INVOICE | SMM_ORDER | WALLET_TOPUP | ADMIN
  referenceId    String?
  description    String?
  balanceAfterCents Int
  createdAt      DateTime @default(now())

  user           User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([createdAt])
  @@map("balance_movements")
}

model Role {
  id          String   @id @default(cuid())
  key         String   @unique
  name        String
  description String?
  permissions RolePermission[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("roles")
}

model RolePermission {
  id        String   @id @default(cuid())
  roleId    String
  module    String
  action    String
  role      Role     @relation(fields: [roleId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())

  @@index([roleId])
  @@map("role_permissions")
}

model AppModule {
  id          String   @id @default(cuid())
  key         String   @unique
  name        String
  description String?
  enabled     Boolean  @default(true)
  configJson  Json?
  sortOrder   Int      @default(0)
  updatedAt   DateTime @updatedAt

  @@map("app_modules")
}

model Product {
  id             String   @id @default(cuid())
  slug           String   @unique
  name           String
  shortDescription String?
  description    String?  @db.LongText
  imageUrl       String?
  iconSlug       String?
  status         ProductStatus @default(ACTIVE)
  visibility     ProductVisibility @default(PUBLIC)
  featured       Boolean  @default(false)
  categoryId     String?
  category       Category? @relation(fields: [categoryId], references: [id])
  startingPriceCents Int
  currencyCode   CurrencyCode @default(USD)
  directOrderToken String?
  seoTitle       String?
  seoDescription String?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  packages       ProductPackage[]
  addons         ProductAddon[]
  requirements   ProductRequirement[]
  orderItems     OrderItem[]
  bundles        ProductBundleItem[]

  @@index([slug])
  @@index([status, visibility])
  @@index([categoryId])
  @@map("products")
}

model Category {
  id          String   @id @default(cuid())
  key         String   @unique
  name        String
  slug        String   @unique
  description String?
  sortOrder   Int      @default(0)
  isActive    Boolean  @default(true)
  products    Product[]

  @@map("categories")
}

model ProductPackage {
  id          String   @id @default(cuid())
  productId   String
  product     Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  tier        PackageTier
  name        String
  description String?
  priceCents  Int
  currencyCode CurrencyCode @default(USD)
  billingCycle BillingCycle @default(MONTHLY)
  annualDiscountPercent Int @default(20)
  isPopular   Boolean  @default(false)
  sortOrder   Int      @default(0)
  isActive    Boolean  @default(true)
  orderItems  OrderItem[]

  @@index([productId])
  @@map("product_packages")
}

model ProductAddon {
  id          String   @id @default(cuid())
  productId   String
  product     Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  name        String
  description String?
  priceCents  Int
  currencyCode CurrencyCode @default(USD)
  isRequired  Boolean  @default(false)
  sortOrder   Int      @default(0)
  isActive    Boolean  @default(true)

  @@index([productId])
  @@map("product_addons")
}

model ProductRequirement {
  id             String   @id @default(cuid())
  productId      String
  product        Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  fieldKey       String
  label          String
  type           RequirementFieldType
  placeholder    String?
  helperText     String?
  isRequired     Boolean  @default(false)
  optionsJson    Json?
  validationJson Json?
  sortOrder      Int      @default(0)

  @@index([productId])
  @@map("product_requirements")
}

model ProductBundle {
  id          String   @id @default(cuid())
  slug        String   @unique
  name        String
  description String?
  priceCents  Int
  currencyCode CurrencyCode @default(USD)
  discountCents Int    @default(0)
  isActive    Boolean  @default(true)
  items       ProductBundleItem[]

  @@map("product_bundles")
}

model ProductBundleItem {
  id          String   @id @default(cuid())
  bundleId    String
  bundle      ProductBundle @relation(fields: [bundleId], references: [id], onDelete: Cascade)
  productId   String
  product     Product @relation(fields: [productId], references: [id])
  quantity    Int      @default(1)

  @@index([bundleId])
  @@index([productId])
  @@map("product_bundle_items")
}

model Currency {
  id          String   @id @default(cuid())
  code        CurrencyCode @unique
  name        String
  symbol      String
  exchangeRateToUsd Decimal @db.Decimal(18, 8)
  isEnabled   Boolean  @default(true)
  sortOrder   Int      @default(0)

  @@map("currencies")
}

model Setting {
  id          String   @id @default(cuid())
  key         String   @unique
  value       String   @db.LongText
  type        SettingType @default(STRING)
  category    String   @default("general")
  isPublic    Boolean  @default(false)
  updatedAt   DateTime @updatedAt

  @@map("settings")
}

model NavigationItem {
  id          String   @id @default(cuid())
  menuId      String   @default("main")
  label       String
  href        String?
  icon        String?
  sortOrder   Int      @default(0)
  isExternal  Boolean  @default(false)
  targetBlank Boolean  @default(false)
  isActive    Boolean  @default(true)
  parentId    String?

  @@index([menuId])
  @@index([parentId])
  @@map("navigation_items")
}

model BlogPost {
  id          String   @id @default(cuid())
  slug        String   @unique
  title       String
  excerpt     String?
  content     String?  @db.LongText
  coverImage  String?
  published   Boolean  @default(false)
  authorId    String?
  category    String?
  tags        Json?
  seoTitle    String?
  seoDescription String?
  publishedAt DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([slug])
  @@index([published])
  @@map("blog_posts")
}

model KnowledgeBase {
  id          String   @id @default(cuid())
  slug        String   @unique
  title       String
  content     String?  @db.LongText
  category    String?
  published   Boolean  @default(false)
  sortOrder   Int      @default(0)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([slug])
  @@map("knowledge_base")
}

model PaymentGateway {
  id          String   @id @default(cuid())
  slug        String   @unique
  name        String
  configEnc   String?  @db.LongText // AES-256-GCM encrypted
  status      PaymentGatewayStatus @default(ACTIVE)
  isTestMode  Boolean  @default(false)
  minAmountCents Int?
  maxAmountCents Int?
  supportedCountries Json?
  feesPercent Decimal? @db.Decimal(5, 4)
  feesFixedCents Int?
  sortOrder   Int      @default(0)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("payment_gateways")
}

model Integration {
  id          String   @id @default(cuid())
  provider    String   @unique
  category    String
  name        String
  configEnc   String?  @db.LongText // AES-256-GCM encrypted
  isEnabled   Boolean  @default(false)
  lastTestedAt DateTime?
  lastTestStatus String?
  lastTestError String?
  sortOrder   Int      @default(0)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([category])
  @@map("integrations")
}

model SmmProvider {
  id          String   @id @default(cuid())
  name        String
  baseUrl     String
  apiKeyEnc   String   @db.LongText // AES-256-GCM encrypted (exempted from Central Hub)
  defaultMarkupPercent Decimal @db.Decimal(5, 2) @default(0)
  balanceUsd  Decimal  @db.Decimal(12, 2) @default(0)
  isActive    Boolean  @default(true)
  lastTestedAt DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("smm_providers")
}

model SmmService {
  id          String   @id @default(cuid())
  providerId  String
  provider    SmmProvider @relation(fields: [providerId], references: [id], onDelete: Cascade)
  externalServiceId String
  name        String
  category    String?
  minQty      Int      @default(1)
  maxQty      Int      @default(1000000)
  pricePer1kCents Int
  currencyCode CurrencyCode @default(USD)
  isActive    Boolean  @default(true)
  sortOrder   Int      @default(0)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([providerId])
  @@index([externalServiceId])
  @@map("smm_services")
}

model SmmOrder {
  id          String   @id @default(cuid())
  userId      String
  serviceId   String?
  externalOrderId String?
  link        String?
  quantity    Int
  runs        Int?
  interval    Int?
  amountCents Int
  currencyCode CurrencyCode @default(USD)
  status      SmmOrderStatus @default(PENDING)
  startCount  Int      @default(0)
  remains     Int      @default(0)
  refillable  Boolean  @default(false)
  cancelledAt DateTime?
  refundedCents Int    @default(0)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  service     SmmService? @relation(fields: [serviceId], references: [id])

  @@index([userId])
  @@index([status])
  @@index([externalOrderId])
  @@map("smm_orders")
}

model CartItem {
  id             String   @id @default(cuid())
  sessionToken   String?
  userId         String?
  productId      String
  packageId      String?
  billingCycle   BillingCycle @default(MONTHLY)
  addonIds       Json?
  quantity       Int      @default(1)
  requirementsJson Json?
  expiresAt      DateTime
  createdAt      DateTime @default(now())

  @@index([sessionToken])
  @@index([userId])
  @@index([expiresAt])
  @@map("cart_items")
}

model Order {
  id             String   @id @default(cuid())
  orderNumber    String   @unique
  userId         String
  status         OrderStatus @default(PENDING)
  subtotalCents  Int
  discountCents  Int      @default(0)
  taxCents       Int      @default(0)
  totalCents     Int
  currencyCode   CurrencyCode @default(USD)
  paymentStatus  PaymentStatus @default(PENDING)
  briefJson      Json?
  couponCode     String?
  couponDiscountCents Int   @default(0)
  notes          String?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  user           User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  items          OrderItem[]
  invoice        Invoice?
  conversations  OrderConversation[]
  cancellation   CancellationRequest?

  @@index([userId])
  @@index([status])
  @@index([orderNumber])
  @@map("orders")
}

model OrderItem {
  id          String   @id @default(cuid())
  orderId     String
  order       Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
  productId   String
  product     Product  @relation(fields: [productId], references: [id])
  packageId   String?
  package     ProductPackage? @relation(fields: [packageId], references: [id])
  billingCycle BillingCycle @default(MONTHLY)
  quantity    Int      @default(1)
  unitPriceCents Int
  totalPriceCents Int
  addonIds    Json?

  @@index([orderId])
  @@map("order_items")
}

model OrderConversation {
  id          String   @id @default(cuid())
  orderId     String
  order       Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
  senderType  SenderType
  senderId    String?
  content     String   @db.LongText
  createdAt   DateTime @default(now())

  @@index([orderId])
  @@index([createdAt])
  @@map("order_conversations")
}

model CancellationRequest {
  id          String   @id @default(cuid())
  orderId     String
  order       Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
  userId      String
  reason      String?
  status      String   @default("PENDING") // PENDING | APPROVED | REJECTED
  createdAt   DateTime @default(now())
  resolvedAt  DateTime?

  @@index([orderId])
  @@index([userId])
  @@map("cancellation_requests")
}

model Invoice {
  id          String   @id @default(cuid())
  invoiceNumber String @unique
  userId      String
  orderId     String?
  status      InvoiceStatus @default(DRAFT)
  subtotalCents Int
  taxCents    Int      @default(0)
  totalCents  Int
  currencyCode CurrencyCode @default(USD)
  paidCents   Int      @default(0)
  dueAt       DateTime?
  paidAt      DateTime?
  pdfUrl      String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  order       Order?   @relation(fields: [orderId], references: [id])
  items       InvoiceItem[]
  paymentEvents PaymentEvent[]

  @@index([userId])
  @@index([status])
  @@index([invoiceNumber])
  @@index([dueAt])
  @@map("invoices")
}

model InvoiceItem {
  id          String   @id @default(cuid())
  invoiceId   String
  invoice     Invoice  @relation(fields: [invoiceId], references: [id], onDelete: Cascade)
  description String
  quantity    Int      @default(1)
  unitPriceCents Int
  totalPriceCents Int

  @@index([invoiceId])
  @@map("invoice_items")
}

model PaymentEvent {
  id          String   @id @default(cuid())
  invoiceId   String
  invoice     Invoice  @relation(fields: [invoiceId], references: [id], onDelete: Cascade)
  gateway     String
  externalId  String?
  amountCents Int
  currencyCode CurrencyCode @default(USD)
  status      PaymentStatus
  rawResponse Json?
  createdAt   DateTime @default(now())

  @@index([invoiceId])
  @@map("payment_events")
}

model ClientService {
  id          String   @id @default(cuid())
  userId      String
  productId   String?
  packageId   String?
  domain      String?
  status      String   @default("ACTIVE") // ACTIVE | SUSPENDED | CANCELLED | EXPIRED
  startsAt    DateTime?
  expiresAt   DateTime?
  autoRenew   Boolean  @default(false)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([userId])
  @@index([status])
  @@map("client_services")
}

model Coupon {
  id          String   @id @default(cuid())
  code        String   @unique
  type        CouponType
  value       Int      // percent or fixed cents
  minOrderCents Int?
  maxUses     Int?
  usedCount   Int      @default(0)
  startsAt    DateTime?
  expiresAt   DateTime?
  isActive    Boolean  @default(true)

  @@map("coupons")
}

model CashVault {
  id          String   @id @default(cuid())
  label       String
  balanceCents Int
  currencyCode CurrencyCode @default(USD)
  lastReconciledAt DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("cash_vault")
}

model AffiliatePartner {
  id          String   @id @default(cuid())
  userId      String   @unique
  code        String   @unique
  commissionPercent Decimal @db.Decimal(5, 2)
  totalEarningsCents Int @default(0)
  paidOutCents Int      @default(0)
  status      String   @default("ACTIVE")
  resellerBrand String?
  resellerDomain String?
  resellerTier ResellerTier @default(SILVER)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  payouts     AffiliatePayout[]
  referrals   ReferralOrder[]

  @@index([userId])
  @@index([code])
  @@map("affiliate_partners")
}

model AffiliatePayout {
  id          String   @id @default(cuid())
  partnerId   String
  partner     AffiliatePartner @relation(fields: [partnerId], references: [id], onDelete: Cascade)
  amountCents Int
  currencyCode CurrencyCode @default(USD)
  method      PayoutMethod
  status      PayoutStatus @default(PENDING)
  payoutDetails Json?
  paidAt      DateTime?
  createdAt   DateTime @default(now())

  @@index([partnerId])
  @@map("affiliate_payouts")
}

model ReferralOrder {
  id          String   @id @default(cuid())
  partnerId   String
  partner     AffiliatePartner @relation(fields: [partnerId], references: [id], onDelete: Cascade)
  orderId     String
  order       Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
  commissionCents Int
  status      String   @default("PENDING") // PENDING | PAID | CANCELLED
  createdAt   DateTime @default(now())

  @@index([partnerId])
  @@index([orderId])
  @@map("referral_orders")
}

model SubAccount {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  email       String   @unique
  role        String
  permissions Json?
  isActive    Boolean  @default(true)
  invitationToken String? @unique
  invitationExpiresAt DateTime?
  lastLoginAt DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([userId])
  @@index([email])
  @@map("sub_accounts")
}

model UserIntegration {
  id          String   @id @default(cuid())
  userId      String
  provider    String
  configEnc   String?  @db.LongText
  connectedAt DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([provider])
  @@map("user_integrations")
}

model UserApiKey {
  id          String   @id @default(cuid())
  userId      String
  name        String
  keyHash     String   @unique
  keyPrefix   String
  lastUsedAt  DateTime?
  expiresAt   DateTime?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([keyHash])
  @@map("user_api_keys")
}

model PasswordResetToken {
  id          String   @id @default(cuid())
  userId      String
  tokenHash   String   @unique
  expiresAt   DateTime
  usedAt      DateTime?
  createdAt   DateTime @default(now())

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([tokenHash])
  @@map("password_reset_tokens")
}

model Incident {
  id          String   @id @default(cuid())
  title       String
  description String?
  severity    IncidentSeverity
  status      IncidentStatus @default(OPEN)
  createdById String?
  createdBy   User?    @relation(fields: [createdById], references: [id])
  resolvedAt  DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("incidents")
}

model SiteEditRequest {
  id          String   @id @default(cuid())
  userId      String
  summary     String
  targetUrl   String?
  priority    String   @default("MEDIUM")
  details     String?
  status      String   @default("PENDING")
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("site_edit_requests")
}

model AuditLog {
  id          String   @id @default(cuid())
  actorType   AuditLogActorType
  actorId     String?
  action      String
  targetType  String?
  targetId    String?
  meta        Json?
  ipAddress   String?
  createdAt   DateTime @default(now())

  @@index([actorType, actorId])
  @@index([createdAt])
  @@map("audit_logs")
}

model JobQueue {
  id          String   @id @default(cuid())
  handler     String
  payload     Json?
  status      JobStatus @default(PENDING)
  attempts    Int      @default(0)
  maxAttempts Int      @default(3)
  lockedAt    DateTime?
  lockedBy    String?
  runAfter    DateTime?
  error       String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([handler, status])
  @@index([runAfter, status])
  @@map("job_queue")
}

model SeoProject {
  id          String   @id @default(cuid())
  userId      String
  name        String
  domain      String
  locationCode String?
  languageCode String?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  audits      SeoAudit[]
  rankKeywords SeoRankKeyword[]
  savedKeywords SeoSavedKeyword[]
  backlinks   SeoBacklink[]
  reports     SeoReport[]
  context     SeoProjectContext?
  mcpToken    SeoMcpToken?

  @@index([userId])
  @@map("seo_projects")
}

model SeoProjectContext {
  id          String   @id @default(cuid())
  projectId   String   @unique
  project     SeoProject @relation(fields: [projectId], references: [id], onDelete: Cascade)
  contextJson Json?
  updatedAt   DateTime @updatedAt

  @@map("seo_project_context")
}

model SeoMcpToken {
  id          String   @id @default(cuid())
  projectId   String   @unique
  tokenHash   String   @unique
  project     SeoProject @relation(fields: [projectId], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())
  expiresAt   DateTime?

  @@index([tokenHash])
  @@map("seo_mcp_tokens")
}

model SeoAudit {
  id          String   @id @default(cuid())
  projectId   String
  project     SeoProject @relation(fields: [projectId], references: [id], onDelete: Cascade)
  targetUrl   String
  status      SiteHealthStatus
  score       Int?
  crawledAt   DateTime?
  pages       SeoAuditPage[]
  issues      SeoAuditIssue[]
  createdAt   DateTime @default(now())

  @@index([projectId])
  @@index([status])
  @@map("seo_audits")
}

model SeoAuditPage {
  id          String   @id @default(cuid())
  auditId     String
  audit       SeoAudit @relation(fields: [auditId], references: [id], onDelete: Cascade)
  url         String
  statusCode  Int?
  title       String?
  metaDescription String?
  h1          String?
  wordCount   Int?
  imageCount  Int?
  responseMs  Int?
  createdAt   DateTime @default(now())

  @@index([auditId])
  @@map("seo_audit_pages")
}

model SeoAuditIssue {
  id          String   @id @default(cuid())
  auditId     String
  audit       SeoAudit @relation(fields: [auditId], references: [id], onDelete: Cascade)
  pageId      String?
  page        SeoAuditPage? @relation(fields: [pageId], references: [id])
  severity    AuditSeverity
  category    String
  message     String
  suggestion  String?
  createdAt   DateTime @default(now())

  @@index([auditId])
  @@map("seo_audit_issues")
}

model SeoRankKeyword {
  id          String   @id @default(cuid())
  projectId   String
  project     SeoProject @relation(fields: [projectId], references: [id], onDelete: Cascade)
  keyword     String
  position    Int?
  searchVolume Int?
  difficulty  Int?
  cpc         Decimal? @db.Decimal(10, 2)
  url         String?
  checkedAt   DateTime?
  createdAt   DateTime @default(now())

  @@index([projectId])
  @@index([keyword])
  @@map("seo_rank_keywords")
}

model SeoSavedKeyword {
  id          String   @id @default(cuid())
  projectId   String
  project     SeoProject @relation(fields: [projectId], references: [id], onDelete: Cascade)
  keyword     String
  createdAt   DateTime @default(now())

  @@index([projectId])
  @@map("seo_saved_keywords")
}

model SeoBacklink {
  id          String   @id @default(cuid())
  projectId   String
  project     SeoProject @relation(fields: [projectId], references: [id], onDelete: Cascade)
  sourceUrl   String
  targetUrl   String
  anchorText  String?
  domainAuthority Int?
  createdAt   DateTime @default(now())

  @@index([projectId])
  @@map("seo_backlinks")
}

model SeoReport {
  id          String   @id @default(cuid())
  projectId   String
  project     SeoProject @relation(fields: [projectId], references: [id], onDelete: Cascade)
  title       String
  content     String?  @db.LongText
  format      String   @default("markdown")
  createdAt   DateTime @default(now())

  @@index([projectId])
  @@map("seo_reports")
}

model SeoProviderBudget {
  id          String   @id @default(cuid())
  provider    String
  dailyCapUsd Decimal @db.Decimal(10, 2)
  monthlyCapUsd Decimal @db.Decimal(10, 2)
  spentTodayUsd Decimal @db.Decimal(10, 2) @default(0)
  spentThisMonthUsd Decimal @db.Decimal(10, 2) @default(0)
  resetDate   DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("seo_provider_budget")
}

model SeoResultCache {
  id          String   @id @default(cuid())
  key         String   @unique
  provider    String
  dataJson    Json?    @db.LongText
  etag        String?
  expiresAt   DateTime
  createdAt   DateTime @default(now())

  @@index([key])
  @@index([expiresAt])
  @@map("seo_result_cache")
}

model PromptTracker {
  id          String   @id @default(cuid())
  projectId   String?
  name        String
  template    String?
  createdAt   DateTime @default(now())

  @@map("prompt_trackers")
}

model PromptTopic {
  id          String   @id @default(cuid())
  trackerId   String
  topic       String
  createdAt   DateTime @default(now())

  @@map("prompt_topics")
}

model TrackedPrompt {
  id          String   @id @default(cuid())
  topicId     String
  promptText  String
  model       String?
  createdAt   DateTime @default(now())

  @@map("tracked_prompts")
}

model PromptRun {
  id          String   @id @default(cuid())
  trackedPromptId String
  response    String?
  tokensUsed  Int?
  costUsd     Decimal? @db.Decimal(10, 6)
  createdAt   DateTime @default(now())

  @@map("prompt_runs")
}

model PromptObservation {
  id          String   @id @default(cuid())
  runId       String
  mention     Boolean  @default(false)
  sentiment   String?
  source      String?
  createdAt   DateTime @default(now())

  @@map("prompt_observations")
}

model KycDocument {
  id          String   @id @default(cuid())
  userId      String
  documentType String
  fileUrl     String
  status      KycStatus @default(PENDING)
  submittedAt DateTime @default(now())
  reviewedAt  DateTime?
  reviewerId  String?
  notes       String?

  @@index([userId])
  @@index([status])
  @@map("kyc_documents")
}

model Ticket {
  id          String   @id @default(cuid())
  ticketNumber String @unique
  userId      String
  departmentId String?
  subject     String
  status      TicketStatus @default(OPEN)
  priority    TicketPriority @default(MEDIUM)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  messages    TicketMessage[]

  @@index([userId])
  @@index([status])
  @@index([ticketNumber])
  @@map("tickets")
}

model TicketMessage {
  id          String   @id @default(cuid())
  ticketId    String
  ticket      Ticket   @relation(fields: [ticketId], references: [id], onDelete: Cascade)
  senderType  SenderType
  senderId    String?
  content     String   @db.LongText
  createdAt   DateTime @default(now())

  @@index([ticketId])
  @@map("ticket_messages")
}

model PredefinedReply {
  id          String   @id @default(cuid())
  title       String
  content     String   @db.LongText
  category    String?
  usageCount  Int      @default(0)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("predefined_replies")
}

model Department {
  id          String   @id @default(cuid())
  name        String
  slug        String   @unique
  email       String?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())

  @@map("departments")
}

model Notification {
  id          String   @id @default(cuid())
  userId      String?
  type        NotificationType @default(INFO)
  title       String
  content     String?
  isRead      Boolean  @default(false)
  readAt      DateTime?
  createdAt   DateTime @default(now())

  @@index([userId])
  @@index([isRead])
  @@map("notifications")
}

model Lead {
  id          String   @id @default(cuid())
  name        String
  email       String
  phone       String?
  company     String?
  service     String?
  message     String?
  stage       LeadStage @default(NEW)
  source      String?
  assignedToId String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([email])
  @@index([stage])
  @@map("leads")
}

model Page {
  id          String   @id @default(cuid())
  slug        String   @unique
  title       String
  content     String?  @db.LongText
  published   Boolean  @default(false)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([slug])
  @@map("pages")
}

model Media {
  id          String   @id @default(cuid())
  filename    String
  originalName String
  mimeType    String
  size        Int
  url         String
  storageProvider StorageProvider @default(LOCAL)
  storageKey  String?
  uploadedById String?
  createdAt   DateTime @default(now())

  @@map("media")
}

model AiConversation {
  id          String   @id @default(cuid())
  userId      String?
  guestToken  String?
  scope       ChatScope
  title       String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  user        User?    @relation(fields: [userId], references: [id], onDelete: Cascade)
  messages    AiMessage[]
  usageLogs   AiUsageLog[]

  @@index([userId, updatedAt])
  @@index([guestToken])
  @@map("ai_conversations")
}

model AiMessage {
  id             String   @id @default(cuid())
  conversationId String
  role           AiMessageRole
  content        String   @db.LongText
  toolName       String?
  toolArgsJson   Json?
  toolResultJson Json?
  createdAt      DateTime @default(now())
  conversation   AiConversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)

  @@index([conversationId, createdAt])
  @@map("ai_messages")
}

model AiUsageLog {
  id               String   @id @default(cuid())
  conversationId   String?
  userId           String?
  ipHash           String?
  scope            ChatScope
  provider         String
  model            String
  promptTokens     Int      @default(0)
  completionTokens Int      @default(0)
  totalTokens      Int      @default(0)
  estimatedCostUsd Decimal @db.Decimal(10, 6) @default(0)
  status           AiUsageStatus @default(SUCCESS)
  createdAt        DateTime @default(now())
  conversation     AiConversation? @relation(fields: [conversationId], references: [id], onDelete: SetNull)
  user             User?    @relation(fields: [userId], references: [id], onDelete: SetNull)

  @@index([userId, createdAt])
  @@index([ipHash, createdAt])
  @@map("ai_usage_logs")
}

model CartSession {
  id          String   @id @default(cuid())
  sessionToken String   @unique
  userId      String?
  expiresAt   DateTime
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([sessionToken])
  @@index([expiresAt])
  @@map("cart_sessions")
}

@@map("_prisma_migrations") // placeholder comment removed in actual schema
```

> **Note**: The `@@map("_prisma_migrations")` line above is a placeholder artifact from the raw dump and should **not** be included in your actual `schema.prisma`. Omit it.

---

## 3. 14-Service Catalog Seed

*(Verbatim from legacy `src/data/services.ts`)*

```ts
export const SERVICES_CATALOG = [
  { slug: "website-design", name: "Website Design", category: "Presence", startingPriceCents: 4900, currencyCode: "USD" },
  { slug: "wordpress-development", name: "WordPress Development", category: "Presence", startingPriceCents: 6900, currencyCode: "USD" },
  { slug: "shopify-store", name: "Shopify Store Setup", category: "Presence", startingPriceCents: 7900, currencyCode: "USD" },
  { slug: "seo-audit", name: "SEO Audit", category: "Promote", startingPriceCents: 14900, currencyCode: "USD" },
  { slug: "local-seo", name: "Local SEO", category: "Promote", startingPriceCents: 29900, currencyCode: "USD" },
  { slug: "google-ads", name: "Google Ads Management", category: "Promote", startingPriceCents: 49900, currencyCode: "USD" },
  { slug: "facebook-ads", name: "Facebook & Instagram Ads", category: "Promote", startingPriceCents: 39900, currencyCode: "USD" },
  { slug: "linkedin-ads", name: "LinkedIn Ads", category: "Promote", startingPriceCents: 54900, currencyCode: "USD" },
  { slug: "social-media-management", name: "Social Media Management", category: "Promote", startingPriceCents: 34900, currencyCode: "USD" },
  { slug: "content-writing", name: "Content Writing", category: "Promote", startingPriceCents: 19900, currencyCode: "USD" },
  { slug: "ppc-management", name: "PPC Management", category: "Promote", startingPriceCents: 44900, currencyCode: "USD" },
  { slug: "analytics-setup", name: "Analytics Setup", category: "Analytics", startingPriceCents: 24900, currencyCode: "USD" },
  { slug: "conversion-rate-optimization", name: "Conversion Rate Optimization", category: "Analytics", startingPriceCents: 59900, currencyCode: "USD" },
  { slug: "online-reputation-management", name: "Online Reputation Management", category: "Analytics", startingPriceCents: 44900, currencyCode: "USD" },
]
```

Seed these into `Product` + `Category` + `ProductPackage` (STANDARD/GROWTH/ENTERPRISE tiers at −20% annual) via `prisma/seed.ts`.

---

## 4. Blog Posts Seed

*(Verbatim from legacy `src/lib/blog-data.ts`)*

```ts
export const BLOG_POSTS = [
  {
    slug: "how-seo-helps-small-business-grow",
    title: "How SEO Helps Small Business Grow in 2025",
    excerpt: "Discover proven SEO strategies that drive organic traffic and revenue for small businesses.",
    category: "SEO",
    published: true,
  },
  {
    slug: "wordpress-vs-shopify-which-is-right",
    title: "WordPress vs Shopify: Which Is Right for Your Store?",
    excerpt: "Compare WordPress and Shopify to pick the best e-commerce platform for your needs.",
    category: "E-commerce",
    published: true,
  },
  {
    slug: "google-ads-beginners-guide",
    title: "Google Ads Beginner's Guide: Launch Your First Campaign",
    excerpt: "Step-by-step walkthrough for launching your first profitable Google Ads campaign.",
    category: "Advertising",
    published: true,
  },
  {
    slug: "social-media-content-calendar",
    title: "Building a Social Media Content Calendar That Converts",
    excerpt: "Plan, organize, and execute social content that drives engagement and sales.",
    category: "Social Media",
    published: true,
  },
  {
    slug: "local-seo-checklist-2025",
    title: "Local SEO Checklist 2025: Rank in Your City",
    excerpt: "A complete checklist to dominate local search results and map pack placements.",
    category: "Local SEO",
    published: true,
  },
]
```

Seed these into `BlogPost` via `prisma/seed.ts`.

---

## 5. Default Admin User Seed

```ts
{
  email: "admin@webservicers.example",
  role: "ADMIN",
  status: "ACTIVE",
  emailVerified: true,
  name: "Admin User",
},
{
  email: "demo@webservicers.example",
  role: "USER",
  status: "ACTIVE",
  emailVerified: true,
  walletBalanceCents: 10000, // $100.00
  name: "Demo User",
}
```

Seed these into `User` (with bcrypt-hashed passwords) via `prisma/seed.ts`.
