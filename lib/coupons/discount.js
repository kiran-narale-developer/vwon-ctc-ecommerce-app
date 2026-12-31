import { roundHalfUpDivide } from "../pricing/totals.js";

export function calculateCouponDiscountPaise(coupon, subtotalPaise) {
  const safeSubtotal = Math.max(Number(subtotalPaise) || 0, 0);
  if (!coupon || safeSubtotal === 0) {
    return 0;
  }

  let discountPaise = 0;
  if (coupon.discount_type === "percent") {
    discountPaise = roundHalfUpDivide(safeSubtotal * coupon.discount_value, 100);
  } else {
    discountPaise = Number(coupon.discount_value) || 0;
  }

  if (coupon.max_discount_paise != null) {
    discountPaise = Math.min(discountPaise, coupon.max_discount_paise);
  }

  return Math.min(Math.max(discountPaise, 0), safeSubtotal);
}

export function couponIsEligible(coupon, { subtotalPaise, items, now = new Date() }) {
  if (!coupon || !coupon.is_active) {
    return false;
  }

  if (coupon.starts_at && new Date(coupon.starts_at) > now) {
    return false;
  }

  if (coupon.ends_at && new Date(coupon.ends_at) < now) {
    return false;
  }

  if (subtotalPaise < (coupon.min_cart_paise || 0)) {
    return false;
  }

  const eligibleProductIds = coupon.eligible_product_ids;
  const eligibleCategories = coupon.eligible_categories;
  if (!eligibleProductIds && !eligibleCategories) {
    return items.length > 0;
  }

  return items.some((item) => {
    const productMatch =
      !eligibleProductIds || eligibleProductIds.includes(item.productId);
    const categoryMatch =
      !eligibleCategories || eligibleCategories.includes(item.category);
    return productMatch && categoryMatch;
  });
}
