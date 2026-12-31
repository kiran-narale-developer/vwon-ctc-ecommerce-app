import { createClient } from "@/lib/supabase/server";

export async function addProductToCart({ customerId, productId, quantity = 1 }) {
  const addQuantity = Number(quantity);

  if (!Number.isInteger(addQuantity) || addQuantity < 1) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_QUANTITY",
      message: "Quantity must be at least 1.",
    };
  }

  const supabase = await createClient();

  const { data: product, error: productError } = await supabase
    .from("products")
    .select("id, name, stock_quantity, is_active")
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

  if (product.stock_quantity < 1) {
    return {
      ok: false,
      status: 409,
      code: "OUT_OF_STOCK",
      message: "This product is out of stock.",
    };
  }

  const { data: existingCart, error: cartReadError } = await supabase
    .from("carts")
    .select("id")
    .eq("customer_id", customerId)
    .maybeSingle();

  if (cartReadError) {
    throw cartReadError;
  }

  let cartId = existingCart?.id;

  if (!cartId) {
    const { data: createdCart, error: cartCreateError } = await supabase
      .from("carts")
      .insert({ customer_id: customerId })
      .select("id")
      .single();

    if (cartCreateError) {
      throw cartCreateError;
    }

    cartId = createdCart.id;
  }

  const { data: existingItem, error: itemReadError } = await supabase
    .from("cart_items")
    .select("id, quantity")
    .eq("cart_id", cartId)
    .eq("product_id", product.id)
    .maybeSingle();

  if (itemReadError) {
    throw itemReadError;
  }

  if (addQuantity > product.stock_quantity) {
    return {
      ok: false,
      status: 409,
      code: "STOCK_LIMIT",
      message: "Quantity cannot exceed available stock.",
    };
  }

  const nextQuantity = (existingItem?.quantity || 0) + addQuantity;

  if (nextQuantity > product.stock_quantity) {
    return {
      ok: false,
      status: 409,
      code: "STOCK_LIMIT",
      message: "No more stock is available for this product.",
    };
  }

  if (existingItem) {
    const { error: updateError } = await supabase
      .from("cart_items")
      .update({ quantity: nextQuantity })
      .eq("id", existingItem.id);

    if (updateError) {
      throw updateError;
    }
  } else {
    const { error: insertError } = await supabase.from("cart_items").insert({
      cart_id: cartId,
      product_id: product.id,
      quantity: addQuantity,
    });

    if (insertError) {
      throw insertError;
    }
  }

  return {
    ok: true,
    productName: product.name,
    quantity: nextQuantity,
  };
}
