import { NextResponse } from "next/server";
import { getAuthenticatedCustomerId } from "@/lib/auth/customer";
import { getCustomerCart } from "@/lib/cart/get-cart";
import {
  getCheckoutShipping,
  saveCheckoutShipping,
} from "@/lib/checkout/shipping";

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

function unavailable() {
  return NextResponse.json(
    {
      error: {
        code: "CHECKOUT_UNAVAILABLE",
        message: "Checkout shipping could not be saved.",
      },
    },
    { status: 503 },
  );
}

export async function GET() {
  const customerId = await getAuthenticatedCustomerId();
  if (!customerId) {
    return authRequired();
  }

  try {
    const shipping = await getCheckoutShipping(customerId);
    return NextResponse.json({ data: shipping });
  } catch {
    return unavailable();
  }
}

export async function PUT(request) {
  const customerId = await getAuthenticatedCustomerId();
  if (!customerId) {
    return authRequired();
  }

  const cart = await getCustomerCart(customerId);
  if (cart.items.length === 0) {
    return NextResponse.json(
      {
        error: {
          code: "CART_EMPTY",
          message: "There is nothing to checkout. Add a product",
        },
      },
      { status: 409 },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "Check the shipping fields and try again.",
        },
      },
      { status: 400 },
    );
  }

  try {
    const result = await saveCheckoutShipping(customerId, body);
    if (!result.ok) {
      return NextResponse.json(
        {
          error: {
            code: result.code,
            message: result.message,
            fields: result.errors,
          },
        },
        { status: result.status },
      );
    }

    return NextResponse.json({ data: result.shipping });
  } catch {
    return unavailable();
  }
}
