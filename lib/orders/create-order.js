import { createAdminClient } from "@/lib/supabase/admin";
import { getCustomerCart } from "@/lib/cart/get-cart";
import { getCheckoutShipping } from "@/lib/checkout/shipping";
import { loadCartCoupon } from "@/lib/coupons/lookup";
import { couponIsEligible } from "@/lib/coupons/discount";
import { getCustomerOrder } from "@/lib/orders/queries";
import { readPaymentInput, validatePayment } from "@/lib/payments/validate";
import { createClient } from "@/lib/supabase/server";

function orderError(status, code, message, fields) {
  return { ok: false, status, code, message, fields };
}

async function readCartCouponId(customerId) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("carts")
    .select("coupon_id")
    .eq("customer_id", customerId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data?.coupon_id || null;
}

export async function createOrderFromCheckout(customerId, body, idempotencyKey) {
  const key = String(idempotencyKey || "").trim();
  if (!key) {
    return orderError(400, "IDEMPOTENCY_REQUIRED", "An Idempotency-Key header is required.");
  }

  const payment = validatePayment(readPaymentInput(body));
  if (!payment.ok) {
    return orderError(
      400,
      "VALIDATION_ERROR",
      "Check the demo payment fields and try again.",
      payment.errors,
    );
  }

  const cart = await getCustomerCart(customerId);
  if (cart.items.length === 0) {
    const replay = await replayExistingOrder(customerId, key);
    if (replay) {
      return replay;
    }
    return orderError(409, "CART_EMPTY", "There is nothing to checkout. Add a product");
  }

  const unavailable = cart.items.find(
    (item) => !item.available || item.quantity > item.stockQuantity,
  );
  if (unavailable) {
    return orderError(
      409,
      "STOCK_CONFLICT",
      "One or more products are no longer available in the requested quantity.",
    );
  }

  const shipping = await getCheckoutShipping(customerId);
  if (!shipping) {
    return orderError(400, "SHIPPING_REQUIRED", "Save shipping details before Place Order.");
  }

  const couponId = await readCartCouponId(customerId);
  const coupon = await loadCartCoupon(couponId);
  const couponApplies = couponIsEligible(coupon, {
    subtotalPaise: cart.subtotalPaise,
    items: cart.items.filter((item) => item.available),
  });

  const admin = createAdminClient();
  const { data, error } = await admin.rpc("create_customer_order", {
    p_customer_id: customerId,
    p_idempotency_key: key,
    p_payment_mask: payment.mask,
    p_coupon_id: couponApplies ? coupon.id : null,
    p_coupon_code: couponApplies ? coupon.code : null,
    p_subtotal_paise: cart.subtotalPaise,
    p_discount_paise: cart.discountPaise,
    p_shipping_paise: cart.shippingPaise,
    p_tax_paise: cart.taxPaise,
    p_total_paise: cart.totalPaise,
    p_shipping: {
      recipientName: shipping.recipientName,
      line1: shipping.line1,
      line2: shipping.line2 || "",
      city: shipping.city,
      stateRegion: shipping.stateRegion,
      postalCode: shipping.postalCode,
      country: shipping.country,
    },
    p_items: cart.items.map((item) => ({
      productId: item.productId,
      sku: item.sku,
      name: item.name,
      imageUrl: item.imageUrl,
      unitPricePaise: item.unitPricePaise,
      quantity: item.quantity,
      lineTotalPaise: item.lineTotalPaise,
    })),
  });

  if (error) {
    const replay = await replayExistingOrder(customerId, key);
    if (replay) {
      return replay;
    }

    const message = String(error.message || "");
    if (message.includes("CART_EMPTY")) {
      return orderError(409, "CART_EMPTY", "There is nothing to checkout. Add a product");
    }
    if (message.includes("STOCK_CONFLICT") || message.includes("PRICE_CHANGED")) {
      return orderError(
        409,
        "STOCK_CONFLICT",
        "One or more products are no longer available in the requested quantity.",
      );
    }
    if (message.includes("ORDER_IN_PROGRESS")) {
      return orderError(409, "ORDER_IN_PROGRESS", "This order is already being placed.");
    }
    if (error.code === "42P01" || error.code === "PGRST202" || error.code === "PGRST205") {
      return orderError(503, "ORDERS_UNAVAILABLE", "Orders are not available yet.");
    }
    throw error;
  }

  const order = await getCustomerOrder(customerId, data.orderNumber);
  if (!order) {
    throw new Error("ORDER_LOAD_FAILED");
  }

  return {
    ok: true,
    status: data.replayed ? 200 : 201,
    order,
  };
}

async function replayExistingOrder(customerId, key) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("idempotency_keys")
    .select("order_id")
    .eq("customer_id", customerId)
    .eq("key", key)
    .maybeSingle();

  if (error || !data?.order_id) {
    return null;
  }

  const { data: orderRow, error: orderErrorResult } = await admin
    .from("orders")
    .select("order_number")
    .eq("id", data.order_id)
    .eq("customer_id", customerId)
    .maybeSingle();

  if (orderErrorResult || !orderRow) {
    return null;
  }

  const order = await getCustomerOrder(customerId, orderRow.order_number);
  if (!order) {
    return null;
  }

  return { ok: true, status: 200, order };
}
