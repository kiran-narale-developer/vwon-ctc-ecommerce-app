import { NextResponse } from "next/server";
import { getAuthenticatedCustomerId } from "@/lib/auth/customer";
import {
  createCustomerAddress,
  listCustomerAddresses,
} from "@/lib/addresses/queries";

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
        code: "ADDRESSES_UNAVAILABLE",
        message: "Addresses could not be loaded.",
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
    const addresses = await listCustomerAddresses(customerId);
    return NextResponse.json({ data: addresses });
  } catch {
    return unavailable();
  }
}

export async function POST(request) {
  const customerId = await getAuthenticatedCustomerId();
  if (!customerId) {
    return authRequired();
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "Check the address fields and try again.",
        },
      },
      { status: 400 },
    );
  }

  try {
    const result = await createCustomerAddress(customerId, body);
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

    return NextResponse.json({ data: result.address }, { status: 201 });
  } catch {
    return unavailable();
  }
}
