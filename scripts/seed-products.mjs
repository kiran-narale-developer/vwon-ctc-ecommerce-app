import { createClient } from "@supabase/supabase-js";
import { loadLocalEnv } from "./load-env.mjs";
import { catalogueSeed } from "../lib/products/catalogue.js";

loadLocalEnv();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey =
  process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

const admin =
  url && secretKey
    ? createClient(url, secretKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

async function main() {
  if (!admin) {
    console.error("Supabase admin environment variables are not configured.");
    process.exitCode = 1;
    return;
  }

  const { error: tableError } = await admin.from("products").select("id").limit(1);
  if (tableError) {
    console.error(
      "The products table is not available. Apply supabase/migrations/202612310002_products_and_carts.sql first.",
    );
    console.error(tableError.code || "unknown_code");
    console.error(tableError.message || "unknown_error");
    process.exitCode = 1;
    return;
  }

  const rows = catalogueSeed.map((product) => ({
    sku: product.sku,
    slug: product.slug,
    name: product.name,
    description: product.description,
    full_description: product.fullDescription,
    image_url: product.imageUrl,
    category: product.category,
    price_paise: product.pricePaise,
    stock_quantity: product.stockQuantity,
    is_active: product.isActive,
  }));

  const { error } = await admin.from("products").upsert(rows, { onConflict: "sku" });
  if (error) {
    console.error(error.code || "unknown_code");
    console.error(error.message || "unknown_error");
    process.exitCode = 1;
    return;
  }

  console.log(`Seeded ${rows.length} products.`);
}

main();
