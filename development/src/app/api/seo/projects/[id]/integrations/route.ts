"use server";

/**
 * WebServicers — GET/POST/DELETE /api/seo/projects/[id]/integrations
 * SEO project integrations (GSC, GA4, etc.) per project.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3 (SEO Suite Pages Table).
 */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await validateSession(hashSessionToken(token));
  if (!user) {
    return NextResponse.json({ error: "Session invalid or expired" }, { status: 401 });
  }

  const { id } = await params;

  const project = await prisma.seoProject.findUnique({
    where: { id },
    include: { seoProjectIntegrations: true },
  });

  if (!project || project.userId !== user.id) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  return NextResponse.json({ integrations: project.seoProjectIntegrations });
}

interface IntegrationBody {
  slug: string;
  configEnc?: string;
  isEnabled?: boolean;
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await validateSession(hashSessionToken(token));
  if (!user) {
    return NextResponse.json({ error: "Session invalid or expired" }, { status: 401 });
  }

  const { id } = await params;

  const project = await prisma.seoProject.findUnique({
    where: { id },
  });

  if (!project || project.userId !== user.id) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const body: IntegrationBody = await req.json();
  const { slug, configEnc, isEnabled = true } = body;

  if (!slug) {
    return NextResponse.json({ error: "slug is required" }, { status: 400 });
  }

  const integration = await prisma.seoProjectIntegration.upsert({
    where: { projectId_slug: { projectId: id, slug } },
    update: {
      configEnc: configEnc ?? undefined,
      isEnabled,
    },
    create: {
      projectId: id,
      slug,
      configEnc,
      isEnabled,
    },
  });

  return NextResponse.json({ integration });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await validateSession(hashSessionToken(token));
  if (!user) {
    return NextResponse.json({ error: "Session invalid or expired" }, { status: 401 });
  }

  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");

  if (!slug) {
    return NextResponse.json({ error: "slug parameter is required" }, { status: 400 });
  }

  const project = await prisma.seoProject.findUnique({
    where: { id },
  });

  if (!project || project.userId !== user.id) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  await prisma.seoProjectIntegration.delete({
    where: { projectId_slug: { projectId: id, slug } },
  });

  return NextResponse.json({ success: true });
}
