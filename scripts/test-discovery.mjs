const baseUrl = process.env.AUTH_TEST_BASE_URL || "http://localhost:3000";

async function request(path, options = {}) {
  return fetch(`${baseUrl}${path}`, {
    redirect: "manual",
    ...options,
  });
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function cookieFrom(response) {
  return (
    response.headers.getSetCookie?.().map((item) => item.split(";")[0]).join("; ") ||
    response.headers.get("set-cookie")
  );
}

async function main() {
  const guestDetail = await request("/api/v1/products/vwon-wireless-mouse");
  assert(guestDetail.status === 401, `Guest detail API should return 401, got ${guestDetail.status}`);

  const login = await request("/api/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "Username1", password: "password1" }),
  });
  assert(login.status === 200, `Valid login should return 200, got ${login.status}`);
  const cookie = cookieFrom(login);
  assert(cookie, "Valid login should set a session cookie");

  const search = await request("/api/v1/products?q=wireless%20mouse", {
    headers: { cookie },
  });
  assert(search.status === 200, `Search should return 200, got ${search.status}`);
  const searchPayload = await search.json();
  assert(searchPayload.data.length === 1, `Search should return 1 product, got ${searchPayload.data.length}`);
  assert(searchPayload.data[0].sku === "VW-MOU-001", "Search should match the wireless mouse");

  const filtered = await request("/api/v1/products?category=Peripherals&sort=price_asc", {
    headers: { cookie },
  });
  const filteredPayload = await filtered.json();
  assert(filteredPayload.data.length === 2, "Peripherals filter should return two products");
  assert(filteredPayload.data[0].sku === "VW-MOU-001", "Price sort should list the mouse first");

  const empty = await request("/api/v1/products?q=no-such-hardware", {
    headers: { cookie },
  });
  const emptyPayload = await empty.json();
  assert(emptyPayload.data.length === 0, "Unmatched search should return no products");

  const invalidSort = await request("/api/v1/products?sort=price_sideways", {
    headers: { cookie },
  });
  assert(invalidSort.status === 400, `Invalid sort should return 400, got ${invalidSort.status}`);

  const detail = await request("/api/v1/products/vwon-wireless-mouse", {
    headers: { cookie },
  });
  assert(detail.status === 200, `Known slug should return 200, got ${detail.status}`);
  const detailPayload = await detail.json();
  assert(detailPayload.data.sku === "VW-MOU-001", "Detail API should return the mouse");
  assert(detailPayload.data.fullDescription, "Detail API should include the full description");

  const missing = await request("/api/v1/products/not-a-real-product", {
    headers: { cookie },
  });
  assert(missing.status === 404, `Unknown slug should return 404, got ${missing.status}`);

  const overStock = await request("/api/v1/cart/items", {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify({
      productId: detailPayload.data.id,
      quantity: detailPayload.data.stockQuantity + 1,
    }),
  });
  assert(overStock.status === 409, `Quantity above stock should return 409, got ${overStock.status}`);

  const detailPage = await request("/products/vwon-wireless-mouse", {
    headers: { cookie },
  });
  assert(detailPage.status === 200, "Signed-in student should open a product detail page");
  const detailHtml = await detailPage.text();
  assert(detailHtml.includes("VW-MOU-001"), "Detail page should show the SKU");
  assert(detailHtml.includes("Quantity"), "Detail page should show quantity selection");

  const missingPage = await request("/products/not-a-real-product", {
    headers: { cookie },
  });
  const missingHtml = await missingPage.text();
  assert(
    missingPage.status === 404 || missingHtml.includes("Page not found"),
    `Unknown product page should show not-found, got ${missingPage.status}`,
  );

  console.log("Discovery checks passed.");
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
