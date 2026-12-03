import {
  PrismaClient,
  UserRole,
  ModuleKey,
  UserStatus,
} from "@prisma/client";

type Action = "read" | "write" | "delete" | "manage";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding WebServicers database...");

  // --------------------------------------------------------------------------
  // 1. Roles & Permissions (RBAC)
  // --------------------------------------------------------------------------
  const moduleKeys: ModuleKey[] = [
    "products_store",
    "smm_panel",
    "seo_suite",
    "support_helpdesk",
    "billing_wallet",
    "affiliates_resellers",
    "ai_copilot",
    "blog_cms",
    "knowledge_base",
    "public_api",
  ];

  const actions: Action[] = ["read", "write", "delete", "manage"];

  await prisma.rolePermission.deleteMany();

  const rolePerms: Array<{ role: UserRole; module: ModuleKey; action: Action }> = [];
  for (const role of ["ADMIN", "STAFF", "USER"] as UserRole[]) {
    for (const mod of moduleKeys) {
      for (const action of actions) {
        const isAdminStaff = role === "ADMIN" || role === "STAFF";
        const isUserWrite =
          mod === "billing_wallet" ||
          mod === "support_helpdesk" ||
          mod === "public_api";
        if (isAdminStaff || action === "read" || (role === "USER" && isUserWrite)) {
          rolePerms.push({ role, module: mod, action });
        }
      }
    }
  }

  await prisma.rolePermission.createMany({
    data: rolePerms,
    skipDuplicates: true,
  });
  console.log(`  ✓ ${rolePerms.length} role permissions seeded`);

  // --------------------------------------------------------------------------
  // 2. Currencies
  // --------------------------------------------------------------------------
  await prisma.currency.createMany({
    data: [
      { code: "USD", name: "US Dollar", symbol: "$", rateToUsd: 1 },
      { code: "EUR", name: "Euro", symbol: "€", rateToUsd: 0.93 },
      { code: "GBP", name: "British Pound", symbol: "£", rateToUsd: 0.79 },
      { code: "INR", name: "Indian Rupee", symbol: "₹", rateToUsd: 0.012 },
    ],
    skipDuplicates: true,
  });
  console.log("  ✓ currencies seeded");

  // --------------------------------------------------------------------------
  // 3. Payment Gateways (no secret values — those live in Integration Hub)
  // --------------------------------------------------------------------------
  await prisma.paymentGateway.createMany({
    data: [
      { slug: "stripe", name: "Stripe", isEnabled: true, isTestMode: true, sortOrder: 1 },
      { slug: "paypal", name: "PayPal", isEnabled: true, isTestMode: true, sortOrder: 2 },
      { slug: "razorpay", name: "Razorpay", isEnabled: true, isTestMode: true, sortOrder: 3 },
      { slug: "payu", name: "PayU", isEnabled: true, isTestMode: true, sortOrder: 4 },
      { slug: "cashfree", name: "Cashfree", isEnabled: true, isTestMode: true, sortOrder: 5 },
      { slug: "coinpayments", name: "CoinPayments", isEnabled: false, isTestMode: true, sortOrder: 6 },
      { slug: "bank_manual", name: "Bank Transfer (Manual)", isEnabled: true, isTestMode: false, sortOrder: 7 },
    ],
    skipDuplicates: true,
  });
  console.log("  ✓ payment gateways seeded");

  // --------------------------------------------------------------------------
  // 4. App Modules (feature-flag registry)
  // --------------------------------------------------------------------------
  const defaultModules: Array<{ key: ModuleKey; name: string; description: string; sortOrder: number }> = [
    { key: "products_store", name: "Products Store", description: "Public service catalog & pricing pages", sortOrder: 1 },
    { key: "smm_panel", name: "SMM Panel", description: "Social media marketing services via PerfectPanel", sortOrder: 2 },
    { key: "seo_suite", name: "SEO Suite", description: "OpenSEO workspace & direct SEO tools", sortOrder: 3 },
    { key: "support_helpdesk", name: "Support Helpdesk", description: "Ticketing & customer support", sortOrder: 4 },
    { key: "billing_wallet", name: "Billing & Wallet", description: "Invoices, wallet balance, payments", sortOrder: 5 },
    { key: "affiliates_resellers", name: "Affiliates & Resellers", description: "Referral program & payouts", sortOrder: 6 },
    { key: "ai_copilot", name: "AI Copilot (Loon)", description: "AI assistant & copilot integration", sortOrder: 7 },
    { key: "blog_cms", name: "Blog CMS", description: "Public blog & articles", sortOrder: 8 },
    { key: "knowledge_base", name: "Knowledge Base", description: "Self-help knowledge base articles", sortOrder: 9 },
    { key: "public_api", name: "Public API", description: "Authenticated public API access", sortOrder: 10 },
  ];
  await prisma.appModule.createMany({
    data: defaultModules,
    skipDuplicates: true,
  });
  console.log(`  ✓ ${defaultModules.length} app modules seeded`);

  // --------------------------------------------------------------------------
  // 5. Navigation Items (DB-driven public chrome)
  // --------------------------------------------------------------------------
  await prisma.navigationItem.createMany({
    data: [
      { label: "Home", href: "/", sortOrder: 1, isActive: true },
      { label: "Services", href: "/services", sortOrder: 2, isActive: true },
      { label: "Pricing", href: "/pricing", sortOrder: 3, isActive: true },
      { label: "Blog", href: "/blog", sortOrder: 4, isActive: true },
      { label: "Knowledge Base", href: "/kb", sortOrder: 5, isActive: true },
      { label: "About", href: "/about", sortOrder: 6, isActive: true },
      { label: "Contact", href: "/contact", sortOrder: 7, isActive: true },
      { label: "Login", href: "/login", sortOrder: 8, isActive: true },
    ],
    skipDuplicates: true,
  });
  console.log("  ✓ navigation items seeded");

  // --------------------------------------------------------------------------
  // 6. Settings (public-facing brand settings)
  // --------------------------------------------------------------------------
  await prisma.setting.createMany({
    data: [
      { key: "site.name", value: "WebServicers", type: "string", isPublic: true },
      { key: "site.tagline", value: "Scalable web services, rebuilt.", type: "string", isPublic: true },
      { key: "site.currency", value: "USD", type: "string", isPublic: true },
      { key: "checkout.allow_guest", value: "true", type: "boolean", isPublic: true },
    ],
    skipDuplicates: true,
  });
  console.log("  ✓ settings seeded");

  // --------------------------------------------------------------------------
  // 7. Users (admin + demo)
  // --------------------------------------------------------------------------
  const bcrypt = await import("bcryptjs");
  const passwordHash = await bcrypt.hash("admin123", 10);

  const _admin = await prisma.user.upsert({
    where: { email: "admin@webservicers.example" },
    update: {},
    create: {
      email: "admin@webservicers.example",
      name: "Admin User",
      passwordHash,
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      emailVerified: new Date(),
      walletBalance: 0,
    },
  });

  const _demo = await prisma.user.upsert({
    where: { email: "demo@webservicers.example" },
    update: {},
    create: {
      email: "demo@webservicers.example",
      name: "Demo Customer",
      passwordHash,
      role: UserRole.USER,
      status: UserStatus.ACTIVE,
      emailVerified: new Date(),
      walletBalance: 100,
      currencyCode: "USD",
    },
  });
  console.log("  ✓ users seeded (admin + demo)");

  // --------------------------------------------------------------------------
  // 8. Categories & Products (initial seed data)
  // --------------------------------------------------------------------------
  const usd = await prisma.currency.findUnique({ where: { code: "USD" } });

  const hostingCat = await prisma.category.upsert({
    where: { slug: "web-hosting" },
    update: {},
    create: { name: "Web Hosting", slug: "web-hosting", description: "Shared & cloud hosting plans", sortOrder: 1, isActive: true },
  });
  const seoCat = await prisma.category.upsert({
    where: { slug: "seo" },
    update: {},
    create: { name: "SEO", slug: "seo", description: "Search engine optimization services", sortOrder: 2, isActive: true },
  });
  const smmCat = await prisma.category.upsert({
    where: { slug: "smm" },
    update: {},
    create: { name: "SMM", slug: "smm", description: "Social media marketing services", sortOrder: 3, isActive: true },
  });

  const productHosting = await prisma.product.upsert({
    where: { slug: "web-hosting-starter" },
    update: {},
    create: {
      categoryId: hostingCat.id,
      currencyId: usd!.id,
      name: "Web Hosting Starter",
      slug: "web-hosting-starter",
      description: "Entry-level shared hosting for small websites.",
      shortDesc: "Shared hosting starter plan.",
      isPopular: true,
      isActive: true,
      sortOrder: 1,
    },
  });
  await prisma.productPackage.createMany({
    data: [
      { productId: productHosting.id, name: "Monthly", price: 9, billingCycle: "monthly", isDefault: true, sortOrder: 1 },
      { productId: productHosting.id, name: "Yearly", price: 90, billingCycle: "yearly", sortOrder: 2 },
    ],
  });
  await prisma.productAddon.createMany({
    data: [
      { productId: productHosting.id, name: "Extra Storage (20GB)", price: 3, sortOrder: 1 },
      { productId: productHosting.id, name: "Priority Support", price: 5, sortOrder: 2 },
    ],
  });
  await prisma.productRequirement.createMany({
    data: [
      { productId: productHosting.id, label: "Domain Name", type: "text", required: true, sortOrder: 1 },
      { productId: productHosting.id, label: "Server Location", type: "select", options: ["US", "EU", "APAC"], required: false, sortOrder: 2 },
    ],
  });

  const productSeo = await prisma.product.upsert({
    where: { slug: "seo-audit-pro" },
    update: {},
    create: {
      categoryId: seoCat.id,
      currencyId: usd!.id,
      name: "SEO Audit Pro",
      slug: "seo-audit-pro",
      description: "Comprehensive technical SEO audit and report.",
      shortDesc: "Technical SEO audit.",
      isPopular: false,
      isActive: true,
      sortOrder: 2,
    },
  });
  await prisma.productPackage.createMany({
    data: [
      { productId: productSeo.id, name: "One-time", price: 149, billingCycle: "one_time", isDefault: true, sortOrder: 1 },
    ],
  });

  const productSmm = await prisma.product.upsert({
    where: { slug: "smm-growth-package" },
    update: {},
    create: {
      categoryId: smmCat.id,
      currencyId: usd!.id,
      name: "SMM Growth Package",
      slug: "smm-growth-package",
      description: "Social media growth services for Instagram, TikTok, and Twitter.",
      shortDesc: "SMM growth package.",
      isPopular: true,
      isActive: true,
      sortOrder: 3,
    },
  });
  await prisma.productPackage.createMany({
    data: [
      { productId: productSmm.id, name: "Monthly", price: 49, billingCycle: "monthly", isDefault: true, sortOrder: 1 },
    ],
  });

  console.log("  ✓ categories, products, packages, addons & requirements seeded");

  // --------------------------------------------------------------------------
  // 9. Default Modules enabled state (ensure all enabled by default)
  // --------------------------------------------------------------------------
  await prisma.appModule.updateMany({
    data: { enabled: true },
  });

  console.log("✅ Seed complete.");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
