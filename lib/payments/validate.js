export const DEMO_CARD_NUMBER = "4111111111111111";
export const DEMO_PAYMENT_LABEL = "Demo payment — no real money will be charged";
export const DEMO_CARD_MASK = "demo-card-****1111";

export function digitsOnly(value) {
  return String(value || "").replace(/\D/g, "");
}

export function limitCardNumber(value) {
  return digitsOnly(value).slice(0, 16);
}

export function formatExpiry(value) {
  const digits = digitsOnly(value).slice(0, 4);
  if (digits.length <= 2) {
    return digits;
  }
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function maskDemoCard(cardNumber) {
  const digits = digitsOnly(cardNumber);
  if (digits.length < 4) {
    return "demo-card-****";
  }
  return `demo-card-****${digits.slice(-4)}`;
}

export function displayPaymentMask(mask) {
  const value = String(mask || "").trim();
  if (!value) {
    return "****";
  }
  return value.replace(/^demo-card-/, "");
}

function parseExpiry(value) {
  const formatted = formatExpiry(value);
  const match = formatted.match(/^(\d{2})\/(\d{2})$/);
  if (!match) {
    return null;
  }

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) {
    return null;
  }

  return { month, year };
}

export function expiryIsFuture(value, now = new Date()) {
  const expiry = parseExpiry(value);
  if (!expiry) {
    return false;
  }

  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  return (
    expiry.year > currentYear ||
    (expiry.year === currentYear && expiry.month >= currentMonth)
  );
}

export function readPaymentInput(body = {}) {
  return {
    cardholderName: String(body.cardholderName || "").trim(),
    cardNumber: limitCardNumber(body.cardNumber),
    expiry: formatExpiry(body.expiry),
    cvv: digitsOnly(body.cvv).slice(0, 3),
  };
}

export function validatePayment(input, now = new Date()) {
  const errors = {};

  if (!input.cardholderName) {
    errors.cardholderName = "Cardholder name is required.";
  }

  if (!input.cardNumber) {
    errors.cardNumber = "Card number is required.";
  } else if (input.cardNumber.length !== 16) {
    errors.cardNumber = "Card number must be 16 digits.";
  } else if (input.cardNumber !== DEMO_CARD_NUMBER) {
    errors.cardNumber = "Use the demo card 4111111111111111.";
  }

  if (!input.expiry) {
    errors.expiry = "Expiry is required.";
  } else if (!expiryIsFuture(input.expiry, now)) {
    errors.expiry = "Enter a future expiry as MM/YY.";
  }

  if (!input.cvv) {
    errors.cvv = "CVV is required.";
  } else if (input.cvv.length !== 3) {
    errors.cvv = "CVV must be 3 digits.";
  }

  return {
    ok: Object.keys(errors).length === 0,
    errors,
    mask: Object.keys(errors).length === 0 ? maskDemoCard(input.cardNumber) : null,
  };
}

export function clearSensitivePaymentFields(values) {
  return {
    ...values,
    cardNumber: "",
    cvv: "",
  };
}
