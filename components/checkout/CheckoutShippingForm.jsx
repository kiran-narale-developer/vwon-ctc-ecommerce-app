"use client";

import { useState } from "react";
import AddressFields from "@/components/addresses/AddressFields";

const EMPTY_SHIPPING = {
  recipientName: "",
  line1: "",
  line2: "",
  city: "",
  stateRegion: "",
  postalCode: "",
  country: "",
};

function formatAddress(address) {
  return [
    address.recipientName,
    address.line1,
    `${address.city}, ${address.stateRegion} ${address.postalCode}`,
    address.country,
  ]
    .filter(Boolean)
    .join(", ");
}

export default function CheckoutShippingForm({
  addresses,
  initialShipping,
}) {
  const defaultAddress = addresses.find((address) => address.isDefault) || addresses[0];
  const [selectedId, setSelectedId] = useState(
    initialShipping?.addressId || defaultAddress?.id || "new",
  );
  const [values, setValues] = useState(
    initialShipping
      ? {
          recipientName: initialShipping.recipientName,
          line1: initialShipping.line1,
          line2: initialShipping.line2,
          city: initialShipping.city,
          stateRegion: initialShipping.stateRegion,
          postalCode: initialShipping.postalCode,
          country: initialShipping.country,
        }
      : defaultAddress
        ? {
            recipientName: defaultAddress.recipientName,
            line1: defaultAddress.line1,
            line2: defaultAddress.line2,
            city: defaultAddress.city,
            stateRegion: defaultAddress.stateRegion,
            postalCode: defaultAddress.postalCode,
            country: defaultAddress.country,
          }
        : EMPTY_SHIPPING,
  );
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [savedShipping, setSavedShipping] = useState(initialShipping);
  const [pending, setPending] = useState(false);

  function updateField(name, value) {
    setSelectedId("new");
    setValues((current) => ({ ...current, [name]: value }));
  }

  function chooseSavedAddress(address) {
    setSelectedId(address.id);
    setValues({
      recipientName: address.recipientName,
      line1: address.line1,
      line2: address.line2,
      city: address.city,
      stateRegion: address.stateRegion,
      postalCode: address.postalCode,
      country: address.country,
    });
    setErrors({});
    setMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setPending(true);
    setErrors({});
    setMessage("");

    const body =
      selectedId !== "new" ? { addressId: selectedId } : { ...values, line2: "" };

    try {
      const response = await fetch("/api/v1/checkout/shipping", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        setErrors(payload?.error?.fields || {});
        setMessage(payload?.error?.message || "Shipping details could not be saved.");
        return;
      }

      setSavedShipping(payload.data);
      setMessage("Shipping details saved.");
    } catch {
      setMessage("Shipping details could not be saved.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="checkout-shipping" onSubmit={handleSubmit} noValidate>
      <h2>Shipping details</h2>
      {addresses.length > 0 ? (
        <fieldset className="saved-address-picker">
          <legend>Saved addresses</legend>
          {addresses.map((address) => (
            <label key={address.id} className="saved-address-option">
              <input
                type="radio"
                name="savedAddress"
                value={address.id}
                checked={selectedId === address.id}
                data-testid={`checkout-address-${address.id}`}
                onChange={() => chooseSavedAddress(address)}
              />
              <span>{formatAddress(address)}</span>
            </label>
          ))}
          <label className="saved-address-option">
            <input
              type="radio"
              name="savedAddress"
              value="new"
              checked={selectedId === "new"}
              data-testid="checkout-address-new"
              onChange={() => {
                setSelectedId("new");
                setValues(EMPTY_SHIPPING);
              }}
            />
            <span>Enter a new address</span>
          </label>
        </fieldset>
      ) : null}

      <AddressFields
        values={values}
        errors={errors}
        onChange={updateField}
        idPrefix="checkout"
        showLine2={false}
      />

      <button type="submit" data-testid="checkout-save-shipping" disabled={pending}>
        Save shipping details
      </button>

      {savedShipping ? (
        <p data-testid="checkout-shipping-summary">
          Deliver to {formatAddress(savedShipping)}
        </p>
      ) : null}
      {message ? (
        <p className="product-feedback" role="status" data-testid="checkout-shipping-message">
          {message}
        </p>
      ) : null}
    </form>
  );
}
