import assert from "node:assert/strict";
import test from "node:test";
import {
  availabilityFor,
  availabilityLabel,
  catalogueSeed,
  formatInr,
} from "../lib/products/catalogue.js";

test("seeds exactly nine catalogue products", () => {
  assert.equal(catalogueSeed.length, 9);
  assert.equal(new Set(catalogueSeed.map((product) => product.sku)).size, 9);
});

test("uses local product photo paths", () => {
  for (const product of catalogueSeed) {
    assert.match(product.imageUrl, /^\/images\/products\/[a-z]+\.jpg$/);
  }
});

test("includes one out-of-stock training product", () => {
  const outOfStock = catalogueSeed.filter(
    (product) => product.stockQuantity === 0,
  );
  assert.equal(outOfStock.length, 1);
  assert.equal(outOfStock[0].sku, "VW-SSD-001");
});

test("maps stock quantities to availability labels", () => {
  assert.equal(availabilityFor(0), "out_of_stock");
  assert.equal(availabilityFor(3), "low_stock");
  assert.equal(availabilityFor(8), "in_stock");
  assert.equal(availabilityLabel("out_of_stock"), "Out of stock");
});

test("formats paise as Indian rupees", () => {
  assert.match(formatInr(4599900), /45,999/);
});
