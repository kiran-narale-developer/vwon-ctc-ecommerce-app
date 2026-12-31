import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateCartTotals,
  cartItemCount,
  roundHalfUpDivide,
} from "../lib/pricing/totals.js";

test("charges shipping below the free-shipping threshold", () => {
  const totals = calculateCartTotals([
    { unitPricePaise: 79900, quantity: 1 },
  ]);
  assert.equal(totals.subtotalPaise, 79900);
  assert.equal(totals.discountPaise, 0);
  assert.equal(totals.shippingPaise, 9900);
  assert.equal(totals.taxPaise, 14382);
  assert.equal(totals.totalPaise, 79900 + 14382 + 9900);
});

test("waives shipping at the free-shipping threshold", () => {
  const totals = calculateCartTotals([
    { unitPricePaise: 200000, quantity: 1 },
  ]);
  assert.equal(totals.shippingPaise, 0);
});

test("rounds tax half-up to the nearest paise", () => {
  assert.equal(roundHalfUpDivide(18, 100), 0);
  assert.equal(roundHalfUpDivide(50, 100), 1);
  const totals = calculateCartTotals([
    { unitPricePaise: 1, quantity: 1 },
  ]);
  assert.equal(totals.taxPaise, 0);
});

test("returns zero totals for an empty cart", () => {
  const totals = calculateCartTotals([]);
  assert.deepEqual(totals, {
    subtotalPaise: 0,
    discountPaise: 0,
    shippingPaise: 0,
    taxPaise: 0,
    totalPaise: 0,
  });
});

test("counts cart quantities rather than lines", () => {
  assert.equal(
    cartItemCount([
      { quantity: 2 },
      { quantity: 3 },
    ]),
    5,
  );
});
