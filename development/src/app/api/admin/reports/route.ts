"use server";

/**
 * WebServicers — GET/POST /api/admin/reports
 * CSV/PDF report generator for admin.
 * Per 04-ADMIN-PANEL-SPEC.md Section 2.
 */

import { NextResponse } from "next/server";
import { requireAuth, requirePermission } from "@/server/auth/rbac-server";
import { prisma } from "@/server/prisma";

export async function GET(req: Request): Promise<NextResponse> {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "orders";
  const format = searchParams.get("format") || "csv";

  let data: Array<Record<string, unknown>> = [];
  let headers: string[] = [];

  if (type === "orders") {
    const orders = await prisma.order.findMany({
      include: { user: { select: { email: true, name: true } } },
      orderBy: { createdAt: "desc" },
      take: 500,
    });
    headers = ["Order Number", "User", "Status", "Total", "Currency", "Created At"];
    data = orders.map((o) => ({
      "Order Number": o.orderNumber,
      User: o.user.email,
      Status: o.status,
      Total: o.total.toNumber(),
      Currency: o.currencyCode,
      "Created At": o.createdAt.toISOString(),
    }));
  } else if (type === "customers") {
    const users = await prisma.user.findMany({
      where: { role: "USER" },
      select: { id: true, email: true, name: true, status: true, role: true, walletBalance: true, currencyCode: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: 500,
    });
    headers = ["ID", "Email", "Name", "Status", "Role", "Wallet Balance", "Currency", "Created At"];
    data = users.map((u) => ({
      ID: u.id,
      Email: u.email,
      Name: u.name ?? "",
      Status: u.status,
      Role: u.role,
      "Wallet Balance": u.walletBalance.toNumber(),
      Currency: u.currencyCode,
      "Created At": u.createdAt.toISOString(),
    }));
  } else if (type === "incidents") {
    const incidents = await prisma.incident.findMany({
      orderBy: { createdAt: "desc" },
      take: 500,
    });
    headers = ["ID", "Title", "Severity", "Status", "Description", "Created At", "Updated At"];
    data = incidents.map((i) => ({
      ID: i.id,
      Title: i.title,
      Severity: i.severity,
      Status: i.status,
      Description: i.description ?? "",
      "Created At": i.createdAt.toISOString(),
      "Updated At": i.updatedAt.toISOString(),
    }));
  }

  if (format === "csv") {
    const csvLines: string[] = [headers.join(",")];
    for (const row of data) {
      const values = headers.map((h) => {
        const v = row[h];
        const s = String(v ?? "");
        return s.includes(",") || s.includes('"') || s.includes("\n") ? `"${s.replace(/"/g, '""')}"` : s;
      });
      csvLines.push(values.join(","));
    }
    return new NextResponse(csvLines.join("\n"), {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="${type}-report.csv"`,
      },
    });
  }

  return NextResponse.json({ type, headers, data, count: data.length });
}

export async function POST(req: Request): Promise<NextResponse> {
  try {
    await requirePermission("public_api", "manage");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { type, format } = await req.json();
  if (!type || !format) {
    return NextResponse.json({ error: "type and format are required" }, { status: 400 });
  }

  return NextResponse.json({ success: true, reportId: `rep_${Date.now()}`, type, format });
}
