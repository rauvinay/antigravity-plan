/**
 * WebServicers — /sitemap
 * XML sitemap and HTML sitemap page.
 */

import { prisma } from "@/server/prisma";

const staticRoutes = [
  "/",
  "/services",
  "/pricing",
  "/cart",
  "/checkout",
  "/login",
  "/register",
  "/forgot-password",
  "/talk-to-an-expert",
  "/contact",
  "/about",
  "/careers",
  "/press",
  "/help",
  "/tools",
  "/install",
  "/blog",
  "/kb",
  "/legal",
  "/privacy",
  "/terms",
  "/cookies",
  "/cookie-settings",
];

export default async function SitemapPage() {
  const [products, blogPosts, kbArticles] = await Promise.all([
    prisma.product.findMany({ where: { isActive: true }, select: { slug: true } }),
    prisma.blogPost.findMany({ where: { published: true }, select: { slug: true } }),
    prisma.knowledgeBase.findMany({ where: { isActive: true }, select: { slug: true } }),
  ]);

  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-16">
            <h1 className="text-3xl font-bold mb-2">Sitemap</h1>
            <p className="text-[var(--ws-text-secondary)]">All pages on WebServicers.</p>
          </div>

          <div className="prose prose-invert max-w-none">
            <h2>Static Pages</h2>
            <ul className="list-disc pl-6 my-4">
              {staticRoutes.map((route) => (
                <li key={route}>{route}</li>
              ))}
            </ul>

            <h2>Services</h2>
            <ul className="list-disc pl-6 my-4">
              {products.map((p) => (
                <li key={p.slug}>{`/services/${p.slug}`}</li>
              ))}
            </ul>

            <h2>Blog Posts</h2>
            <ul className="list-disc pl-6 my-4">
              {blogPosts.map((p) => (
                <li key={p.slug}>{`/blog/${p.slug}`}</li>
              ))}
            </ul>

            <h2>Knowledge Base</h2>
            <ul className="list-disc pl-6 my-4">
              {kbArticles.map((p) => (
                <li key={p.slug}>{`/kb/${p.slug}`}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
