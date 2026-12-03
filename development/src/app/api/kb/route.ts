"use server";

/**
 * WebServicers — GET /api/kb
 * Returns KnowledgeBase entries for the public knowledge base.
 */
import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";

export async function GET(): Promise<NextResponse> {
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
  return NextResponse.json({ articles });
}
