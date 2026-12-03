"use server";

/**
 * WebServicers — GET /api/admin/store
 * Store management — products, pages, navigation.
 * Per 04-ADMIN-PANEL-SPEC.md Section 5.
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

  const pages = await prisma.page.findMany({
    orderBy: { sortOrder: "asc" },
    take: 200,
  });

  return NextResponse.json({ pages });
}
