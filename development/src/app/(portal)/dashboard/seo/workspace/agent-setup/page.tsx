/**
 * WebServicers — /dashboard/seo/workspace/agent-setup
 * SEO agent setup — MCP server configuration and 12 agent skills.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3 and 06 Bug Report 2.2 (MCP URL fix).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";
import { cn } from "@/lib/utils";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface AgentSetupPageProps {
  searchParams: { projectId?: string; tab?: string };
  params: Promise<{ projectId?: string }>;
}

export default async function AgentSetupPage({
  searchParams,
  params,
}: AgentSetupPageProps) {
  const { projectId } = await params;
  const { tab } = searchParams;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/seo/workspace/agent-setup");
  }

  if (!projectId) {
    redirect("/dashboard/seo/workspace/settings");
  }

  const project = await prisma.seoProject.findUnique({
    where: { id: projectId },
    include: { mcpTokens: true },
  });

  if (!project || project.userId !== user.id) {
    redirect("/dashboard/seo/workspace/settings");
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://yourdomain.com";
  const mcpToken = project.mcpTokens?.[0];
  const mcpUrl = `${appUrl}/api/seo/mcp/${projectId}`;

  // 12 documented SEO slash skills
  const skills = [
    {
      name: "/audit",
      description: "Run a full technical SEO site audit and return prioritized issues.",
      example: "/audit https://example.com",
    },
    {
      name: "/keywords",
      description: "Research keyword opportunities with volume, KD, and CPC data.",
      example: "/keywords coffee shop seattle",
    },
    {
      name: "/ranks",
      description: "Check current SERP rankings for tracked keywords.",
      example: "/ranks project-1",
    },
    {
      name: "/backlinks",
      description: "Analyze backlink profile and referring domains.",
      example: "/backlinks example.com",
    },
    {
      name: "/local",
      description: "Check local pack rankings and citation consistency.",
      example: "/local \"Acme Plumbing\" Seattle",
    },
    {
      name: "/gsc",
      description: "Pull Google Search Console performance data.",
      example: "/gsc project-1",
    },
    {
      name: "/prompt-research",
      description: "Research AI visibility for prompts across LLM providers.",
      example: "/prompt-research \"best seo agency\"",
    },
    {
      name: "/prompt-tracking",
      description: "Track how your brand appears in AI answers over time.",
      example: "/prompt-tracking \"WebServicers\"",
    },
    {
      name: "/report",
      description: "Generate a comprehensive SEO report for a project.",
      example: "/report project-1 monthly",
    },
    {
      name: "/context",
      description: "Get or set project SEO context (targets, competitors, notes).",
      example: "/context project-1",
    },
    {
      name: "/ai-generate",
      description: "Generate SEO content (briefs, meta, articles) via AI providers.",
      example: "/ai-generate \"title tag\" for coffee shop",
    },
    {
      name: "/health",
      description: "Check overall SEO health score and critical issues.",
      example: "/health project-1",
    },
  ];

  const isSkillsTab = tab === "skills";

  const setupPrompt = `You are an SEO assistant for the project "${project.name}" (${project.domain}).
Available tools: seo_audit, keyword_research, rank_tracking, backlink_analysis, local_seo, gsc_insights, ai_generate.
MCP Endpoint: ${mcpUrl}
Authentication: Bearer token required (see token above).
Use these tools to analyze, monitor, and improve the site's search performance.`;

  const updatePrompt = `You are an SEO assistant for project "${project.name}".
Update context with latest findings from: ${mcpUrl}.
Report changes in rankings, new backlinks, technical issues, and AI visibility shifts.
Always cite the data source and provide actionable recommendations.`;

  return (
    <DashboardShell pageTitle="Agent Setup" user={{ id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance, currencyCode: user.currencyCode }}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">SEO Agent Setup</h1>
          <p className="text-[var(--ws-text-secondary)]">
            Configure the Model Context Protocol (MCP) server for your SEO project.
          </p>
        </div>

        {/* MCP Configuration Card */}
        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
          <h2 className="text-xl font-bold mb-4">MCP Server</h2>
          <div className="mb-4">
            <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">MCP URL</label>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={mcpUrl}
                className="flex-1 px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-xs font-mono-label"
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(mcpUrl);
                }}
                className="px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors"
              >
                Copy
              </button>
            </div>
          </div>

          {mcpToken ? (
            <div className="mb-4">
              <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Bearer Token</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={mcpToken.tokenHash?.slice(0, 20) ?? ""}
                  className="flex-1 px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-xs font-mono-label text-[var(--ws-text-muted)]"
                />
                <button
                  className="px-4 py-2 bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] font-mono-label text-xs rounded-[var(--radius-control)] hover:opacity-90 transition-colors"
                  disabled
                >
                  Configured
                </button>
              </div>
              <p className="text-[10px] text-[var(--ws-text-secondary)] mt-1">
                Token is bound to project {projectId}. Use it in the Authorization header: &quot;Bearer &lt;token&gt;&quot;.
              </p>
            </div>
          ) : (
            <div className="mb-4">
              <button
                onClick={() => {
                  // Trigger token creation via POST to agent-setup
                  fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/seo/agent-setup`, {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                      Cookie: `ws_session=${token}`,
                    },
                    body: JSON.stringify({ projectId, tokenName: "MCP Token" }),
                  }).then(async (res) => {
                    if (res.ok) {
                      window.location.reload();
                    }
                  });
                }}
                className="w-full px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors"
              >
                Generate MCP Token
              </button>
            </div>
          )}
        </div>

        {/* Copy Setup Prompt */}
        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
          <h2 className="text-xl font-bold mb-4">Setup Prompt</h2>
          <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] mb-3">
            Copy this prompt to configure your AI agent with the correct MCP endpoint and authentication.
          </p>
          <div className="mb-3">
            <textarea
              readOnly
              value={setupPrompt}
              rows={6}
              className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-xs font-mono-label"
            />
          </div>
          <button
            onClick={() => navigator.clipboard.writeText(setupPrompt)}
            className="px-4 py-2 bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] font-mono-label text-xs rounded-[var(--radius-control)] hover:opacity-90 transition-colors"
          >
            Copy Setup Prompt
          </button>
        </div>

        {/* Copy Update Prompt */}
        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
          <h2 className="text-xl font-bold mb-4">Update Prompt</h2>
          <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] mb-3">
            Use this prompt to instruct your agent to check for updates and report changes.
          </p>
          <div className="mb-3">
            <textarea
              readOnly
              value={updatePrompt}
              rows={6}
              className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-xs font-mono-label"
            />
          </div>
          <button
            onClick={() => navigator.clipboard.writeText(updatePrompt)}
            className="px-4 py-2 bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] font-mono-label text-xs rounded-[var(--radius-control)] hover:opacity-90 transition-colors"
          >
            Copy Update Prompt
          </button>
        </div>

        {/* Skills Tab */}
        <div className="flex gap-4">
          <button
            onClick={() => {
              const url = new URL(window.location.href);
              url.searchParams.delete("tab");
              window.history.pushState({}, "", url.toString());
            }}
            className={cn(
              "px-4 py-2 rounded-[var(--radius-control)] font-mono-label text-xs transition-colors",
              !isSkillsTab
                ? "bg-[var(--ws-brand-lilac-deep)] text-white hover:bg-[#4d55c2]"
                : "border border-[var(--ws-border-container)] text-[var(--ws-text-secondary)] hover:bg-[var(--secondary)]"
            )}
          >
            Configuration
          </button>
          <button
            onClick={() => {
              const url = new URL(window.location.href);
              url.searchParams.set("tab", "skills");
              window.history.pushState({}, "", url.toString());
            }}
            className={cn(
              "px-4 py-2 rounded-[var(--radius-control)] font-mono-label text-xs transition-colors",
              isSkillsTab
                ? "bg-[var(--ws-brand-lilac-deep)] text-white hover:bg-[#4d55c2]"
                : "border border-[var(--ws-border-container)] text-[var(--ws-text-secondary)] hover:bg-[var(--secondary)]"
            )}
          >
            Skills
          </button>
        </div>

        {isSkillsTab && (
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <h2 className="text-xl font-bold mb-4">SEO Slash Skills (12)</h2>
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] mb-4">
              Use these slash commands with your connected MCP client.
            </p>
            <div className="grid md:grid-cols-2 gap-3">
              {skills.map((skill) => (
                <div key={skill.name} className="p-4 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)]">
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-mono-label text-xs font-bold text-[var(--ws-brand-lilac-deep)]">{skill.name}</span>
                    <button
                      onClick={() => navigator.clipboard.writeText(skill.example)}
                      className="text-[10px] text-[var(--ws-text-muted)] hover:text-[var(--ws-brand-mint)]"
                    >
                      Copy
                    </button>
                  </div>
                  <p className="text-xs text-[var(--ws-text-secondary)] mb-2">{skill.description}</p>
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] font-mono-label text-[var(--ws-text-muted)]">Example:</span>
                    <span className="text-xs font-mono-label text-[var(--ws-foreground)] bg-[var(--ws-card)] px-2 py-1 rounded border border-[var(--ws-border-container)]/30">{skill.example}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
