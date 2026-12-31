import { NextResponse } from "next/server";
import { getSessionProfile } from "@/lib/auth/session";
import { getActiveProductBySlug } from "@/lib/products/queries";

export async function GET(_request, { params }) {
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

  const { slug } = await params;

  try {
    const product = await getActiveProductBySlug(slug);

    if (!product) {
      return NextResponse.json(
        {
          error: {
            code: "PRODUCT_NOT_FOUND",
            message: "This product is not available.",
          },
        },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: product });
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
