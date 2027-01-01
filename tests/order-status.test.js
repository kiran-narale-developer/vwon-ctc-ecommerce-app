import assert from "node:assert/strict";
import test from "node:test";
import {
  cancelRefusalReason,
  displayPaymentStatus,
  formatShippingAddress,
  orderCanCancel,
} from "../lib/orders/status.js";

test("allows cancel for Pending, Confirmed, and Processing", () => {
  assert.equal(orderCanCancel("Pending"), true);
  assert.equal(orderCanCancel("Confirmed"), true);
  assert.equal(orderCanCancel("Processing"), true);
});

test("refuses cancel for shipped, delivered, cancelled, and failed orders", () => {
  assert.equal(orderCanCancel("Shipped"), false);
  assert.equal(orderCanCancel("Delivered"), false);
  assert.equal(orderCanCancel("Cancelled"), false);
  assert.equal(orderCanCancel("Failed"), false);
  assert.equal(
    cancelRefusalReason("Shipped"),
    "This order cannot be cancelled because it is Shipped.",
  );
});

test("labels simulated payment status and formats the shipping snapshot", () => {
  assert.equal(displayPaymentStatus("simulated_paid"), "Simulated paid");
  assert.equal(
    formatShippingAddress({
      recipientName: "Username1",
      line1: "Vwon CTC Lab",
      line2: "",
      city: "Navi Mumbai",
      stateRegion: "Maharashtra",
      postalCode: "410206",
      country: "India",
    }),
    "Username1, Vwon CTC Lab, Navi Mumbai, Maharashtra 410206, India",
  );
});
