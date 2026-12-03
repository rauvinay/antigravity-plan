"use client";

/**
 * WebServicers — KBClient
 * Client component for KB search interactivity.
 */

import React, { useState } from "react";
import Link from "next/link";

interface KBArticle {
  id: string;
  title: string;
  slug: string;
  content: string;
  category?: string | null;
}

interface KBClientProps {
  articles: KBArticle[];
}

export default function KBClient({ articles }: KBClientProps) {
  const [search, setSearch] = useState("");

  const filtered = articles.filter((a) =>
    a.title.toLowerCase().includes(search.toLowerCase()) ||
    a.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-12 gap-4">
            <div>
              <h1 className="text-3xl font-bold mb-2">Knowledge Base</h1>
              <p className="text-[var(--ws-text-secondary)]">Search help articles and documentation.</p>
            </div>

            <div className="relative w-full lg:w-96">
              <input
                type="text"
                placeholder="Search articles…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-10 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
              />
            </div>
          </div>

          <div className="space-y-4">
            {filtered.length > 0 ? (
              filtered.map((article) => (
                <div
                  key={article.id}
                  className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]"
                >
                  <div className="flex items-center gap-2 mb-2">
                    {article.category && (
                      <span className="text-[10px] font-mono-label text-[var(--ws-brand-mint)] uppercase tracking-wider">
                        {article.category}
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/kb/${article.slug}`}
                    className="font-bold text-lg group-hover:text-[var(--ws-brand-mint)] transition-colors"
                  >
                    {article.title}
                  </Link>
                  <p className="text-sm text-[var(--ws-text-secondary)] mt-2 line-clamp-2">
                    {article.content}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-[var(--ws-text-secondary)] text-center py-8">
                No articles found matching &quot;{search}&quot;.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
