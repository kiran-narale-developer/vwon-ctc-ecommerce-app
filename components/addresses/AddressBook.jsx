"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import AddressFields from "@/components/addresses/AddressFields";

const EMPTY_ADDRESS = {
  recipientName: "",
  line1: "",
  line2: "",
  city: "",
  stateRegion: "",
  postalCode: "",
  country: "",
  isDefault: false,
};

function formatAddress(address) {
  return [
    address.recipientName,
    address.line1,
    address.line2,
    `${address.city}, ${address.stateRegion} ${address.postalCode}`,
    address.country,
  ]
    .filter(Boolean)
    .join(", ");
}

export default function AddressBook({ initialAddresses }) {
  const router = useRouter();
  const [addresses, setAddresses] = useState(initialAddresses);
  const [editingId, setEditingId] = useState(null);
  const [values, setValues] = useState(EMPTY_ADDRESS);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  function updateField(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  function startCreate() {
    setEditingId(null);
    setValues(EMPTY_ADDRESS);
    setErrors({});
    setMessage("");
  }

  function startEdit(address) {
    setEditingId(address.id);
    setValues({
      recipientName: address.recipientName,
      line1: address.line1,
      line2: address.line2,
      city: address.city,
      stateRegion: address.stateRegion,
      postalCode: address.postalCode,
      country: address.country,
      isDefault: address.isDefault,
    });
    setErrors({});
    setMessage("");
  }

  async function refreshAddresses() {
    const response = await fetch("/api/v1/addresses");
    const payload = await response.json().catch(() => null);
    if (response.ok) {
      setAddresses(payload.data || []);
    }
    router.refresh();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setPending(true);
    setErrors({});
    setMessage("");

    try {
      const response = await fetch(
        editingId ? `/api/v1/addresses/${editingId}` : "/api/v1/addresses",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        },
      );
      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        setErrors(payload?.error?.fields || {});
        setMessage(payload?.error?.message || "The address could not be saved.");
        return;
      }

      const savedMessage = editingId ? "Address updated." : "Address saved.";
      startCreate();
      setMessage(savedMessage);
      await refreshAddresses();
    } catch {
      setMessage("The address could not be saved.");
    } finally {
      setPending(false);
    }
  }

  async function chooseAddress(addressId) {
    setPending(true);
    setMessage("");
    try {
      const response = await fetch(`/api/v1/addresses/${addressId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ choose: true }),
      });
      if (!response.ok) {
        setMessage("The address could not be chosen.");
        return;
      }
      await refreshAddresses();
    } catch {
      setMessage("The address could not be chosen.");
    } finally {
      setPending(false);
    }
  }

  async function removeAddress(addressId) {
    setPending(true);
    setMessage("");
    try {
      const response = await fetch(`/api/v1/addresses/${addressId}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        setMessage("The address could not be deleted.");
        return;
      }
      if (editingId === addressId) {
        startCreate();
      }
      await refreshAddresses();
    } catch {
      setMessage("The address could not be deleted.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="address-book">
      <section className="address-list-panel">
        <h2>Saved addresses</h2>
        {addresses.length === 0 ? (
          <p data-testid="address-empty">No saved addresses yet.</p>
        ) : (
          <ul className="address-list" data-testid="address-list">
            {addresses.map((address) => (
              <li key={address.id} data-testid={`address-card-${address.id}`}>
                <p>{formatAddress(address)}</p>
                {address.isDefault ? (
                  <p className="address-default" data-testid={`address-default-${address.id}`}>
                    Default address
                  </p>
                ) : null}
                <div className="address-actions">
                  <button
                    type="button"
                    data-testid={`address-choose-${address.id}`}
                    onClick={() => chooseAddress(address.id)}
                    disabled={pending || address.isDefault}
                  >
                    Choose
                  </button>
                  <button
                    type="button"
                    data-testid={`address-edit-${address.id}`}
                    onClick={() => startEdit(address)}
                    disabled={pending}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    data-testid={`address-delete-${address.id}`}
                    onClick={() => removeAddress(address.id)}
                    disabled={pending}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="address-form-panel">
        <h2>{editingId ? "Edit address" : "Add address"}</h2>
        <form onSubmit={handleSubmit} noValidate>
          <AddressFields
            values={values}
            errors={errors}
            onChange={updateField}
            idPrefix="address"
          />
          <label className="address-default-toggle">
            <input
              type="checkbox"
              name="isDefault"
              checked={values.isDefault}
              data-testid="address-isDefault"
              onChange={(event) => updateField("isDefault", event.target.checked)}
            />
            Use as default address
          </label>
          <div className="address-form-actions">
            <button type="submit" data-testid="address-save" disabled={pending}>
              {editingId ? "Save changes" : "Save address"}
            </button>
            {editingId ? (
              <button type="button" onClick={startCreate} disabled={pending}>
                Cancel
              </button>
            ) : null}
          </div>
        </form>
        {message ? (
          <p className="product-feedback" role="status" data-testid="address-message">
            {message}
          </p>
        ) : null}
      </section>
    </div>
  );
}
