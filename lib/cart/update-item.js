import { createClient } from "@/lib/supabase/server";

export async function updateCartItemQuantity({
  customerId,
  productId,
  quantity,
}) {
  const nextQuantity = Number(quantity);

  if (!Number.isInteger(nextQuantity) || nextQuantity < 1) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_QUANTITY",
      message: "Quantity must be at least 1.",
    };
  }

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
    return {
      ok: false,
      status: 404,
      code: "CART_ITEM_NOT_FOUND",
      message: "This cart item is not available.",
    };
  }

  const { data: item, error: itemError } = await supabase
    .from("cart_items")
    .select("id, quantity")
    .eq("cart_id", cart.id)
    .eq("product_id", productId)
    .maybeSingle();

  if (itemError) {
    throw itemError;
  }

  if (!item) {
    return {
      ok: false,
      status: 404,
      code: "CART_ITEM_NOT_FOUND",
      message: "This cart item is not available.",
    };
  }

  const { data: product, error: productError } = await supabase
    .from("products")
    .select("id, stock_quantity, is_active")
    .eq("id", productId)
    .maybeSingle();

  if (productError) {
    throw productError;
  }

  if (!product || !product.is_active) {
    return {
      ok: false,
      status: 404,
      code: "PRODUCT_NOT_FOUND",
      message: "This product is not available.",
    };
  }

  if (nextQuantity > product.stock_quantity) {
    return {
      ok: false,
      status: 409,
      code: "STOCK_LIMIT",
      message: "Quantity cannot exceed available stock.",
    };
  }

  const { error: updateError } = await supabase
    .from("cart_items")
    .update({ quantity: nextQuantity })
    .eq("id", item.id);

  if (updateError) {
    throw updateError;
  }

  return { ok: true };
}

export async function removeCartItem({ customerId, productId }) {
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
    return {
      ok: false,
      status: 404,
      code: "CART_ITEM_NOT_FOUND",
      message: "This cart item is not available.",
    };
  }

  const { data: item, error: itemError } = await supabase
    .from("cart_items")
    .select("id")
    .eq("cart_id", cart.id)
    .eq("product_id", productId)
    .maybeSingle();

  if (itemError) {
    throw itemError;
  }

  if (!item) {
    return {
      ok: false,
      status: 404,
      code: "CART_ITEM_NOT_FOUND",
      message: "This cart item is not available.",
    };
  }

  const { error: deleteError } = await supabase
    .from("cart_items")
    .delete()
    .eq("id", item.id);

  if (deleteError) {
    throw deleteError;
  }

  return { ok: true };
}
