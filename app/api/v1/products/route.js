import { NextResponse } from "next/server";
import { getSessionProfile } from "@/lib/auth/session";
import { parseCatalogueQuery } from "@/lib/products/discovery";
import { listActiveProducts } from "@/lib/products/queries";

export async function GET(request) {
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

  const url = new URL(request.url);
  const query = parseCatalogueQuery({
    q: url.searchParams.get("q") || "",
    category: url.searchParams.get("category") || "",
    sort: url.searchParams.get("sort") || "",
  });

  if (query.invalidSort) {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_SORT",
          message: "Sort must be name_asc, name_desc, price_asc, or price_desc.",
        },
      },
      { status: 400 },
    );
  }

  try {
    const products = await listActiveProducts(query);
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
