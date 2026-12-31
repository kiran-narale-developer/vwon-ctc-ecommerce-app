import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { toPublicProduct } from "@/lib/products/catalogue";

const PRODUCT_COLUMNS =
  "id, sku, slug, name, description, full_description, image_url, category, price_paise, stock_quantity, is_active";

export async function listActiveProducts() {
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

  return (data || []).map(toPublicProduct);
}
