import { NextResponse } from "next/server";
import { getAuthenticatedCustomerId } from "@/lib/auth/customer";
import { addProductToCart } from "@/lib/cart/add-item";
import { getCustomerCart } from "@/lib/cart/get-cart";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_CART_ITEM",
          message: "A product is required.",
        },
      },
      { status: 400 },
    );
  }

  const productId = typeof body?.productId === "string" ? body.productId : "";
  if (!productId) {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_CART_ITEM",
          message: "A product is required.",
        },
      },
      { status: 400 },
    );
  }

  const quantity = body?.quantity === undefined ? 1 : Number(body.quantity);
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
    const result = await addProductToCart({ customerId, productId, quantity });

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

    const cart = await getCustomerCart(customerId);
    return NextResponse.json({
      data: {
        productName: result.productName,
        quantity: result.quantity,
        cart,
      },
    });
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
