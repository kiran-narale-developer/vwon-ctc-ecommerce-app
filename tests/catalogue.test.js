import assert from "node:assert/strict";
import test from "node:test";
import {
  availabilityFor,
  availabilityLabel,
  catalogueSeed,
  formatInr,
  toPublicProduct,
} from "../lib/products/catalogue.js";
import {
  applyCatalogueQuery,
  catalogueCategories,
  parseCatalogueQuery,
} from "../lib/products/discovery.js";

const publicProducts = catalogueSeed.map((product) =>
  toPublicProduct({
    id: product.sku,
    sku: product.sku,
    slug: product.slug,
    name: product.name,
    description: product.description,
    full_description: product.fullDescription,
    image_url: product.imageUrl,
    category: product.category,
    price_paise: product.pricePaise,
    stock_quantity: product.stockQuantity,
  }),
);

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

test("searches catalogue products by name or description", () => {
  const matches = applyCatalogueQuery(publicProducts, { q: "wireless mouse" });
  assert.equal(matches.length, 1);
  assert.equal(matches[0].sku, "VW-MOU-001");
});

test("filters catalogue products by category", () => {
  const matches = applyCatalogueQuery(publicProducts, { category: "Peripherals" });
  assert.deepEqual(
    matches.map((product) => product.sku).sort(),
    ["VW-KEY-001", "VW-MOU-001"],
  );
  assert.ok(catalogueCategories().includes("Peripherals"));
});

test("sorts catalogue products by price", () => {
  const matches = applyCatalogueQuery(publicProducts, { sort: "price_asc" });
  assert.equal(matches[0].sku, "VW-MOU-001");
  assert.equal(matches.at(-1).sku, "VW-LAP-001");
});

test("returns no products for an unmatched search", () => {
  const matches = applyCatalogueQuery(publicProducts, { q: "no-such-hardware" });
  assert.equal(matches.length, 0);
});

test("rejects unknown sort values", () => {
  assert.equal(parseCatalogueQuery({ sort: "price_sideways" }).invalidSort, true);
});
