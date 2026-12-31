import { NextResponse } from "next/server";
import { getAuthenticatedCustomerId } from "@/lib/auth/customer";
import { getCustomerCart } from "@/lib/cart/get-cart";
import {
  removeCartItem,
  updateCartItemQuantity,
} from "@/lib/cart/update-item";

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

function cartError(result) {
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

export async function PATCH(request, { params }) {
  const customerId = await getAuthenticatedCustomerId();
  if (!customerId) {
    return authRequired();
  }

  const { productId } = await params;
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_QUANTITY",
          message: "Quantity must be at least 1.",
        },
      },
      { status: 400 },
    );
  }

  try {
    const result = await updateCartItemQuantity({
      customerId,
      productId,
      quantity: body?.quantity,
    });

    if (!result.ok) {
      return cartError(result);
    }

    const cart = await getCustomerCart(customerId);
    return NextResponse.json({ data: cart });
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "CART_UNAVAILABLE",
          message: "The cart could not be updated.",
        },
      },
      { status: 503 },
    );
  }
}

export async function DELETE(_request, { params }) {
  const customerId = await getAuthenticatedCustomerId();
  if (!customerId) {
    return authRequired();
  }

  const { productId } = await params;

  try {
    const result = await removeCartItem({ customerId, productId });
    if (!result.ok) {
      return cartError(result);
    }

    const cart = await getCustomerCart(customerId);
    return NextResponse.json({ data: cart });
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "CART_UNAVAILABLE",
          message: "The cart could not be updated.",
        },
      },
      { status: 503 },
    );
  }
}
