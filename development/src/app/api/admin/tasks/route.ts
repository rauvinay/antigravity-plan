"use server";

/**
 * WebServicers — GET/POST /api/admin/tasks
 * Internal tasks management.
 * Per 04-ADMIN-PANEL-SPEC.md Section 4.
 */

import { NextResponse } from "next/server";
import { requireAuth } from "@/server/auth/rbac-server";
import { prisma } from "@/server/prisma";

export async function GET(req: Request): Promise<NextResponse> {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get("projectId");
  const status = searchParams.get("status");
  const assigneeId = searchParams.get("assigneeId");

  const where: Record<string, unknown> = {};
  if (projectId) where.projectId = projectId;
  if (status) where.status = status;
  if (assigneeId) where.assigneeId = assigneeId;

  const tasks = await prisma.internalTask.findMany({
    where,
    include: { project: true, timeLogs: true },
    orderBy: { sortOrder: "asc", createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ tasks });
}

export async function POST(req: Request): Promise<NextResponse> {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId, title, description, status, assigneeId, dueAt } = await req.json();

  if (!projectId || !title) {
    return NextResponse.json({ error: "projectId and title are required" }, { status: 400 });
  }

  const task = await prisma.internalTask.create({
    data: {
      projectId,
      title,
      description: description || null,
      status: status || "todo",
      assigneeId: assigneeId || undefined,
      dueAt: dueAt ? new Date(dueAt) : undefined,
    },
  });

  return NextResponse.json({ task }, { status: 201 });
}
