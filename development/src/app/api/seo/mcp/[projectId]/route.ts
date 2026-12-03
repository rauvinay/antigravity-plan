"use server";

/**
 * WebServicers — GET/POST /api/seo/mcp/[projectId]
 * Authenticated SEO MCP Server endpoint.
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.4 and bug fix S5.
 *
 * Validates Authorization: Bearer <token> against SHA-256 hashed SeoMcpToken
 * bound to projectId. Rejects missing/invalid tokens with 401.
 */
import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ projectId: string }> }
): Promise<NextResponse> {
  const { projectId } = await params;
  return handleMcp(req, projectId);
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ projectId: string }> }
): Promise<NextResponse> {
  const { projectId } = await params;
  return handleMcp(req, projectId);
}

async function handleMcp(req: Request, projectId: string): Promise<NextResponse> {
  const auth = req.headers.get("authorization") ?? "";

  if (!auth.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Missing Bearer token" }, { status: 401 });
  }

  const token = auth.slice("Bearer ".length).trim();
  if (!token) {
    return NextResponse.json({ error: "Missing Bearer token" }, { status: 401 });
  }

  const crypto = await import("crypto");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  const mcpToken = await prisma.seoMcpToken.findUnique({
    where: { tokenHash },
    include: { project: true },
  });

  if (!mcpToken) {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }

  if (mcpToken.projectId !== projectId) {
    return NextResponse.json({ error: "Token not bound to this project" }, { status: 401 });
  }

  if (mcpToken.expiresAt && mcpToken.expiresAt < new Date()) {
    return NextResponse.json({ error: "Token expired" }, { status: 401 });
  }

  if (!mcpToken.project.isActive) {
    return NextResponse.json({ error: "Project is not active" }, { status: 401 });
  }

  return NextResponse.json({
    projectId,
    projectName: mcpToken.project.name,
    domain: mcpToken.project.domain,
    mcpUrl: `/api/seo/mcp/${projectId}`,
    capabilities: [
      "seo_audit",
      "keyword_research",
      "rank_tracking",
      "backlink_analysis",
      "local_seo",
      "ai_visibility",
    ],
    authenticated: true,
  });
}
