import { NextResponse } from "next/server";
import { getAuthenticatedCustomerId } from "@/lib/auth/customer";
import { getCustomerCart } from "@/lib/cart/get-cart";

export async function GET() {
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
    const cart = await getCustomerCart(customerId);
    return NextResponse.json({ data: cart });
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "CART_UNAVAILABLE",
          message: "The cart could not be loaded.",
        },
      },
      { status: 503 },
    );
  }
}
