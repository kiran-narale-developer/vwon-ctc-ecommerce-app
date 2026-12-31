import { NextResponse } from "next/server";
import { getAuthenticatedCustomerId } from "@/lib/auth/customer";
import { applyCouponToCart } from "@/lib/coupons/apply";
import { COUPON_INVALID_MESSAGE } from "@/lib/coupons/normalize";

function authRequired() {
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

export async function POST(request) {
  const customerId = await getAuthenticatedCustomerId();
  if (!customerId) {
    return authRequired();
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  try {
    const result = await applyCouponToCart({
      customerId,
      code: body?.code,
    });

    if (!result.ok) {
      return NextResponse.json(
        {
          error: {
            code: result.code,
            message: result.message,
          },
        },
        { status: result.status },
      );
    }

    return NextResponse.json({ data: result.cart });
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "COUPON_UNAVAILABLE",
          message: COUPON_INVALID_MESSAGE,
        },
      },
      { status: 503 },
    );
  }
}
