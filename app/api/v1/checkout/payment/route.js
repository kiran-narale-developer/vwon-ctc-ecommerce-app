import { NextResponse } from "next/server";
import { getAuthenticatedCustomerId } from "@/lib/auth/customer";
import { getCustomerCart } from "@/lib/cart/get-cart";
import { getCheckoutShipping } from "@/lib/checkout/shipping";
import { readPaymentInput, validatePayment } from "@/lib/payments/validate";

export async function POST(request) {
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

  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const shipping = await getCheckoutShipping(customerId);
  if (!shipping) {
    return NextResponse.json(
      {
        error: {
          code: "SHIPPING_REQUIRED",
          message: "Save shipping details before Place Order.",
        },
      },
      { status: 400 },
    );
  }

  const result = validatePayment(readPaymentInput(body));
  if (!result.ok) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "Check the demo payment fields and try again.",
          fields: result.errors,
        },
      },
      { status: 400 },
    );
  }

  return NextResponse.json({
    data: {
      method: "simulated_card",
      result: "simulated_paid",
      mask: result.mask,
    },
  });
}
