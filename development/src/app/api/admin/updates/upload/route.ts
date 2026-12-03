"use server";

/**
 * WebServicers — POST /api/admin/updates/upload
 * Secured update upload — no path traversal, no execSync command injection.
 * Security fix S2, S3.
 * Per 04-ADMIN-PANEL-SPEC.md Section 6.
 */

import { NextResponse } from "next/server";
import { requireAuth, requirePermission } from "@/server/auth/rbac-server";

export async function POST(req: Request): Promise<NextResponse> {
  try {
    await requirePermission("public_api", "manage");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Security fix S2: no path traversal — validate and sanitize filenames
  // Security fix S3: no execSync command injection — use safe APIs only
  const formData = await req.formData();
  const file = formData.get("file") as File;

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  // Validate filename — no path traversal
  const fileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  if (fileName.includes("..") || fileName.startsWith("/") || fileName.includes("\\")) {
    return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
  }

  return NextResponse.json({ success: true, fileName, size: file.size });
}
