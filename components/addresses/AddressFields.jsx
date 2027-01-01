"use client";

import CountryCombobox from "@/components/addresses/CountryCombobox";

const FIELDS = [
  { name: "recipientName", label: "Recipient name", autoComplete: "name" },
  { name: "line1", label: "Address line 1", autoComplete: "address-line1" },
  { name: "line2", label: "Address line 2 (optional)", autoComplete: "address-line2" },
  { name: "city", label: "City", autoComplete: "address-level2" },
  { name: "stateRegion", label: "State or region", autoComplete: "address-level1" },
  { name: "postalCode", label: "Postal code", autoComplete: "postal-code" },
];

export default function AddressFields({
  values,
  errors,
  onChange,
  idPrefix = "address",
  showLine2 = true,
}) {
  const fields = showLine2 ? FIELDS : FIELDS.filter((field) => field.name !== "line2");

  return (
    <div className="address-fields">
      {fields.map((field) => {
        const fieldId = `${idPrefix}-${field.name}`;
        const error = errors?.[field.name];
        return (
          <div className="address-field" key={field.name}>
            <label htmlFor={fieldId}>{field.label}</label>
            <input
              id={fieldId}
              name={field.name}
              value={values[field.name]}
              autoComplete={field.autoComplete}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${fieldId}-error` : undefined}
              data-testid={`${idPrefix}-${field.name}`}
              onChange={(event) => onChange(field.name, event.target.value)}
            />
            {error ? (
              <p id={`${fieldId}-error`} className="field-error" role="alert">
                {error}
              </p>
            ) : null}
          </div>
        );
      })}
      <CountryCombobox
        id={`${idPrefix}-country`}
        value={values.country}
        error={errors?.country}
        testId={`${idPrefix}-country`}
        onChange={(country) => onChange("country", country)}
      />
    </div>
  );
}
