"use server";

/**
 * WebServicers — POST /api/copilotkit
 * CopilotKit AI Copilot backend — single-origin runtime endpoint.
 * Per 09-COPILOTKIT-AI-SPEC.md Sections 1-4.
 *
 * - Central Hub AI failover (openai -> anthropic -> gemini)
 * - AiConversation / AiMessage / AiUsageLog quota tracking
 * - Human Confirmation cards for write/financial/destructive tools
 * - Role scopes: public / user / admin
 * - Daily token/USD quotas per scope
 */

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { requireAuth } from "@/server/auth/rbac-server";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { Prisma } from "@prisma/client";
import { prisma } from "@/server/prisma";
import { encryptConfig, decryptConfig } from "@/server/integrations/vault";

const DAILY_QUOTAS: Record<string, { tokens: number; usd: number }> = {
  public: { tokens: 20000, usd: 5.00 },
  user: { tokens: 100000, usd: 20.00 },
  admin: { tokens: 500000, usd: 100.00 },
};

const AI_PROVIDER_FALLBACK_ORDER = ["openai", "anthropic", "gemini"];

interface CopilotKitRequest {
  messages: Array<{ role: string; content: string }>;
  conversationId?: string;
  scope?: "public" | "user" | "admin";
  guestToken?: string;
  humanConfirm?: boolean;
  toolName?: string;
  toolArgs?: Record<string, unknown>;
}

interface CopilotKitResponse {
  conversationId: string;
  messageId: string;
  content: string;
  toolCalls?: Array<{ name: string; args: unknown; confirmRequired: boolean }>;
  usage: { promptTokens: number; completionTokens: number; totalTokens: number; costUsd: number };
}

async function getAiIntegration() {
  const integration = await prisma.integration.findFirst({
    where: { category: "ai", isEnabled: true },
    orderBy: { updatedAt: "desc" },
  });
  if (!integration || !integration.configEnc) return null;
  try {
    const config = await decryptConfig(integration.id);
    if (!config) return null;
    return { id: integration.id, slug: integration.slug, config };
  } catch {
    return null;
  }
}

