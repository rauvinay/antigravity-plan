"use server";

/**
 * WebServicers — GET/PUT /api/seo/context
 * Project SEO context (target keywords, competitors, notes).
 * Per 03-USER-DASHBOARD-SPEC.md Section 3 (SEO Suite Pages Table).
 */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { Prisma } from "@prisma/client";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";

interface ContextBody {
  projectId: string;
  contextJson: unknown;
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

  const context = await prisma.seoProjectContext.findUnique({
    where: { projectId },
  });

  return NextResponse.json({ context: context?.contextJson ?? null });
}

export async function PUT(req: Request): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await validateSession(hashSessionToken(token));
  if (!user) {
    return NextResponse.json({ error: "Session invalid or expired" }, { status: 401 });
  }

  const body: ContextBody = await req.json();
  const { projectId, contextJson } = body;

  if (!projectId) {
    return NextResponse.json({ error: "projectId is required" }, { status: 400 });
  }

  const project = await prisma.seoProject.findUnique({
    where: { id: projectId },
  });
  if (!project || project.userId !== user.id) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const context = await prisma.seoProjectContext.upsert({
    where: { projectId },
    update: { contextJson: contextJson as Prisma.InputJsonValue },
    create: { projectId, contextJson: contextJson as Prisma.InputJsonValue },
  });

  return NextResponse.json({ context });
}
