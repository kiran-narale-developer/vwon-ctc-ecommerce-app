import { isKnownCountry } from "./countries.js";

const LIMITS = {
  recipientName: 80,
  line1: 120,
  line2: 120,
  city: 80,
  stateRegion: 80,
  postalCode: 20,
};

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function readAddressInput(body = {}) {
  return {
    recipientName: clean(body.recipientName),
    line1: clean(body.line1),
    line2: clean(body.line2),
    city: clean(body.city),
    stateRegion: clean(body.stateRegion),
    postalCode: clean(body.postalCode),
    country: clean(body.country),
    isDefault: Boolean(body.isDefault),
  };
}

export function validateAddress(input) {
  const errors = {};

  if (!input.recipientName) {
    errors.recipientName = "Recipient name is required.";
  } else if (input.recipientName.length > LIMITS.recipientName) {
    errors.recipientName = "Recipient name is too long.";
  }

  if (!input.line1) {
    errors.line1 = "Address line 1 is required.";
  } else if (input.line1.length > LIMITS.line1) {
    errors.line1 = "Address line 1 is too long.";
  }

  if (input.line2.length > LIMITS.line2) {
    errors.line2 = "Address line 2 is too long.";
  }

  if (!input.city) {
    errors.city = "City is required.";
  } else if (input.city.length > LIMITS.city) {
    errors.city = "City is too long.";
  }

  if (!input.stateRegion) {
    errors.stateRegion = "State or region is required.";
  } else if (input.stateRegion.length > LIMITS.stateRegion) {
    errors.stateRegion = "State or region is too long.";
  }

  if (!input.postalCode) {
    errors.postalCode = "Postal code is required.";
  } else if (input.postalCode.length > LIMITS.postalCode) {
    errors.postalCode = "Postal code is too long.";
  }

  if (!input.country) {
    errors.country = "Country is required.";
  } else if (!isKnownCountry(input.country)) {
    errors.country = "Choose a country from the list.";
  }

  return {
    ok: Object.keys(errors).length === 0,
    errors,
  };
}

export function toAddressRow(customerId, input) {
  return {
    customer_id: customerId,
    recipient_name: input.recipientName,
    line1: input.line1,
    line2: input.line2 || null,
    city: input.city,
    state_region: input.stateRegion,
    postal_code: input.postalCode,
    country: input.country,
    is_default: Boolean(input.isDefault),
  };
}

export function fromAddressRow(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    recipientName: row.recipient_name,
    line1: row.line1,
    line2: row.line2 || "",
    city: row.city,
    stateRegion: row.state_region,
    postalCode: row.postal_code,
    country: row.country,
    isDefault: Boolean(row.is_default),
  };
}
