"use server";

/**
 * WebServicers — POST /api/coupons/validate
 * Validates a coupon code and returns discount info.
 */
import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";

export async function POST(req: Request): Promise<NextResponse> {
  const { code, orderTotal } = await req.json();

  if (!code) {
    return NextResponse.json({ error: "Coupon code is required" }, { status: 400 });
  }

  const coupon = await prisma.coupon.findUnique({
    where: { code },
  });

  if (!coupon || !coupon.isActive) {
    return NextResponse.json({ error: "Invalid coupon code" }, { status: 404 });
  }

  const now = new Date();
  if (coupon.startsAt && coupon.startsAt > now) {
    return NextResponse.json({ error: "Coupon not yet valid" }, { status: 400 });
  }
  if (coupon.expiresAt && coupon.expiresAt < now) {
    return NextResponse.json({ error: "Coupon has expired" }, { status: 400 });
  }
  if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
    return NextResponse.json({ error: "Coupon usage limit reached" }, { status: 400 });
  }

  const total = Number(orderTotal || 0);
  const minOrder = Number(coupon.minOrder);
  if (total < minOrder) {
    return NextResponse.json({ error: `Minimum order of $${minOrder} required` }, { status: 400 });
  }

  let discountAmount = 0;
  if (coupon.discountType === "percent") {
    discountAmount = total * (Number(coupon.discountValue) / 100);
  } else {
    discountAmount = Number(coupon.discountValue);
  }

  return NextResponse.json({
    valid: true,
    code: coupon.code,
    discountType: coupon.discountType,
    discountValue: Number(coupon.discountValue),
    discountAmount: Math.round(discountAmount * 100) / 100,
    minOrder: minOrder,
  });
}
