"use client";

import { useState } from "react";
import Link from "next/link";
import {
  DEMO_PAYMENT_LABEL,
  clearSensitivePaymentFields,
  digitsOnly,
  formatExpiry,
  limitCardNumber,
  readPaymentInput,
  validatePayment,
} from "@/lib/payments/validate";

const EMPTY_PAYMENT = {
  cardholderName: "",
  cardNumber: "",
  expiry: "",
  cvv: "",
};

export default function CheckoutPaymentForm() {
  const [values, setValues] = useState(EMPTY_PAYMENT);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  function updateField(name, value) {
    let nextValue = value;
    if (name === "cardNumber") {
      nextValue = limitCardNumber(value);
    }
    if (name === "cvv") {
      nextValue = digitsOnly(value).slice(0, 3);
    }
    if (name === "expiry") {
      nextValue = formatExpiry(value);
    }
    setValues((current) => ({ ...current, [name]: nextValue }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setPending(true);
    setMessage("");

    const local = validatePayment(readPaymentInput(values));
    if (!local.ok) {
      setErrors(local.errors);
      setValues((current) => clearSensitivePaymentFields(current));
      setPending(false);
      return;
    }

    try {
      const response = await fetch("/api/v1/checkout/payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const payload = await response.json();

      if (!response.ok) {
        setErrors(payload?.error?.fields || {});
        setValues((current) => clearSensitivePaymentFields(current));
        setMessage(payload?.error?.message || "Check the demo payment fields and try again.");
        return;
      }

      setErrors({});
      setValues((current) => clearSensitivePaymentFields(current));
      setMessage(
        `Demo payment details are valid (${payload.data.mask}). No real money will be charged.`,
      );
    } catch {
      setValues((current) => clearSensitivePaymentFields(current));
      setMessage("Demo payment could not be checked.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      className="checkout-payment"
      onSubmit={handleSubmit}
      noValidate
      data-testid="checkout-payment"
    >
      <h2>Payment</h2>
      <p className="demo-payment-label" data-testid="demo-payment-label">
        {DEMO_PAYMENT_LABEL}
      </p>

      <div className="address-field">
        <label htmlFor="payment-cardholder">Cardholder name</label>
        <input
          id="payment-cardholder"
          name="cardholderName"
          data-testid="payment-cardholder"
          value={values.cardholderName}
          onChange={(event) => updateField("cardholderName", event.target.value)}
          autoComplete="cc-name"
        />
        {errors.cardholderName ? (
          <p className="field-error" role="alert">
            {errors.cardholderName}
          </p>
        ) : null}
      </div>

      <div className="address-field">
        <label htmlFor="payment-card-number">Card number</label>
        <input
          id="payment-card-number"
          name="cardNumber"
          data-testid="payment-card-number"
          inputMode="numeric"
          value={values.cardNumber}
          onChange={(event) => updateField("cardNumber", event.target.value)}
          autoComplete="cc-number"
        />
        {errors.cardNumber ? (
          <p className="field-error" role="alert">
            {errors.cardNumber}
          </p>
        ) : null}
      </div>

      <div className="address-field">
        <label htmlFor="payment-expiry">Expiry</label>
        <input
          id="payment-expiry"
          name="expiry"
          data-testid="payment-expiry"
          placeholder="MM/YY"
          inputMode="numeric"
          maxLength={5}
          value={values.expiry}
          onChange={(event) => updateField("expiry", event.target.value)}
          autoComplete="cc-exp"
        />
        {errors.expiry ? (
          <p className="field-error" role="alert">
            {errors.expiry}
          </p>
        ) : null}
      </div>

      <div className="address-field">
        <label htmlFor="payment-cvv">CVV</label>
        <input
          id="payment-cvv"
          name="cvv"
          data-testid="payment-cvv"
          inputMode="numeric"
          value={values.cvv}
          onChange={(event) => updateField("cvv", event.target.value)}
          autoComplete="cc-csc"
        />
        {errors.cvv ? (
          <p className="field-error" role="alert">
            {errors.cvv}
          </p>
        ) : null}
      </div>

      {message ? (
        <p className="product-feedback" role="status" data-testid="payment-message">
          {message}
        </p>
      ) : null}

      <div className="checkout-payment-actions">
        <button type="submit" data-testid="place-order" disabled={pending}>
          Place Order
        </button>
        <Link href="/cart" className="continue-shopping" data-testid="back-to-cart">
          Back to cart
        </Link>
      </div>
    </form>
  );
}
