"use server";

/**
 * WebServicers — GET /api/seo/prompt-explorer
 * Explore AI prompt research results.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3 (SEO Suite Pages Table).
 */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";

export async function GET(req: Request): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await validateSession(hashSessionToken(token));
  if (!user) {
    return NextResponse.json({ error: "Session invalid or expired" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get("projectId");

  if (!projectId) {
    return NextResponse.json({ error: "projectId parameter is required" }, { status: 400 });
  }

  const project = await prisma.seoProject.findUnique({
    where: { id: projectId },
  });
  if (!project || project.userId !== user.id) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  // Return recent cache entries for prompt research on this project
  const caches = await prisma.seoResultCache.findMany({
    where: {
      cacheKey: { contains: "prompt-research" },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ results: caches });
}
