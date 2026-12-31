import { catalogueSeed } from "./catalogue.js";

export const SORT_OPTIONS = [
  { value: "name_asc", label: "Name A to Z" },
  { value: "name_desc", label: "Name Z to A" },
  { value: "price_asc", label: "Price low to high" },
  { value: "price_desc", label: "Price high to low" },
];

const SORT_VALUES = new Set(SORT_OPTIONS.map((option) => option.value));

export function catalogueCategories() {
  return [...new Set(catalogueSeed.map((product) => product.category))].sort();
}

export function parseCatalogueQuery(input = {}) {
  const q = typeof input.q === "string" ? input.q.trim().slice(0, 80) : "";
  const category =
    typeof input.category === "string" ? input.category.trim() : "";
  const sort = typeof input.sort === "string" ? input.sort.trim() : "";

  return {
    q,
    category,
    sort: SORT_VALUES.has(sort) ? sort : "",
    invalidSort: Boolean(sort) && !SORT_VALUES.has(sort),
  };
}

export function productMatchesSearch(product, q) {
  if (!q) {
    return true;
  }

  const needle = q.toLowerCase();
  return [product.name, product.description, product.fullDescription]
    .filter(Boolean)
    .some((value) => value.toLowerCase().includes(needle));
}

export function applyCatalogueQuery(products, query) {
  const parsed = parseCatalogueQuery(query);
  let result = products.filter((product) => {
    if (parsed.category && product.category !== parsed.category) {
      return false;
    }

    return productMatchesSearch(product, parsed.q);
  });

  if (parsed.sort === "name_asc") {
    result = [...result].sort((left, right) => left.name.localeCompare(right.name));
  } else if (parsed.sort === "name_desc") {
    result = [...result].sort((left, right) => right.name.localeCompare(left.name));
  } else if (parsed.sort === "price_asc") {
    result = [...result].sort((left, right) => left.pricePaise - right.pricePaise);
  } else if (parsed.sort === "price_desc") {
    result = [...result].sort((left, right) => right.pricePaise - left.pricePaise);
  }

  return result;
}
