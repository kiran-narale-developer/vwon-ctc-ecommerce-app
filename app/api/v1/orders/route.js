import { NextResponse } from "next/server";
import { getAuthenticatedCustomerId } from "@/lib/auth/customer";
import { createOrderFromCheckout } from "@/lib/orders/create-order";
import { listCustomerOrders } from "@/lib/orders/queries";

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
    const orders = await listCustomerOrders(customerId);
    return NextResponse.json({
      data: orders,
      page: 1,
      pageSize: orders.length,
      total: orders.length,
    });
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

  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  try {
    const result = await createOrderFromCheckout(
      customerId,
      body,
      request.headers.get("idempotency-key"),
    );

    if (!result.ok) {
      return NextResponse.json(
        {
          error: {
            code: result.code,
            message: result.message,
            fields: result.fields,
          },
        },
        { status: result.status },
      );
    }

    return NextResponse.json({ data: result.order }, { status: result.status });
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "ORDER_FAILED",
          message: "The order could not be created.",
        },
      },
      { status: 500 },
    );
  }
}
