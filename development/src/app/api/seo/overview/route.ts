"use server";

/**
 * WebServicers — GET /api/seo/overview
 * SEO dashboard overview KPIs for the authenticated user.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3 (SEO Suite Pages Table).
 */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";

export async function GET(): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await validateSession(hashSessionToken(token));
  if (!user) {
    return NextResponse.json({ error: "Session invalid or expired" }, { status: 401 });
  }

  const projects = await prisma.seoProject.findMany({
    where: { userId: user.id },
    include: {
      auditPages: { select: { id: true, statusCode: true, crawledAt: true } },
      savedKeywords: { select: { id: true, keyword: true } },
    },
  });

  const totalPages = projects.reduce((sum, p) => sum + p.auditPages.length, 0);
  const totalKeywords = projects.reduce((sum, p) => sum + p.savedKeywords.length, 0);

  return NextResponse.json({
    projects: projects.length,
    totalPages: totalPages,
    totalKeywords: totalKeywords,
    activeProjects: projects.filter((p) => p.isActive).length,
  });
}
