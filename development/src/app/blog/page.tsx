/**
 * WebServicers — /blog
 * Blog listing page. Fetches published BlogPost entries from the DB.
 */

import { prisma } from "@/server/prisma";

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
    take: 20,
  });

  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-16">
            <h1 className="text-3xl font-bold mb-2">Blog</h1>
            <p className="text-[var(--ws-text-secondary)]">Insights on web services, SEO, and growth.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {posts.length > 0 ? (
              posts.map((post) => (
                <article
                  key={post.id}
                  className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] hover:border-[var(--ws-brand-lilac-deep)]/50 transition-colors"
                >
                  <a href={`/blog/${post.slug}`} className="block">
                    <h3 className="font-bold text-lg mb-2 group-hover:text-[var(--ws-brand-mint)] transition-colors">
                      {post.title}
                    </h3>
                    <p className="text-sm text-[var(--ws-text-secondary)] line-clamp-3 mb-4">
                      {post.excerpt}
                    </p>
                    <div className="flex items-center gap-4 text-xs font-mono-label text-[var(--ws-text-secondary)]">
                      <span>{post.publishedAt?.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                    </div>
                  </a>
                </article>
              ))
            ) : (
              <p className="text-[var(--ws-text-secondary)]">No blog posts yet.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