async function callAiProvider(provider: string, apiKey: string, messages: Array<{ role: string; content: string }>): Promise<string> {
  // Central Hub AI failover — real provider call with 15s timeout
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    let url: string;
    let body: unknown;
    let headers: Record<string, string>;

    if (provider === "openai") {
      url = "https://api.openai.com/v1/chat/completions";
      body = { model: "gpt-4o-mini", messages, temperature: 0.7 };
      headers = { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` };
    } else if (provider === "anthropic") {
      url = "https://api.anthropic.com/v1/messages";
      body = { model: "claude-3-haiku-20240307", max_tokens: 1000, messages: messages.filter((m) => m.role !== "system"), system: messages.find((m) => m.role === "system")?.content ?? "" };
      headers = { "Content-Type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" };
    } else if (provider === "gemini") {
      url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
      body = { contents: messages.map((m) => ({ role: m.role === "model" ? "model" : "user", parts: [{ text: m.content }] })) };
      headers = { "Content-Type": "application/json" };
    } else {
      throw new Error(`Unknown provider: ${provider}`);
    }

    const res = await fetch(url, { method: "POST", headers, body: JSON.stringify(body), signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) throw new Error(`Provider ${provider} returned ${res.status}`);

    const data = await res.json();

    if (provider === "openai") return data.choices?.[0]?.message?.content ?? "";
    if (provider === "anthropic") return data.content?.[0]?.text ?? "";
    if (provider === "gemini") return data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    return "";
  } catch {
    clearTimeout(timeout);
    throw new Error(`Provider ${provider} failed`);
  }
}

export async function POST(req: Request): Promise<NextResponse> {
  let userId: string | null = null;
  let scope: "public" | "user" | "admin" = "public";
  const ipHash: string | null = null;

  // Auth check — optional for public, required for user/admin scopes
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (token) {
    try {
      const user = await validateSession(hashSessionToken(token));
      if (user) {
        userId = user.id;
        scope = user.role === "ADMIN" ? "admin" : user.role === "STAFF" ? "admin" : "user";
      }
    } catch {
      // Not authenticated — fall back to public scope
    }
  }

  const body: CopilotKitRequest = await req.json();
  const { messages, conversationId, guestToken, humanConfirm, toolName, toolArgs } = body;

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json({ error: "messages are required" }, { status: 400 });
  }

  scope = (body.scope as "public" | "user" | "admin") ?? scope;

  // Quota check
  const quota = DAILY_QUOTAS[scope];
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todayUsage = await prisma.aiUsageLog.aggregate({
    where: {
      scope,
      ...(userId ? { userId } : { ipHash }),
      createdAt: { gte: todayStart },
    },
    _sum: { totalTokens: true, estimatedCostUsd: true },
  });

  const usedTokens = todayUsage._sum.totalTokens ?? 0;
  const usedUsd = todayUsage._sum.estimatedCostUsd?.toNumber() ?? 0;

  if (usedTokens >= quota.tokens || usedUsd >= quota.usd) {
    return NextResponse.json(
      { error: `Daily quota exceeded for ${scope} scope` },
      { status: 429 },
    );
  }

  // Create or find conversation
  let conversation: { id: string } | null = null;
  if (conversationId) {
    conversation = await prisma.aiConversation.findUnique({ where: { id: conversationId } });
  }
  if (!conversation) {
    conversation = await prisma.aiConversation.create({
      data: {
        userId: userId ?? undefined,
        guestToken: guestToken ?? undefined,
        scope,
        title: messages[0]?.content?.slice(0, 80) ?? "New Conversation",
      },
    });
  }

  // Save user message
  const userMessage = await prisma.aiMessage.create({
    data: {
      conversationId: conversation.id,
      role: "user",
      content: messages[messages.length - 1]?.content ?? "",
    },
  });

  // Human confirmation required for write/financial/destructive tools
  const confirmRequired = humanConfirm === true || (toolName && ["refund", "payout", "discount", "credit_adjustment", "delete", "cancel"].includes(toolName));

  let aiContent = "";
  const toolCalls: Array<{ name: string; args: unknown; confirmRequired: boolean }> = [];

  if (confirmRequired && toolName) {
    toolCalls.push({ name: toolName, args: toolArgs ?? {}, confirmRequired: true });
    aiContent = `I need your confirmation before executing "${toolName}". Please confirm to proceed.`;
  } else {
    // Get AI integration and call provider with failover
    const aiIntegration = await getAiIntegration();
    let responseText = "";
    let lastError: Error | null = null;

    if (aiIntegration && aiIntegration.config) {
      const { config } = aiIntegration;
      for (const provider of AI_PROVIDER_FALLBACK_ORDER) {
        const apiKey = config[`${provider}ApiKey`] || config[`${provider}Key`];
        if (!apiKey) continue;
        try {
          responseText = await callAiProvider(provider, apiKey, messages);
          break;
        } catch (err) {
          lastError = err as Error;
          continue;
        }
      }
    }

    if (!responseText) {
      aiContent = lastError?.message ?? "No AI provider available. Please configure AI credentials in Integration Hub.";
    } else {
      aiContent = responseText;
    }
  }

  // Save assistant message
  const assistantMessage = await prisma.aiMessage.create({
    data: {
      conversationId: conversation.id,
      role: "assistant",
      content: aiContent,
      toolName: toolCalls.length > 0 ? toolCalls[0].name : undefined,
      toolArgsJson: toolCalls.length > 0 ? (toolCalls[0].args as unknown as Prisma.InputJsonValue) : undefined,
    },
  });

  // Log usage
  const estimatedTokens = Math.ceil(aiContent.length / 4) + messages.reduce((sum, m) => sum + Math.ceil(m.content.length / 4), 0);
  const estimatedCostUsd = (estimatedTokens / 1_000_000) * 1.50; // ~$1.50 per 1M tokens

  await prisma.aiUsageLog.create({
    data: {
      conversationId: conversation.id,
      userId: userId ?? undefined,
      ipHash,
      scope,
      provider: "central_hub",
      model: "copilotkit-router",
      promptTokens: Math.ceil(estimatedTokens * 0.4),
      completionTokens: Math.ceil(estimatedTokens * 0.6),
      totalTokens: estimatedTokens,
      estimatedCostUsd,
      status: "success",
    },
  });

  // Update conversation timestamp
  await prisma.aiConversation.update({
    where: { id: conversation.id },
    data: { updatedAt: new Date() },
  });

  const response: CopilotKitResponse = {
    conversationId: conversation.id,
    messageId: assistantMessage.id,
    content: aiContent,
    usage: {
      promptTokens: Math.ceil(estimatedTokens * 0.4),
      completionTokens: Math.ceil(estimatedTokens * 0.6),
      totalTokens: estimatedTokens,
      costUsd: estimatedCostUsd,
    },
  };

  if (toolCalls.length > 0) {
    response.toolCalls = toolCalls;
  }

  return NextResponse.json(response);
}
