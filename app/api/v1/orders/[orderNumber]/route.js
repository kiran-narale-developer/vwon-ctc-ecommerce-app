import { NextResponse } from "next/server";
import { getAuthenticatedCustomerId } from "@/lib/auth/customer";
import { getCustomerOrder } from "@/lib/orders/queries";

export async function GET(_request, { params }) {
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
    const order = await getCustomerOrder(customerId, orderNumber);
    if (!order) {
      return NextResponse.json(
        {
          error: {
            code: "ORDER_NOT_FOUND",
            message: "This order is not available.",
          },
        },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: order });
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "ORDERS_UNAVAILABLE",
          message: "Orders could not be loaded.",
        },
      },
      { status: 503 },
    );
  }
}
