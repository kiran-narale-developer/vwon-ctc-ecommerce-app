import { NextResponse } from "next/server";
import { getSessionProfile } from "@/lib/auth/session";
import { listActiveProducts } from "@/lib/products/queries";

export async function GET() {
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

  try {
    const products = await listActiveProducts();
    return NextResponse.json({ data: products });
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "CATALOGUE_UNAVAILABLE",
          message: "The product catalogue is not available.",
        },
      },
      { status: 503 },
    );
  }
}
