"use client";

import { useState } from "react";

export default function AddToCartButton({ productId, sku, disabled }) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function handleClick() {
    setMessage("");
    setPending(true);

    try {
      const response = await fetch("/api/v1/cart/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        setMessage(payload?.error?.message || "This product cannot be added.");
        return;
      }

      setMessage(`Added ${payload.data.productName} to the cart.`);
    } catch {
      setMessage("This product cannot be added.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="product-card-actions">
      <button
        type="button"
        className="add-to-cart-button"
        data-testid={`add-to-cart-${sku}`}
        onClick={handleClick}
        disabled={disabled || pending}
      >
        {disabled ? "Out of stock" : pending ? "Adding..." : "Add to Cart"}
      </button>
      {message ? (
        <p
          className={disabled ? "product-feedback is-error" : "product-feedback"}
          data-testid={`cart-feedback-${sku}`}
          role="status"
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
