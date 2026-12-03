/**
 * WebServicers — /blog/[slug]
 * Blog post detail page. Fetches a single BlogPost by slug.
 */

import { notFound } from "next/navigation";
import { prisma } from "@/server/prisma";

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const post = await prisma.blogPost.findUnique({
    where: { slug, published: true },
  });

  if (!post) {
    notFound();
  }

  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-2xl">
          <article className="prose prose-invert max-w-none">
            <h1 className="text-3xl font-bold mb-6">{post.title}</h1>
            <div className="flex items-center gap-4 text-xs font-mono-label text-[var(--ws-text-secondary)] mb-8">
              <span>{post.publishedAt?.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</span>
            </div>
            <div className="text-[var(--ws-foreground)] leading-relaxed">
              {post.content.split("\n\n").map((para, i) => (
                <p key={i} className="mb-6">
                  {para}
                </p>
              ))}
            </div>
          </article>

          <div className="mt-12 p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <h3 className="font-bold text-base mb-4">Related Articles</h3>
            <p className="text-[var(--ws-text-secondary)] text-sm">No related articles found.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
