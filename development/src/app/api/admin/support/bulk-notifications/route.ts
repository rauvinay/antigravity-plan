"use server";

/**
 * WebServicers — POST /api/admin/support/bulk-notifications
 * Bulk notifications to support customers.
 * Per 04-ADMIN-PANEL-SPEC.md Section 5.
 */

import { NextResponse } from "next/server";
import { requireAuth, requirePermission } from "@/server/auth/rbac-server";

export async function POST(req: Request): Promise<NextResponse> {
  try {
    await requirePermission("support_helpdesk", "manage");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { title, message, ticketIds, segment } = await req.json();

  if (!title || !message) {
    return NextResponse.json({ error: "title and message are required" }, { status: 400 });
  }

  return NextResponse.json({ success: true, sent: 0, segment });
}
