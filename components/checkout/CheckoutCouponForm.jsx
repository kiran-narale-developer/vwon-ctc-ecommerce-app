"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  COUPON_INVALID_MESSAGE,
  COUPON_SUCCESS_MESSAGE,
} from "@/lib/coupons/normalize";

export default function CheckoutCouponForm({ appliedCode }) {
  const router = useRouter();
  const [code, setCode] = useState(appliedCode || "");
  const [message, setMessage] = useState(
    appliedCode ? COUPON_SUCCESS_MESSAGE : "",
  );
  const [isError, setIsError] = useState(false);
  const [pending, setPending] = useState(false);

  async function applyCoupon(event) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setIsError(false);

    try {
      const response = await fetch("/api/v1/coupons/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const payload = await response.json();

      if (!response.ok) {
        setIsError(true);
        setMessage(payload.error?.message || COUPON_INVALID_MESSAGE);
        router.refresh();
        return;
      }

      setMessage(COUPON_SUCCESS_MESSAGE);
      setCode(payload.data?.couponCode || code);
      router.refresh();
    } catch {
      setIsError(true);
      setMessage(COUPON_INVALID_MESSAGE);
    } finally {
      setPending(false);
    }
  }

  async function removeCoupon() {
    setPending(true);
    setMessage("");
    setIsError(false);

    try {
      const response = await fetch("/api/v1/coupons", { method: "DELETE" });
      if (!response.ok) {
        setIsError(true);
        setMessage("The coupon could not be removed.");
        return;
      }

      setCode("");
      router.refresh();
    } catch {
      setIsError(true);
      setMessage("The coupon could not be removed.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="checkout-coupon" onSubmit={applyCoupon} data-testid="checkout-coupon">
      <label htmlFor="coupon-code">Coupon code</label>
      <div className="coupon-controls">
        <input
          id="coupon-code"
          name="couponCode"
          data-testid="coupon-code"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          autoComplete="off"
        />
        <button type="submit" data-testid="apply-coupon" disabled={pending}>
          Apply Coupon
        </button>
      </div>
      {appliedCode ? (
        <button
          type="button"
          className="remove-coupon"
          data-testid="remove-coupon"
          onClick={removeCoupon}
          disabled={pending}
        >
          Remove coupon
        </button>
      ) : null}
      {message ? (
        <p
          className={isError ? "product-feedback is-error" : "product-feedback"}
          data-testid="coupon-feedback"
          role={isError ? "alert" : "status"}
        >
          {message}
        </p>
      ) : null}
    </form>
  );
}
