import { createClient } from "@/lib/supabase/server";
import { getCustomerCart } from "@/lib/cart/get-cart";
import {
  calculateCouponDiscountPaise,
  couponIsEligible,
} from "@/lib/coupons/discount";
import { findCouponByCode } from "@/lib/coupons/lookup";
import {
  COUPON_ALREADY_APPLIED_MESSAGE,
  COUPON_INVALID_MESSAGE,
  normalizeCouponCode,
} from "@/lib/coupons/normalize";

function isMissingCouponSchema(error) {
  return (
    error?.code === "42703" ||
    error?.code === "42P01" ||
    error?.code === "PGRST204" ||
    error?.code === "PGRST205"
  );
}

async function getOrCreateCartId(customerId) {
  const supabase = await createClient();
  const existingResult = await supabase
    .from("carts")
    .select("id, coupon_id")
    .eq("customer_id", customerId)
    .maybeSingle();

  if (existingResult.error && !isMissingCouponSchema(existingResult.error)) {
    throw existingResult.error;
  }

  if (existingResult.error && isMissingCouponSchema(existingResult.error)) {
    const fallback = await supabase
      .from("carts")
      .select("id")
      .eq("customer_id", customerId)
      .maybeSingle();

    if (fallback.error) {
      throw fallback.error;
    }

    if (fallback.data) {
      return { ...fallback.data, coupon_id: null, couponSchemaReady: false };
    }
  } else if (existingResult.data) {
    return { ...existingResult.data, couponSchemaReady: true };
  }

  const createdResult = await supabase
    .from("carts")
    .insert({ customer_id: customerId })
    .select("id, coupon_id")
    .single();

  if (createdResult.error && !isMissingCouponSchema(createdResult.error)) {
    throw createdResult.error;
  }

  if (createdResult.error) {
    const createdFallback = await supabase
      .from("carts")
      .insert({ customer_id: customerId })
      .select("id")
      .single();

    if (createdFallback.error) {
      throw createdFallback.error;
    }

    return { ...createdFallback.data, coupon_id: null, couponSchemaReady: false };
  }

  return { ...createdResult.data, couponSchemaReady: true };
}

export async function applyCouponToCart({ customerId, code }) {
  const normalized = normalizeCouponCode(code);
  if (!normalized) {
    return {
      ok: false,
      status: 400,
      code: "COUPON_INVALID",
      message: COUPON_INVALID_MESSAGE,
    };
  }

  const cartRow = await getOrCreateCartId(customerId);
  if (cartRow.couponSchemaReady === false) {
    return {
      ok: false,
      status: 503,
      code: "COUPON_UNAVAILABLE",
      message: "Coupon tables are not available yet.",
    };
  }

  if (cartRow.coupon_id) {
    return {
      ok: false,
      status: 409,
      code: "COUPON_ALREADY_APPLIED",
      message: COUPON_ALREADY_APPLIED_MESSAGE,
    };
  }

  const cart = await getCustomerCart(customerId);
  if (cart.items.length === 0) {
    return {
      ok: false,
      status: 409,
      code: "CART_EMPTY",
      message: "There is nothing to checkout. Add a product",
    };
  }

  const coupon = await findCouponByCode(normalized);
  const eligible = couponIsEligible(coupon, {
    subtotalPaise: cart.subtotalPaise,
    items: cart.items.filter((item) => item.available),
  });

  if (!eligible) {
    return {
      ok: false,
      status: 400,
      code: "COUPON_INVALID",
      message: COUPON_INVALID_MESSAGE,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("carts")
    .update({ coupon_id: coupon.id })
    .eq("id", cartRow.id)
    .eq("customer_id", customerId);

  if (error) {
    if (isMissingCouponSchema(error)) {
      return {
        ok: false,
        status: 503,
        code: "COUPON_UNAVAILABLE",
        message: "Coupon tables are not available yet.",
      };
    }
    throw error;
  }

  return {
    ok: true,
    cart: await getCustomerCart(customerId),
    discountPaise: calculateCouponDiscountPaise(coupon, cart.subtotalPaise),
  };
}

export async function removeCouponFromCart(customerId) {
  const cartRow = await getOrCreateCartId(customerId);
  const supabase = await createClient();
  const { error } = await supabase
    .from("carts")
    .update({ coupon_id: null })
    .eq("id", cartRow.id)
    .eq("customer_id", customerId);

  if (error) {
    throw error;
  }

  return { ok: true, cart: await getCustomerCart(customerId) };
}
