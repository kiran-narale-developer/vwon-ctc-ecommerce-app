import assert from "node:assert/strict";
import test from "node:test";
import { filterCountries, isKnownCountry } from "../lib/addresses/countries.js";
import { readAddressInput, validateAddress } from "../lib/addresses/validate.js";

test("requires the shipping address fields", () => {
  const result = validateAddress(readAddressInput({}));
  assert.equal(result.ok, false);
  assert.equal(result.errors.recipientName, "Recipient name is required.");
  assert.equal(result.errors.line1, "Address line 1 is required.");
  assert.equal(result.errors.city, "City is required.");
  assert.equal(result.errors.stateRegion, "State or region is required.");
  assert.equal(result.errors.postalCode, "Postal code is required.");
  assert.equal(result.errors.country, "Country is required.");
});

test("accepts a complete Indian training address", () => {
  const result = validateAddress(
    readAddressInput({
      recipientName: "Username1",
      line1: "Vwon CTC Lab",
      line2: "Panvel",
      city: "Navi Mumbai",
      stateRegion: "Maharashtra",
      postalCode: "410206",
      country: "India",
    }),
  );
  assert.equal(result.ok, true);
});

test("rejects a country that is not on the list", () => {
  const result = validateAddress(
    readAddressInput({
      recipientName: "Username1",
      line1: "Vwon CTC Lab",
      city: "Navi Mumbai",
      stateRegion: "Maharashtra",
      postalCode: "410206",
      country: "Narnia",
    }),
  );
  assert.equal(result.ok, false);
  assert.equal(result.errors.country, "Choose a country from the list.");
});

test("filters countries as the student types", () => {
  assert.deepEqual(filterCountries("ind"), ["India", "Indonesia"]);
  assert.equal(isKnownCountry("India"), true);
  assert.equal(isKnownCountry("Narnia"), false);
});
