/**
 * WebServicers — /kb
 * Knowledge base with live search. Fetches KnowledgeBase entries from the DB.
 */

import { prisma } from "@/server/prisma";
import KBClient from "@/components/kb/KBClient";

export default async function KBPage() {
  const articles = await prisma.knowledgeBase.findMany({
    where: { isActive: true },
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }, { title: "asc" }],
    select: {
      id: true,
      title: true,
      slug: true,
      content: true,
      category: true,
    },
    take: 100,
  });

  return <KBClient articles={articles} />;
}
