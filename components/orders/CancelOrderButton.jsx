"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CancelOrderButton({ orderNumber, status }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const canCancel = status === "Pending" || status === "Confirmed" || status === "Processing";

  async function handleCancel() {
    const confirmed = window.confirm(`Cancel order ${orderNumber}?`);
    if (!confirmed) {
      return;
    }

    setPending(true);
    setMessage("");

    try {
      const response = await fetch(`/api/v1/orders/${orderNumber}/cancel`, {
        method: "POST",
      });
      const payload = await response.json();
      if (!response.ok) {
        setMessage(payload?.error?.message || "The order could not be cancelled.");
        return;
      }
      router.refresh();
    } catch {
      setMessage("The order could not be cancelled.");
    } finally {
      setPending(false);
    }
  }

  if (!canCancel) {
    return (
      <button
        type="button"
        className="order-cancel"
        data-testid={`order-cancel-${orderNumber}`}
        disabled
      >
        Cancel
      </button>
    );
  }

  return (
    <div className="order-cancel-wrap">
      <button
        type="button"
        className="order-cancel"
        data-testid={`order-cancel-${orderNumber}`}
        disabled={pending}
        onClick={handleCancel}
      >
        {pending ? "Cancelling..." : "Cancel"}
      </button>
      {message ? (
        <p className="product-feedback is-error" role="alert">
          {message}
        </p>
      ) : null}
    </div>
  );
}
