import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { calculateCartTotals, cartItemCount } from "@/lib/pricing/totals";

function emptyCart() {
  return {
    items: [],
    itemCount: 0,
    couponCode: null,
    ...calculateCartTotals([]),
  };
}

export async function getCustomerCart(customerId) {
  await io();
  const supabase = await createClient();
  const { data: cart, error: cartError } = await supabase
    .from("carts")
    .select("id")
    .eq("customer_id", customerId)
    .maybeSingle();

  if (cartError) {
    throw cartError;
  }

  if (!cart) {
    return emptyCart();
  }

  const { data: rows, error: itemsError } = await supabase
    .from("cart_items")
    .select(
      "id, quantity, product_id, products(id, sku, slug, name, image_url, price_paise, stock_quantity, is_active)",
    )
    .eq("cart_id", cart.id)
    .order("created_at", { ascending: true });

  if (itemsError) {
    throw itemsError;
  }

  const items = (rows || []).map((row) => {
    const product = row.products;
    const available = Boolean(product?.is_active);
    const unitPricePaise = product?.price_paise || 0;
    const stockQuantity = product?.stock_quantity || 0;

    return {
      id: row.id,
      productId: row.product_id,
      sku: product?.sku || "",
      slug: product?.slug || "",
      name: product?.name || "Unavailable product",
      imageUrl: product?.image_url || "",
      quantity: row.quantity,
      unitPricePaise,
      lineTotalPaise: available ? unitPricePaise * row.quantity : 0,
      stockQuantity,
      available,
    };
  });

  const pricedItems = items.filter((item) => item.available);
  const totals = calculateCartTotals(pricedItems);

  return {
    items,
    itemCount: cartItemCount(items),
    couponCode: null,
    ...totals,
  };
}
