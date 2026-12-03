"use server";

/**
 * WebServicers — GET/POST /api/seo/prompt-tracking
 * Track AI prompt visibility rankings over time.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3 (SEO Suite Pages Table).
 */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { querySeoWaterfall } from "@/server/seo/providers";
import { prisma } from "@/server/prisma";

interface PromptTrackingBody {
  projectId: string;
  prompt: string;
  aiModel?: string;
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

  const project = await prisma.seoProject.findUnique({
    where: { id: projectId },
  });
  if (!project || project.userId !== user.id) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  return NextResponse.json({ projectId, tracking: [] });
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

  const body: PromptTrackingBody = await req.json();
  const { projectId, prompt, aiModel } = body;

  if (!projectId || !prompt) {
    return NextResponse.json({ error: "projectId and prompt are required" }, { status: 400 });
  }

  const project = await prisma.seoProject.findUnique({
    where: { id: projectId },
  });
  if (!project || project.userId !== user.id) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  try {
    const { data, provider, cached } = await querySeoWaterfall("prompt-tracking", {
      prompt,
      aiModel,
      projectId,
    }, 900, { userId: user.id, projectId, costCredits: 1 });
    return NextResponse.json({ prompt, data, provider, cached });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Prompt tracking failed" },
      { status: 502 }
    );
  }
}
