import {
  PrismaClient,
  Prisma,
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

  await prisma.user.upsert({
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

  await prisma.user.upsert({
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
// 10. Additional Currencies (CAD, AUD) per doc 08 Section 3
// --------------------------------------------------------------------------
await prisma.currency.createMany({
  data: [
    { code: "CAD", name: "Canadian Dollar", symbol: "CA$", rateToUsd: 1.38 },
    { code: "AUD", name: "Australian Dollar", symbol: "A$", rateToUsd: 1.52 },
  ],
  skipDuplicates: true,
});
console.log("  ✓ additional currencies seeded");

// --------------------------------------------------------------------------
// 11. Additional Categories (Presence, Promote, Analytics) per doc 08 Section 3
// --------------------------------------------------------------------------
const presenceCat = await prisma.category.upsert({
  where: { slug: "presence" },
  update: {},
  create: { name: "Presence", slug: "presence", description: "Establish your online presence", sortOrder: 1, isActive: true },
});
const promoteCat = await prisma.category.upsert({
  where: { slug: "promote" },
  update: {},
  create: { name: "Promote", slug: "promote", description: "Promote your business across channels", sortOrder: 2, isActive: true },
});
const analyticsCat = await prisma.category.upsert({
  where: { slug: "analytics" },
  update: {},
  create: { name: "Analytics", slug: "analytics", description: "Measure and optimize performance", sortOrder: 3, isActive: true },
});

// --------------------------------------------------------------------------
// 12. All 14 Products from doc 08 Section 3
// --------------------------------------------------------------------------
const productsData = [
  {
    slug: "website",
    name: "Managed Website",
    category: presenceCat,
    shortDesc: "Always-on hosting, security, and continuous updates without the dev overhead.",
    description: "Keep your business website fast, secure, and continuously updated. We handle cloud hosting, SSL, daily backups, Core Web Vitals tuning, and monthly content edits on one predictable plan.",
    priceUsd: 49,
    isPopular: true,
    sortOrder: 1,
    tiers: [
      { name: "Standard", price: 49, billingCycle: "monthly", isDefault: true, description: "Essential managed hosting, security, and uptime protection." },
      { name: "Growth", price: 99, billingCycle: "monthly", isDefault: false, description: "For growing teams needing rapid edits and speed optimization." },
      { name: "Enterprise", price: 199, billingCycle: "monthly", isDefault: false, description: "Multi-region resilience with dedicated engineering support." },
    ],
    addons: [
      { name: "Extra Storage (20GB)", price: 3 },
      { name: "Priority Support", price: 5 },
    ],
    requirements: [
      { label: "Domain Name", type: "text", required: true },
      { label: "Server Location", type: "select", options: ["US", "EU", "APAC"], required: false },
    ],
  },
  {
    slug: "website-design",
    name: "Website Design",
    category: presenceCat,
    shortDesc: "Custom website design and development.",
    description: "Professional website design tailored to your brand with responsive layouts, conversion-focused copy, and fast load times.",
    priceUsd: 79,
    isPopular: false,
    sortOrder: 2,
    tiers: [
      { name: "Standard", price: 79, billingCycle: "monthly", isDefault: true, description: "Custom homepage + up to 5 inner pages." },
      { name: "Growth", price: 149, billingCycle: "monthly", isDefault: false, description: "Custom homepage + up to 10 inner pages + blog integration." },
      { name: "Enterprise", price: 299, billingCycle: "monthly", isDefault: false, description: "Full custom website + e-commerce + ongoing maintenance." },
    ],
    addons: [
      { name: "Logo Design", price: 50 },
      { name: "Copywriting", price: 100 },
    ],
    requirements: [
      { label: "Brand Guidelines", type: "file", required: false },
      { label: "Site Map", type: "text", required: true },
    ],
  },
  {
    slug: "seo",
    name: "SEO Services",
    category: promoteCat,
    shortDesc: "Search engine optimization to grow organic traffic.",
    description: "Comprehensive SEO including keyword research, on-page optimization, technical audits, and link building to improve your search rankings.",
    priceUsd: 99,
    isPopular: true,
    sortOrder: 3,
    tiers: [
      { name: "Standard", price: 99, billingCycle: "monthly", isDefault: true, description: "On-page optimization for up to 10 pages." },
      { name: "Growth", price: 199, billingCycle: "monthly", isDefault: false, description: "On-page + off-page SEO with monthly backlink outreach." },
      { name: "Enterprise", price: 499, billingCycle: "monthly", isDefault: false, description: "Full SEO campaign with content creation and reporting." },
    ],
    addons: [
      { name: "Keyword Research", price: 100 },
      { name: "Technical Audit", price: 200 },
    ],
    requirements: [
      { label: "Target Keywords", type: "text", required: true },
      { label: "Competitor URLs", type: "textarea", required: false },
    ],
  },
  {
    slug: "google-my-business",
    name: "Google My Business",
    category: promoteCat,
    shortDesc: "Google Business Profile optimization.",
    description: "Optimize your Google Business Profile for local search visibility, including posts, photos, Q&A, and review management.",
    priceUsd: 49,
    isPopular: false,
    sortOrder: 4,
    tiers: [
      { name: "Standard", price: 49, billingCycle: "monthly", isDefault: true, description: "Profile setup and basic optimization." },
      { name: "Growth", price: 99, billingCycle: "monthly", isDefault: false, description: "Profile optimization + monthly posts and review responses." },
      { name: "Enterprise", price: 199, billingCycle: "monthly", isDefault: false, description: "Full local SEO management with citation building." },
    ],
    addons: [
      { name: "Photo Uploads", price: 25 },
      { name: "Review Management", price: 50 },
    ],
    requirements: [
      { label: "Business Name", type: "text", required: true },
      { label: "Business Address", type: "text", required: true },
    ],
  },
  {
    slug: "google-search-ads",
    name: "Google Search Ads",
    category: promoteCat,
    shortDesc: "Pay-per-click advertising on Google Search.",
    description: "Targeted Google Search Ads campaigns with keyword research, ad copy, bid management, and conversion tracking.",
    priceUsd: 149,
    isPopular: false,
    sortOrder: 5,
    tiers: [
      { name: "Standard", price: 149, billingCycle: "monthly", isDefault: true, description: "Campaign setup + monthly optimization (up to $500 ad spend)." },
      { name: "Growth", price: 299, billingCycle: "monthly", isDefault: false, description: "Multiple campaigns + A/B testing (up to $1,500 ad spend)." },
      { name: "Enterprise", price: 599, billingCycle: "monthly", isDefault: false, description: "Full-funnel PPC with landing page optimization (up to $5,000 ad spend)." },
    ],
    addons: [
      { name: "Landing Page", price: 300 },
      { name: "Conversion Tracking", price: 100 },
    ],
    requirements: [
      { label: "Monthly Budget", type: "text", required: true },
      { label: "Target Locations", type: "text", required: true },
    ],
  },
  {
    slug: "google-shopping-ads",
    name: "Google Shopping Ads",
    category: promoteCat,
    shortDesc: "Product listing ads on Google Shopping.",
    description: "Google Shopping campaigns to showcase your products directly in search results with images, prices, and merchant info.",
    priceUsd: 149,
    isPopular: false,
    sortOrder: 6,
    tiers: [
      { name: "Standard", price: 149, billingCycle: "monthly", isDefault: true, description: "Shopping feed setup + campaign management." },
      { name: "Growth", price: 299, billingCycle: "monthly", isDefault: false, description: "Multiple product campaigns + bid optimization." },
      { name: "Enterprise", price: 599, billingCycle: "monthly", isDefault: false, description: "Full Shopping + PMax with dynamic remarketing." },
    ],
    addons: [
      { name: "Product Feed Optimization", price: 150 },
      { name: "Merchant Center Setup", price: 100 },
    ],
    requirements: [
      { label: "Product Catalog URL", type: "url", required: true },
      { label: "Merchant Center ID", type: "text", required: false },
    ],
  },
  {
    slug: "facebook-ads",
    name: "Facebook Ads",
    category: promoteCat,
    shortDesc: "Paid social advertising on Facebook.",
    description: "Facebook Ads campaigns with audience targeting, creative design, and performance optimization to drive leads and sales.",
    priceUsd: 99,
    isPopular: false,
    sortOrder: 7,
    tiers: [
      { name: "Standard", price: 99, billingCycle: "monthly", isDefault: true, description: "Single campaign + audience setup (up to $500 ad spend)." },
      { name: "Growth", price: 199, billingCycle: "monthly", isDefault: false, description: "Multiple campaigns + creative rotation (up to $2,000 ad spend)." },
      { name: "Enterprise", price: 499, billingCycle: "monthly", isDefault: false, description: "Full-funnel Meta ads with retargeting (up to $10,000 ad spend)." },
    ],
    addons: [
      { name: "Creative Design", price: 200 },
      { name: "Pixel Setup", price: 100 },
    ],
    requirements: [
      { label: "Facebook Page URL", type: "url", required: true },
      { label: "Ad Account ID", type: "text", required: false },
    ],
  },
  {
    slug: "instagram-ads",
    name: "Instagram Ads",
    category: promoteCat,
    shortDesc: "Paid social advertising on Instagram.",
    description: "Instagram Ads including Stories, Reels, and Feed placements with visual creative and influencer-style content.",
    priceUsd: 99,
    isPopular: false,
    sortOrder: 8,
    tiers: [
      { name: "Standard", price: 99, billingCycle: "monthly", isDefault: true, description: "Feed + Stories campaign setup (up to $500 ad spend)." },
      { name: "Growth", price: 199, billingCycle: "monthly", isDefault: false, description: "Feed + Stories + Reels (up to $2,000 ad spend)." },
      { name: "Enterprise", price: 499, billingCycle: "monthly", isDefault: false, description: "Full Instagram funnel with influencer collabs (up to $10,000 ad spend)." },
    ],
    addons: [
      { name: "Reels Production", price: 300 },
      { name: "Influencer Outreach", price: 500 },
    ],
    requirements: [
      { label: "Instagram Handle", type: "text", required: true },
      { label: "Ad Account ID", type: "text", required: false },
    ],
  },
  {
    slug: "youtube-ads",
    name: "YouTube Ads",
    category: promoteCat,
    shortDesc: "Video advertising on YouTube.",
    description: "YouTube video ads including skippable in-stream, bumper, and discovery ads with video production and targeting.",
    priceUsd: 149,
    isPopular: false,
    sortOrder: 9,
    tiers: [
      { name: "Standard", price: 149, billingCycle: "monthly", isDefault: true, description: "In-stream ad campaign setup (up to $500 ad spend)." },
      { name: "Growth", price: 299, billingCycle: "monthly", isDefault: false, description: "In-stream + bumper + discovery (up to $2,000 ad spend)." },
      { name: "Enterprise", price: 599, billingCycle: "monthly", isDefault: false, description: "Full YouTube funnel with video production (up to $10,000 ad spend)." },
    ],
    addons: [
      { name: "Video Production", price: 500 },
      { name: "Channel Setup", price: 150 },
    ],
    requirements: [
      { label: "YouTube Channel URL", type: "url", required: true },
      { label: "Video Assets", type: "file", required: false },
    ],
  },
  {
    slug: "tiktok-marketing",
    name: "TikTok Marketing",
    category: promoteCat,
    shortDesc: "Organic and paid TikTok growth.",
    description: "TikTok marketing including organic content creation, paid ads, and influencer partnerships to reach Gen Z and Millennial audiences.",
    priceUsd: 99,
    isPopular: false,
    sortOrder: 10,
    tiers: [
      { name: "Standard", price: 99, billingCycle: "monthly", isDefault: true, description: "Organic content strategy + 4 videos/month." },
      { name: "Growth", price: 199, billingCycle: "monthly", isDefault: false, description: "Organic + paid ads (up to $1,000 ad spend)." },
      { name: "Enterprise", price: 499, billingCycle: "monthly", isDefault: false, description: "Full TikTok ecosystem with creator partnerships." },
    ],
    addons: [
      { name: "Video Production", price: 250 },
      { name: "Creator Partnerships", price: 500 },
    ],
    requirements: [
      { label: "TikTok Handle", type: "text", required: true },
      { label: "Target Audience", type: "text", required: true },
    ],
  },
  {
    slug: "linkedin-marketing",
    name: "LinkedIn Marketing",
    category: promoteCat,
    shortDesc: "B2B marketing on LinkedIn.",
    description: "LinkedIn marketing including company page optimization, thought leadership content, and B2B lead generation ads.",
    priceUsd: 149,
    isPopular: false,
    sortOrder: 11,
    tiers: [
      { name: "Standard", price: 149, billingCycle: "monthly", isDefault: true, description: "Company page setup + 4 posts/month." },
      { name: "Growth", price: 299, billingCycle: "monthly", isDefault: false, description: "Page optimization + Sponsored Content (up to $1,500 ad spend)." },
      { name: "Enterprise", price: 599, billingCycle: "monthly", isDefault: false, description: "Full B2B funnel with Sales Navigator and InMail." },
    ],
    addons: [
      { name: "Thought Leadership Articles", price: 200 },
      { name: "Sales Navigator", price: 100 },
    ],
    requirements: [
      { label: "Company Page URL", type: "url", required: true },
      { label: "Target Industries", type: "text", required: true },
    ],
  },
  {
    slug: "android-marketing",
    name: "Android App Marketing",
    category: promoteCat,
    shortDesc: "Google Play Store app promotion.",
    description: "Android app marketing including ASO (App Store Optimization), install campaigns, and user acquisition for Google Play.",
    priceUsd: 149,
    isPopular: false,
    sortOrder: 12,
    tiers: [
      { name: "Standard", price: 149, billingCycle: "monthly", isDefault: true, description: "ASO optimization + basic install campaign." },
      { name: "Growth", price: 299, billingCycle: "monthly", isDefault: false, description: "ASO + install campaigns + review management." },
      { name: "Enterprise", price: 599, billingCycle: "monthly", isDefault: false, description: "Full user acquisition with retargeting and analytics." },
    ],
    addons: [
      { name: "App Store Screenshots", price: 150 },
      { name: "Video App Preview", price: 300 },
    ],
    requirements: [
      { label: "Play Store URL", type: "url", required: true },
      { label: "App Category", type: "text", required: true },
    ],
  },
  {
    slug: "marketing-analytics",
    name: "Marketing Analytics",
    category: analyticsCat,
    shortDesc: "Marketing data analysis and reporting.",
    description: "Marketing analytics setup including GA4, custom dashboards, attribution modeling, and performance reporting.",
    priceUsd: 149,
    isPopular: false,
    sortOrder: 13,
    tiers: [
      { name: "Standard", price: 149, billingCycle: "monthly", isDefault: true, description: "GA4 setup + monthly performance report." },
      { name: "Growth", price: 299, billingCycle: "monthly", isDefault: false, description: "GA4 + custom dashboards + attribution." },
      { name: "Enterprise", price: 599, billingCycle: "monthly", isDefault: false, description: "Full marketing data stack with predictive analytics." },
    ],
    addons: [
      { name: "Custom Dashboard", price: 500 },
      { name: "Attribution Modeling", price: 300 },
    ],
    requirements: [
      { label: "GA4 Measurement ID", type: "text", required: true },
      { label: "Data Sources", type: "text", required: false },
    ],
  },
  {
    slug: "social-media-marketing",
    name: "Social Media Marketing",
    category: promoteCat,
    shortDesc: "Multi-channel social media management.",
    description: "End-to-end social media management across Facebook, Instagram, Twitter, LinkedIn, and TikTok with content calendar and community management.",
    priceUsd: 129,
    isPopular: true,
    sortOrder: 14,
    tiers: [
      { name: "Standard", price: 129, billingCycle: "monthly", isDefault: true, description: "2 platforms + 8 posts/month." },
      { name: "Growth", price: 249, billingCycle: "monthly", isDefault: false, description: "4 platforms + 16 posts/month + community management." },
      { name: "Enterprise", price: 499, billingCycle: "monthly", isDefault: false, description: "All platforms + paid amplification + influencer campaigns." },
    ],
    addons: [
      { name: "Content Calendar", price: 100 },
      { name: "Community Management", price: 200 },
    ],
    requirements: [
      { label: "Social Handles", type: "text", required: true },
      { label: "Posting Frequency", type: "select", options: ["3x/week", "Daily", "2x/Daily"], required: false },
    ],
  },
];

for (const pd of productsData) {
  const product = await prisma.product.upsert({
    where: { slug: pd.slug },
    update: {},
    create: {
      categoryId: pd.category.id,
      currencyId: usd!.id,
      name: pd.name,
      slug: pd.slug,
      description: pd.description,
      shortDesc: pd.shortDesc,
      isPopular: pd.isPopular,
      isActive: true,
      sortOrder: pd.sortOrder,
    },
  });

  await prisma.productPackage.createMany({
    data: pd.tiers.map((t, i) => ({
      productId: product.id,
      name: t.name,
      price: t.price,
      billingCycle: t.billingCycle,
      isDefault: t.isDefault,
      sortOrder: i + 1,
    })),
    skipDuplicates: true,
  });

  await prisma.productAddon.createMany({
    data: pd.addons.map((a, i) => ({
      productId: product.id,
      name: a.name,
      price: a.price,
      sortOrder: i + 1,
    })),
    skipDuplicates: true,
  });

  await prisma.productRequirement.createMany({
    data: pd.requirements.map((r, i) => ({
      productId: product.id,
      label: r.label,
      type: r.type,
      options: r.options ? JSON.stringify(r.options) : Prisma.JsonNull,
      required: r.required,
      sortOrder: i + 1,
    })),
    skipDuplicates: true,
  });
}
console.log(`  ✓ ${productsData.length} products seeded`);

// --------------------------------------------------------------------------
// 13. Blog Posts from doc 08 Section 4
// --------------------------------------------------------------------------
const blogPosts = [
  {
    slug: "technical-seo-architecture-playbook",
    title: "The 2026 Technical SEO Architecture Playbook for Compounding Traffic",
    excerpt: "How to structure crawl budgets, canonical clusters, and Core Web Vitals so every new landing page ranks faster without cannibalization.",
    content: "# The 2026 Technical SEO Architecture Playbook for Compounding Traffic\n\nHow to structure crawl budgets, canonical clusters, and Core Web Vitals so every new landing page ranks faster without cannibalization.\n\n## 1. Design a Shallow, Intent-Mapped URL Hierarchy\n\nSearch engines allocate crawl budget based on authority and internal link depth. When service pages or comparison hubs sit five clicks deep behind paginated archives, discovery slows and rankings plateau.\n\nGroup your commercial pages into clean topic clusters: a pillar service hub linking bi-directionally to supporting use-case pages, case studies, and interactive tools.\n\n## 2. Core Web Vitals as a Conversion Multiplier\n\nPassing Core Web Vitals isn't just a ranking tie-breaker—it directly lowers paid and organic bounce rates. Deferring non-critical third-party tag scripts and serving AVIF/WebP hero media routinely lifts form submissions by 12–18%.",
    category: "SEO",
    published: true,
    publishedAt: new Date("2026-11-18"),
  },
  {
    slug: "google-search-ads-roas-guardrails",
    title: "Google Search Ads: Building Tight ROAS Guardrails Without Starving Scale",
    excerpt: "A practical framework for negative keyword hygiene, exact-match intent sculpting, and offline conversion imports.",
    content: "# Google Search Ads: Building Tight ROAS Guardrails Without Starving Scale\n\nA practical framework for negative keyword hygiene, exact-match intent sculpting, and offline conversion imports.\n\n## 1. Stop Optimizing for Raw Form Fills\n\nSmart Bidding algorithms optimize for whatever signal you give them. If your conversion action fires on every unverified lead form, automated bidding will chase cheap, low-intent clicks.\n\nBy syncing CRM lead qualification back to Google Ads, Target ROAS and Maximize Conversion Value bids shift budget toward prospects that actually close.",
    category: "Paid Ads",
    published: true,
    publishedAt: new Date("2026-11-12"),
  },
  {
    slug: "high-converting-service-landing-pages",
    title: "Anatomy of a High-Converting B2B Service Page",
    excerpt: "Why above-the-fold clarity, proof-adjacent CTAs, and transparent pricing anchors outperform clever copy.",
    content: "# Anatomy of a High-Converting B2B Service Page\n\nWhy above-the-fold clarity, proof-adjacent CTAs, and transparent pricing anchors outperform clever copy.\n\n## 1. Clarity Beats Cleverness Every Time\n\nVisitors arriving from search or paid ads decide in under five seconds whether your page solves their problem. Replace vague slogans with specific outcomes, clear deliverables, and a frictionless next step.",
    category: "Web Design",
    published: true,
    publishedAt: new Date("2026-11-05"),
  },
  {
    slug: "ga4-server-side-attribution-blueprint",
    title: "GA4 & Server-Side Attribution: Fixing Dark-Funnel Blind Spots",
    excerpt: "How to unify UTM governance, first-party cookies, and CRM revenue attribution in one clean reporting pipeline.",
    content: "# GA4 & Server-Side Attribution: Fixing Dark-Funnel Blind Spots\n\nHow to unify UTM governance, first-party cookies, and CRM revenue attribution in one clean reporting pipeline.\n\n## 1. Standardize Your UTM Taxonomy\n\nInconsistent casing or ad-hoc campaign tags fragment your acquisition reports. Enforce lowercase, hyphenated UTMs across every channel so GA4 and your CRM agree on source/medium.",
    category: "Analytics",
    published: true,
    publishedAt: new Date("2026-10-28"),
  },
  {
    slug: "unifying-seo-and-paid-media-budget",
    title: "How to Unify SEO and Paid Media Under One Growth Budget",
    excerpt: "Stop running organic and paid teams in silos. Use paid search data to validate SEO keywords before investing in content.",
    content: "# How to Unify SEO and Paid Media Under One Growth Budget\n\nStop running organic and paid teams in silos. Use paid search data to validate SEO keywords before investing in content.\n\n## 1. Paid Data Fuels Smarter Organic Content\n\nKeyword volume tools rarely tell you which queries actually convert into paying customers. Running a focused 2-week search campaign reveals true click-through rates, CPCs, and lead quality—giving your SEO team a validated roadmap.",
    category: "Growth Strategy",
    published: true,
    publishedAt: new Date("2026-10-19"),
  },
];

for (const bp of blogPosts) {
  await prisma.blogPost.upsert({
    where: { slug: bp.slug },
    update: {},
    create: {
      title: bp.title,
      slug: bp.slug,
      excerpt: bp.excerpt,
      content: bp.content,
      published: bp.published,
      publishedAt: bp.publishedAt,
    },
  });
}
console.log(`  ✓ ${blogPosts.length} blog posts seeded`);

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
