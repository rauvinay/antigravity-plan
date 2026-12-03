"use server";

/**
 * WebServicers — GET/POST /api/seo/agent-setup
 * SEO agent setup — returns MCP server URL and project configuration.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3 (SEO Suite Pages Table).
 */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";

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

  const project = await prisma.seoProject.findUnique({
    where: { id: projectId },
    include: { mcpTokens: true },
  });

  if (!project || project.userId !== user.id) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://yourdomain.com";
  const mcpToken = project.mcpTokens?.[0];
  const mcpUrl = mcpToken
    ? `${appUrl}/api/seo/mcp/${projectId}`
    : `${appUrl}/api/seo/mcp/${projectId}`;

  return NextResponse.json({
    projectId,
    projectName: project.name,
    domain: project.domain,
    mcpUrl,
    mcpConfigured: !!mcpToken,
    seoSuiteEnabled: true,
  });
}

interface AgentSetupBody {
  projectId: string;
  tokenName?: string;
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

  const body: AgentSetupBody = await req.json();
  const { projectId, tokenName = "MCP Token" } = body;

  if (!projectId) {
    return NextResponse.json({ error: "projectId is required" }, { status: 400 });
  }

  const project = await prisma.seoProject.findUnique({
    where: { id: projectId },
  });

  if (!project || project.userId !== user.id) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  // Generate a random MCP token and store its SHA-256 hash
  const crypto = await import("crypto");
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

  const mcpToken = await prisma.seoMcpToken.create({
    data: {
      projectId,
      tokenHash,
      name: tokenName,
    },
  });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://yourdomain.com";
  const mcpUrl = `${appUrl}/api/seo/mcp/${projectId}`;

  return NextResponse.json({
    projectId,
    mcpUrl,
    mcpToken: rawToken, // Return raw token only once at creation
    tokenId: mcpToken.id,
  });
}
