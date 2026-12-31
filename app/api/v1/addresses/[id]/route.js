import { NextResponse } from "next/server";
import { getAuthenticatedCustomerId } from "@/lib/auth/customer";
import {
  chooseCustomerAddress,
  deleteCustomerAddress,
  updateCustomerAddress,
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

function addressError(result) {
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

function unavailable() {
  return NextResponse.json(
    {
      error: {
        code: "ADDRESSES_UNAVAILABLE",
        message: "The address could not be updated.",
      },
    },
    { status: 503 },
  );
}

export async function PATCH(request, { params }) {
  const customerId = await getAuthenticatedCustomerId();
  if (!customerId) {
    return authRequired();
  }

  const { id } = await params;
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
    const result =
      body?.choose === true
        ? await chooseCustomerAddress(customerId, id)
        : await updateCustomerAddress(customerId, id, body);

    if (!result.ok) {
      return addressError(result);
    }

    return NextResponse.json({ data: result.address });
  } catch {
    return unavailable();
  }
}

export async function DELETE(_request, { params }) {
  const customerId = await getAuthenticatedCustomerId();
  if (!customerId) {
    return authRequired();
  }

  const { id } = await params;

  try {
    const result = await deleteCustomerAddress(customerId, id);
    if (!result.ok) {
      return addressError(result);
    }

    return new NextResponse(null, { status: 204 });
  } catch {
    return unavailable();
  }
}
