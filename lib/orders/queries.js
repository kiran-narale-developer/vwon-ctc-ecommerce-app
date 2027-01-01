import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const ORDER_COLUMNS =
  "id, order_number, customer_id, status, currency, subtotal_paise, discount_paise, shipping_paise, tax_paise, total_paise, coupon_code, shipping_recipient_name, shipping_line1, shipping_line2, shipping_city, shipping_state_region, shipping_postal_code, shipping_country, payment_status, payment_mask, created_at";

function fromOrderRow(row, items = []) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    orderNumber: row.order_number,
    status: row.status,
    currency: row.currency,
    subtotalPaise: row.subtotal_paise,
    discountPaise: row.discount_paise,
    shippingPaise: row.shipping_paise,
    taxPaise: row.tax_paise,
    totalPaise: row.total_paise,
    couponCode: row.coupon_code,
    paymentStatus: row.payment_status,
    paymentMask: row.payment_mask,
    createdAt: row.created_at,
    shipping: {
      recipientName: row.shipping_recipient_name,
      line1: row.shipping_line1,
      line2: row.shipping_line2 || "",
      city: row.shipping_city,
      stateRegion: row.shipping_state_region,
      postalCode: row.shipping_postal_code,
      country: row.shipping_country,
    },
    items: items.map((item) => ({
      id: item.id,
      productId: item.product_id,
      sku: item.sku_snapshot,
      name: item.name_snapshot,
      imageUrl: item.image_url_snapshot,
      unitPricePaise: item.unit_price_paise,
      quantity: item.quantity,
      lineTotalPaise: item.line_total_paise,
    })),
  };
}

async function loadOrderItems(supabase, orderId) {
  const { data, error } = await supabase
    .from("order_items")
    .select(
      "id, product_id, sku_snapshot, name_snapshot, image_url_snapshot, unit_price_paise, quantity, line_total_paise",
    )
    .eq("order_id", orderId)
    .order("sku_snapshot", { ascending: true });

  if (error) {
    throw error;
  }

  return data || [];
}

export async function listCustomerOrders(customerId) {
  await io();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_COLUMNS)
    .eq("customer_id", customerId)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return (data || []).map((row) => fromOrderRow(row));
}

export async function getCustomerOrder(customerId, orderNumber) {
  await io();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_COLUMNS)
    .eq("customer_id", customerId)
    .eq("order_number", orderNumber)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    return null;
  }

  const items = await loadOrderItems(supabase, data.id);
  return fromOrderRow(data, items);
}
