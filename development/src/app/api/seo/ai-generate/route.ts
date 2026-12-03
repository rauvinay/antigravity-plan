"use server";

/**
 * WebServicers — POST /api/seo/ai-generate
 * AI content generation via Central Hub AI providers (querySeoWaterfall).
 * Per 03-USER-DASHBOARD-SPEC.md Section 3 (SEO Suite Pages Table).
 */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { querySeoWaterfall } from "@/server/seo/providers";

interface AiGenerateBody {
  prompt: string;
  type?: string;
  projectId?: string;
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

  const body: AiGenerateBody = await req.json();
  const { prompt, type = "content", projectId } = body;

  if (!prompt) {
    return NextResponse.json({ error: "prompt is required" }, { status: 400 });
  }

  try {
    const { data, provider, cached } = await querySeoWaterfall("ai-generate", {
      prompt,
      type,
      projectId,
      userId: user.id,
    }, 900, { userId: user.id, projectId, costCredits: 2 });
    return NextResponse.json({ prompt, type, data, provider, cached });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "AI generation failed" },
      { status: 502 }
    );
  }
}
