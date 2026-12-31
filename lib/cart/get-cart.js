import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { loadCartCoupon } from "@/lib/coupons/lookup";
import {
  calculateCouponDiscountPaise,
  couponIsEligible,
} from "@/lib/coupons/discount";
import { calculateCartTotals, cartItemCount } from "@/lib/pricing/totals";

function emptyCart() {
  return {
    items: [],
    itemCount: 0,
    couponCode: null,
    ...calculateCartTotals([]),
  };
}

function isMissingCouponSchema(error) {
  return (
    error?.code === "42703" ||
    error?.code === "42P01" ||
    error?.code === "PGRST204" ||
    error?.code === "PGRST205"
  );
}

async function readCustomerCartRow(supabase, customerId) {
  const withCoupon = await supabase
    .from("carts")
    .select("id, coupon_id")
    .eq("customer_id", customerId)
    .maybeSingle();

  if (!withCoupon.error) {
    return withCoupon.data;
  }

  if (!isMissingCouponSchema(withCoupon.error)) {
    throw withCoupon.error;
  }

  const withoutCoupon = await supabase
    .from("carts")
    .select("id")
    .eq("customer_id", customerId)
    .maybeSingle();

  if (withoutCoupon.error) {
    throw withoutCoupon.error;
  }

  return withoutCoupon.data
    ? { ...withoutCoupon.data, coupon_id: null }
    : null;
}

export async function getCustomerCart(customerId) {
  await io();
  const supabase = await createClient();
  const cart = await readCustomerCartRow(supabase, customerId);

  if (!cart) {
    return emptyCart();
  }

  const { data: rows, error: itemsError } = await supabase
    .from("cart_items")
    .select(
      "id, quantity, product_id, products(id, sku, slug, name, image_url, category, price_paise, stock_quantity, is_active)",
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
      category: product?.category || "",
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
  const merchandisePaise = pricedItems.reduce(
    (sum, item) => sum + item.unitPricePaise * item.quantity,
    0,
  );
  const coupon = await loadCartCoupon(cart.coupon_id);
  const couponApplies = couponIsEligible(coupon, {
    subtotalPaise: merchandisePaise,
    items: pricedItems,
  });
  const discountPaise = couponApplies
    ? calculateCouponDiscountPaise(coupon, merchandisePaise)
    : 0;
  const totals = calculateCartTotals(pricedItems, discountPaise);

  return {
    items,
    itemCount: cartItemCount(items),
    couponCode: couponApplies ? coupon.code : null,
    ...totals,
  };
}
