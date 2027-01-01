import { createAdminClient } from "@/lib/supabase/admin";
import { getCustomerOrder } from "@/lib/orders/queries";

const CANCELLABLE_STATUSES = new Set(["Pending", "Confirmed", "Processing"]);

export function orderCanCancel(status) {
  return CANCELLABLE_STATUSES.has(status);
}

export async function cancelCustomerOrder(customerId, orderNumber) {
  const existing = await getCustomerOrder(customerId, orderNumber);
  if (!existing) {
    return {
      ok: false,
      status: 404,
      code: "ORDER_NOT_FOUND",
      message: "This order is not available.",
    };
  }

  if (existing.status === "Cancelled") {
    return { ok: true, order: existing };
  }

  if (!orderCanCancel(existing.status)) {
    return {
      ok: false,
      status: 409,
      code: "CANCEL_NOT_ALLOWED",
      message: `This order cannot be cancelled because it is ${existing.status}.`,
    };
  }

  const admin = createAdminClient();
  const { error } = await admin.rpc("cancel_customer_order", {
    p_customer_id: customerId,
    p_order_number: orderNumber,
  });

  if (error) {
    const message = String(error.message || "");
    if (message.includes("ORDER_NOT_FOUND")) {
      return {
        ok: false,
        status: 404,
        code: "ORDER_NOT_FOUND",
        message: "This order is not available.",
      };
    }
    if (message.includes("CANCEL_NOT_ALLOWED")) {
      return {
        ok: false,
        status: 409,
        code: "CANCEL_NOT_ALLOWED",
        message: `This order cannot be cancelled because it is ${existing.status}.`,
      };
    }
    if (error.code === "42P01" || error.code === "PGRST202" || error.code === "PGRST205") {
      return {
        ok: false,
        status: 503,
        code: "ORDERS_UNAVAILABLE",
        message: "Orders are not available yet.",
      };
    }
    throw error;
  }

  const order = await getCustomerOrder(customerId, orderNumber);
  return { ok: true, order };
}
