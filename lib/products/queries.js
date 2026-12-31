import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { toPublicProduct } from "@/lib/products/catalogue";
import { applyCatalogueQuery } from "@/lib/products/discovery";

const PRODUCT_COLUMNS =
  "id, sku, slug, name, description, full_description, image_url, category, price_paise, stock_quantity, is_active";

export async function listActiveProducts(query = {}) {
  await io();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("is_active", true)
    .order("sku", { ascending: true });

  if (error) {
    throw error;
  }

  return applyCatalogueQuery((data || []).map(toPublicProduct), query);
}

export async function getActiveProductBySlug(slug) {
  await io();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data ? toPublicProduct(data) : null;
}
