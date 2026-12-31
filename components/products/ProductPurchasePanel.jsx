"use client";

import { useState } from "react";
import AddToCartButton from "@/components/products/AddToCartButton";

export default function ProductPurchasePanel({ product }) {
  const maxQuantity = product.stockQuantity;
  const outOfStock = maxQuantity < 1;
  const [quantity, setQuantity] = useState(outOfStock ? 0 : 1);
  const [quantityError, setQuantityError] = useState("");

  function updateQuantity(nextValue) {
    const parsed = Number(nextValue);

    if (!Number.isInteger(parsed) || parsed < 1) {
      setQuantity(1);
      setQuantityError("Quantity must be at least 1.");
      return;
    }

    if (parsed > maxQuantity) {
      setQuantity(maxQuantity);
      setQuantityError("Quantity cannot exceed available stock.");
      return;
    }

    setQuantity(parsed);
    setQuantityError("");
  }

  return (
    <div className="product-purchase" data-testid="product-purchase">
      <label htmlFor="product-quantity">Quantity</label>
      <input
        id="product-quantity"
        name="quantity"
        type="number"
        min={outOfStock ? 0 : 1}
        max={maxQuantity}
        value={quantity}
        disabled={outOfStock}
        data-testid="product-quantity"
        onChange={(event) => updateQuantity(event.target.value)}
      />
      {quantityError ? (
        <p className="product-feedback is-error" data-testid="quantity-error" role="alert">
          {quantityError}
        </p>
      ) : null}
      {outOfStock ? (
        <p className="product-feedback is-error" data-testid={`cart-feedback-${product.sku}`}>
          This product is out of stock.
        </p>
      ) : null}
      <AddToCartButton
        productId={product.id}
        sku={product.sku}
        disabled={outOfStock}
        quantity={quantity}
      />
    </div>
  );
}
