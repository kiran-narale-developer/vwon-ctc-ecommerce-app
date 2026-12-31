import { NextResponse } from "next/server";
import { getSessionProfile } from "@/lib/auth/session";
import { addProductToCart } from "@/lib/cart/add-item";
import { createClient } from "@/lib/supabase/server";

export async function POST(request) {
  const profile = await getSessionProfile();

  if (!profile) {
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

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const customerId = claimsData?.claims?.sub;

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

    return NextResponse.json({
      data: {
        productName: result.productName,
        quantity: result.quantity,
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
