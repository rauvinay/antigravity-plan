"use server";

/**
 * WebServicers — POST /api/admin/smm/providers/test
 * Test SMM provider balance via PerfectPanel action=balance.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.4 (Test Balance).
 */
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { requireAuth } from "@/server/auth/rbac-server";
import { prisma } from "@/server/prisma";
import { getBalance } from "@/server/smm/perfectpanel";

export async function POST(req: Request): Promise<NextResponse> {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { providerId } = body;

  if (!providerId) {
    return NextResponse.json({ error: "Provider ID required" }, { status: 400 });
  }

  const provider = await prisma.smmProvider.findUnique({
    where: { id: providerId },
  });

  if (!provider) {
    return NextResponse.json({ error: "Provider not found" }, { status: 404 });
  }

  try {
    const { balance, currency, error } = await getBalance(providerId);

    if (error) {
      // Update provider as unable to test
      await prisma.smmProvider.update({
        where: { id: providerId },
        data: { balanceUsd: new Prisma.Decimal(0) },
      });
      return NextResponse.json({ error, balance: "0.00", currency: "USD" }, { status: 400 });
    }

    // Update provider balance from live test
    await prisma.smmProvider.update({
      where: { id: providerId },
      data: { balanceUsd: new Prisma.Decimal(balance) },
    });

    return NextResponse.json({ balance: balance.toString(), currency, success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Balance test failed" },
      { status: 500 }
    );
  }
}
