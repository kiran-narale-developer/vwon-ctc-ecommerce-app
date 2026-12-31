import { NextResponse } from "next/server";
import { getAuthenticatedCustomerId } from "@/lib/auth/customer";
import { removeCouponFromCart } from "@/lib/coupons/apply";

export async function DELETE() {
  const customerId = await getAuthenticatedCustomerId();
  if (!customerId) {
    return NextResponse.json(
      {
        error: {
          code: "AUTH_REQUIRED",
          message: "Authentication is required.",
        },
      },
      { status: 401 },
    );
  }

  try {
    const result = await removeCouponFromCart(customerId);
    return NextResponse.json({ data: result.cart });
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "COUPON_UNAVAILABLE",
          message: "The coupon could not be removed.",
        },
      },
      { status: 503 },
    );
  }
}
