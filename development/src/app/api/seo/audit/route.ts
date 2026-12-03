"use server";

/**
 * WebServicers — GET/POST /api/seo/audit
 * SEO site audit — trigger or list audits per project.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3 (SEO Suite Pages Table).
 */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";

interface AuditBody {
  projectId: string;
  targetUrl: string;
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

  const audits = await prisma.seoAuditPage.findMany({
    where: { projectId },
    include: { issues: true },
    orderBy: { crawledAt: "desc" },
  });

  return NextResponse.json({ audits });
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

  const body: AuditBody = await req.json();
  const { projectId, targetUrl } = body;

  if (!projectId || !targetUrl) {
    return NextResponse.json({ error: "projectId and targetUrl are required" }, { status: 400 });
  }

  const project = await prisma.seoProject.findUnique({
    where: { id: projectId },
  });
  if (!project || project.userId !== user.id) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  // Queue an seo_audit job
  const job = await prisma.queueJob.create({
    data: {
      type: "seo_audit",
      payload: { projectId, targetUrl, userId: user.id },
      status: "PENDING",
      attempts: 0,
      maxAttempts: 3,
    },
  });

  return NextResponse.json({ jobId: job.id, status: "queued", targetUrl });
}
