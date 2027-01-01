import { NextResponse } from "next/server";
import { getAuthenticatedCustomerId } from "@/lib/auth/customer";
import { cancelCustomerOrder } from "@/lib/orders/cancel-order";

export async function POST(_request, { params }) {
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

  const { orderNumber } = await params;

  try {
    const result = await cancelCustomerOrder(customerId, orderNumber);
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

    return NextResponse.json({ data: result.order });
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "ORDER_FAILED",
          message: "The order could not be cancelled.",
        },
      },
      { status: 500 },
    );
  }
}
