"use server";

/**
 * WebServicers — POST /api/admin/mass-mail
 * Mass mail — broadcast email to customers.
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

  const { subject, body, templateId, segment } = await req.json();

  if (!subject || !body) {
    return NextResponse.json({ error: "subject and body are required" }, { status: 400 });
  }

  return NextResponse.json({ success: true, queued: 0, segment });
}
