import { createAdminClient } from "@/lib/supabase/admin";
import { getCustomerOrder } from "@/lib/orders/queries";
import { cancelRefusalReason, orderCanCancel } from "@/lib/orders/status";

export { orderCanCancel };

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
      message: cancelRefusalReason(existing.status),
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
        message: cancelRefusalReason(existing.status),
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
