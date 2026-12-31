"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

function notifyCartUpdated() {
  window.dispatchEvent(new Event("cart-updated"));
}

export default function CartLineControls({
  productId,
  sku,
  quantity,
  maxQuantity,
  available,
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function updateQuantity(nextQuantity) {
    setPending(true);
    setMessage("");

    try {
      const response = await fetch(`/api/v1/cart/items/${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: nextQuantity }),
      });
      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        setMessage(payload?.error?.message || "The quantity could not be updated.");
        return;
      }

      notifyCartUpdated();
      router.refresh();
    } catch {
      setMessage("The quantity could not be updated.");
    } finally {
      setPending(false);
    }
  }

  async function removeItem() {
    setPending(true);
    setMessage("");

    try {
      const response = await fetch(`/api/v1/cart/items/${productId}`, {
        method: "DELETE",
      });
      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        setMessage(payload?.error?.message || "The item could not be removed.");
        return;
      }

      notifyCartUpdated();
      router.refresh();
    } catch {
      setMessage("The item could not be removed.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="cart-line-controls">
      <div className="cart-qty">
        <button
          type="button"
          className="cart-qty-button"
          data-testid={`cart-qty-decrease-${sku}`}
          aria-label="Decrease quantity"
          onClick={() => updateQuantity(quantity - 1)}
          disabled={pending || !available || quantity <= 1}
        >
          -
        </button>
        <span data-testid={`cart-qty-${sku}`}>{quantity}</span>
        <button
          type="button"
          className="cart-qty-button"
          data-testid={`cart-qty-increase-${sku}`}
          aria-label="Increase quantity"
          onClick={() => updateQuantity(quantity + 1)}
          disabled={pending || !available || quantity >= maxQuantity}
        >
          +
        </button>
      </div>
      <button
        type="button"
        className="cart-remove-button"
        data-testid={`cart-remove-${sku}`}
        onClick={removeItem}
        disabled={pending}
      >
        Remove
      </button>
      {message ? (
        <p className="product-feedback is-error" role="alert">
          {message}
        </p>
      ) : null}
    </div>
  );
}
