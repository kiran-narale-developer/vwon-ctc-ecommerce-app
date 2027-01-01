import assert from "node:assert/strict";
import test from "node:test";
import {
  DEMO_CARD_NUMBER,
  clearSensitivePaymentFields,
  displayPaymentMask,
  formatExpiry,
  limitCardNumber,
  readPaymentInput,
  validatePayment,
} from "../lib/payments/validate.js";

const now = new Date("2026-12-31T00:00:00.000Z");

test("keeps only 16 card digits", () => {
  assert.equal(limitCardNumber("4111-1111-1111-1111-999"), "4111111111111111");
  assert.equal(limitCardNumber("4111111111111111"), DEMO_CARD_NUMBER);
});

test("formats four expiry digits as MM/YY", () => {
  assert.equal(formatExpiry("1230"), "12/30");
  assert.equal(formatExpiry("12/30"), "12/30");
  assert.equal(formatExpiry("12"), "12");
});

test("accepts the dummy card with a future expiry", () => {
  const result = validatePayment(
    readPaymentInput({
      cardholderName: "Username1",
      cardNumber: "4111 1111 1111 1111",
      expiry: "1230",
      cvv: "123",
    }),
    now,
  );
  assert.equal(result.ok, true);
  assert.equal(result.mask, "demo-card-****1111");
  assert.equal(readPaymentInput({ expiry: "1230" }).expiry, "12/30");
});

test("rejects missing payment fields", () => {
  const result = validatePayment(readPaymentInput({}), now);
  assert.equal(result.ok, false);
  assert.equal(result.errors.cardholderName, "Cardholder name is required.");
  assert.equal(result.errors.cardNumber, "Card number is required.");
  assert.equal(result.errors.expiry, "Expiry is required.");
  assert.equal(result.errors.cvv, "CVV is required.");
});

test("rejects an expired card and a short CVV", () => {
  const result = validatePayment(
    readPaymentInput({
      cardholderName: "Username1",
      cardNumber: DEMO_CARD_NUMBER,
      expiry: "11/26",
      cvv: "12",
    }),
    now,
  );
  assert.equal(result.ok, false);
  assert.equal(result.errors.expiry, "Enter a future expiry as MM/YY.");
  assert.equal(result.errors.cvv, "CVV must be 3 digits.");
});

test("shows the masked card without the demo-card prefix", () => {
  assert.equal(displayPaymentMask("demo-card-****1111"), "****1111");
  assert.equal(displayPaymentMask("****1111"), "****1111");
});

test("clears card number and CVV in the sensitive-field helper", () => {
  const cleared = clearSensitivePaymentFields({
    cardholderName: "Username1",
    cardNumber: DEMO_CARD_NUMBER,
    expiry: "12/30",
    cvv: "123",
  });
  assert.equal(cleared.cardNumber, "");
  assert.equal(cleared.cvv, "");
  assert.equal(cleared.cardholderName, "Username1");
  assert.equal(cleared.expiry, "12/30");
});
