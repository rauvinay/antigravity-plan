"use server";

/**
 * WebServicers — GET/POST/DELETE /api/seo/saved-keywords
 * User's saved SEO keywords per project.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3 (SEO Suite Pages Table).
 */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";

interface SavedKeywordBody {
  projectId: string;
  keyword: string;
  country?: string;
  language?: string;
}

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

  const keywords = await prisma.savedKeyword.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ keywords });
}

export async function POST(req: Request): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await validateSession(hashSessionToken(token));
  if (!user) {
    return NextResponse.json({ error: "Session invalid or expired" }, { status: 401 });
  }

  const body: SavedKeywordBody = await req.json();
  const { projectId, keyword, country, language } = body;

  if (!projectId || !keyword) {
    return NextResponse.json({ error: "projectId and keyword are required" }, { status: 400 });
  }

  // Verify project belongs to user
  const project = await prisma.seoProject.findUnique({
    where: { id: projectId },
  });
  if (!project || project.userId !== user.id) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const saved = await prisma.savedKeyword.create({
    data: { projectId, keyword, country: country || null, language: language || null },
  });

  return NextResponse.json({ savedKeyword: saved });
}

export async function DELETE(req: Request): Promise<NextResponse> {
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
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "id parameter is required" }, { status: 400 });
  }

  const keyword = await prisma.savedKeyword.findUnique({
    where: { id },
    include: { project: { select: { userId: true } } },
  });

  if (!keyword || keyword.project.userId !== user.id) {
    return NextResponse.json({ error: "Keyword not found" }, { status: 404 });
  }

  await prisma.savedKeyword.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
