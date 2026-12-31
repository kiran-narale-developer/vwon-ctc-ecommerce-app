import { createAdminClient } from "@/lib/supabase/admin";

const COUPON_COLUMNS =
  "id, code, discount_type, discount_value, max_discount_paise, min_cart_paise, starts_at, ends_at, is_active, eligible_product_ids, eligible_categories";

export async function findCouponByCode(code) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("coupons")
    .select(COUPON_COLUMNS)
    .eq("code", code)
    .maybeSingle();

  if (error) {
    if (error.code === "42P01" || error.code === "PGRST205") {
      return null;
    }
    throw error;
  }

  return data;
}

export async function loadCartCoupon(couponId) {
  if (!couponId) {
    return null;
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("coupons")
    .select(COUPON_COLUMNS)
    .eq("id", couponId)
    .maybeSingle();

  if (error) {
    if (error.code === "42P01" || error.code === "PGRST205") {
      return null;
    }
    throw error;
  }

  return data;
}
