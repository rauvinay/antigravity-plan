"use server";

/**
 * WebServicers — POST /api/seo/prompt-research
 * AI-powered keyword research via Central Hub AI providers.
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.4.
 */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { querySeoWaterfall } from "@/server/seo/providers";

interface PromptResearchBody {
  prompt: string;
  context?: string;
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

  const body: PromptResearchBody = await req.json();
  const { prompt, context } = body;

  if (!prompt) {
    return NextResponse.json({ error: "prompt is required" }, { status: 400 });
  }

  try {
    const { data, provider, cached } = await querySeoWaterfall("prompt-research", {
      prompt,
      context,
      userId: user.id,
    }, 900, { userId: user.id });
    return NextResponse.json({ prompt, data, provider, cached });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Prompt research failed" },
      { status: 502 }
    );
  }
}
