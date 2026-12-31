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
  const guestApi = await request("/api/v1/products");
  assert(guestApi.status === 401, `Guest product API should return 401, got ${guestApi.status}`);

  const guestPage = await request("/products");
  assert(
    guestPage.status === 307 || guestPage.status === 302,
    `Guest /products should redirect, got ${guestPage.status}`,
  );

  const login = await request("/api/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "Username1", password: "password1" }),
  });
  assert(login.status === 200, `Valid login should return 200, got ${login.status}`);
  const cookie = cookieFrom(login);
  assert(cookie, "Valid login should set a session cookie");

  const list = await request("/api/v1/products", { headers: { cookie } });
  assert(list.status === 200, `Signed-in product API should return 200, got ${list.status}`);
  const payload = await list.json();
  assert(Array.isArray(payload.data), "Product API should return a data array");
  assert(payload.data.length === 9, `Expected 9 products, got ${payload.data.length}`);
  assert(
    payload.data.every((product) => product.isActive !== false),
    "Student catalogue should not include inactive products",
  );

  const outOfStock = payload.data.find((product) => product.sku === "VW-SSD-001");
  assert(outOfStock, "Seeded SSD should be listed");
  assert(outOfStock.availability === "out_of_stock", "SSD should be out of stock");
  assert(typeof outOfStock.pricePaise === "number", "Price must come from the API");

  const blocked = await request("/api/v1/cart/items", {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify({ productId: outOfStock.id, pricePaise: 1 }),
  });
  assert(blocked.status === 409, `Out-of-stock add should return 409, got ${blocked.status}`);

  const inStock = payload.data.find((product) => product.sku === "VW-MOU-001");
  const added = await request("/api/v1/cart/items", {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify({ productId: inStock.id, pricePaise: 1 }),
  });
  assert(added.status === 200, `In-stock add should return 200, got ${added.status}`);

  const page = await request("/products", { headers: { cookie } });
  assert(page.status === 200, "Signed-in student should open /products");
  const html = await page.text();
  assert(html.includes("Vwon Study Laptop 14"), "Listing should include the laptop");
  assert(html.includes("Add to Cart"), "Listing should include Add to Cart");

  console.log("Product checks passed.");
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
