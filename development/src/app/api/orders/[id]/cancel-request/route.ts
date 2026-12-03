"use server";

/**
 * WebServicers — POST /api/orders/[id]/cancel-request
 * Request cancellation of an order (authenticated, ownership-checked).
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#3 Orders & Order Detail).
 */

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  const { id } = await params;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await validateSession(hashSessionToken(token));
  if (!user) {
    return NextResponse.json({ error: "Session invalid or expired" }, { status: 401 });
  }

  // Verify order exists and belongs to user
  const order = await prisma.order.findUnique({
    where: { id },
    select: { id: true, userId: true, status: true, cancelRequest: true },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (order.userId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (order.cancelRequest) {
    return NextResponse.json({ error: "Cancellation request already exists" }, { status: 400 });
  }

  if (order.status === "CANCELLED" || order.status === "REFUNDED") {
    return NextResponse.json({ error: "Order already cancelled or refunded" }, { status: 400 });
  }

  const body = await req.json();
  const { reason } = body;

  if (!reason || typeof reason !== "string") {
    return NextResponse.json({ error: "Cancellation reason is required" }, { status: 400 });
  }

  const cancelRequest = await prisma.cancellationRequest.create({
    data: {
      orderId: id,
      userId: user.id,
      reason,
      status: "pending",
    },
  });

  return NextResponse.json({ cancelRequest });
}
