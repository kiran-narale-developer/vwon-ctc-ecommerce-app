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

async function login(username, password) {
  const response = await request("/api/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  assert(response.status === 200, `${username} login should return 200`);
  const cookie = cookieFrom(response);
  assert(cookie, `${username} login should set a session cookie`);
  return cookie;
}

async function main() {
  const guestCart = await request("/api/v1/cart");
  assert(guestCart.status === 401, `Guest cart API should return 401, got ${guestCart.status}`);

  const guestPage = await request("/cart");
  assert(
    guestPage.status === 307 || guestPage.status === 302,
    `Guest /cart should redirect, got ${guestPage.status}`,
  );

  const cookie1 = await login("Username1", "password1");
  const products = await request("/api/v1/products", { headers: { cookie: cookie1 } });
  const productPayload = await products.json();
  const mouse = productPayload.data.find((product) => product.sku === "VW-MOU-001");
  const ssd = productPayload.data.find((product) => product.sku === "VW-SSD-001");
  assert(mouse && ssd, "Seeded mouse and SSD should be listed");

  const current = await request("/api/v1/cart", { headers: { cookie: cookie1 } });
  const currentPayload = await current.json();
  for (const item of currentPayload.data.items) {
    await request(`/api/v1/cart/items/${item.productId}`, {
      method: "DELETE",
      headers: { cookie: cookie1 },
    });
  }

  const empty = await request("/api/v1/cart", { headers: { cookie: cookie1 } });
  const emptyPayload = await empty.json();
  assert(emptyPayload.data.items.length === 0, "Cart should start empty for this check");
  assert(emptyPayload.data.totalPaise === 0, "Empty cart total should be 0");

  const emptyPage = await request("/cart", { headers: { cookie: cookie1 } });
  const emptyHtml = await emptyPage.text();
  assert(
    emptyHtml.includes("There is nothing to checkout. Add a product"),
    "Empty cart page should show the empty-state message",
  );

  const blocked = await request("/api/v1/cart/items", {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: cookie1 },
    body: JSON.stringify({ productId: ssd.id, quantity: 1 }),
  });
  assert(blocked.status === 409, `Out-of-stock add should return 409, got ${blocked.status}`);

  const firstAdd = await request("/api/v1/cart/items", {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: cookie1 },
    body: JSON.stringify({ productId: mouse.id, quantity: 1, pricePaise: 1 }),
  });
  assert(firstAdd.status === 200, `First add should return 200, got ${firstAdd.status}`);

  const secondAdd = await request("/api/v1/cart/items", {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: cookie1 },
    body: JSON.stringify({ productId: mouse.id, quantity: 1 }),
  });
  const secondPayload = await secondAdd.json();
  assert(secondPayload.data.cart.items.length === 1, "Duplicate add should keep one cart line");
  assert(secondPayload.data.cart.items[0].quantity === 2, "Duplicate add should increase quantity");
  assert(
    secondPayload.data.cart.subtotalPaise === mouse.pricePaise * 2,
    "Subtotal must use the server price",
  );

  const overStock = await request(`/api/v1/cart/items/${mouse.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", cookie: cookie1 },
    body: JSON.stringify({ quantity: mouse.stockQuantity + 1 }),
  });
  assert(overStock.status === 409, `Quantity above stock should return 409, got ${overStock.status}`);

  const updated = await request(`/api/v1/cart/items/${mouse.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", cookie: cookie1 },
    body: JSON.stringify({ quantity: 3 }),
  });
  const updatedPayload = await updated.json();
  assert(updatedPayload.data.items[0].quantity === 3, "PATCH should set quantity to 3");

  const cookie2 = await login("Username2", "password2");
  const otherCart = await request("/api/v1/cart", { headers: { cookie: cookie2 } });
  const otherPayload = await otherCart.json();
  for (const item of otherPayload.data.items) {
    await request(`/api/v1/cart/items/${item.productId}`, {
      method: "DELETE",
      headers: { cookie: cookie2 },
    });
  }

  const clearedOtherCart = await request("/api/v1/cart", { headers: { cookie: cookie2 } });
  const clearedOtherPayload = await clearedOtherCart.json();
  assert(
    clearedOtherPayload.data.items.length === 0,
    "Username2 cart should be empty before the ownership check",
  );
  assert(
    !clearedOtherPayload.data.items.some((item) => item.productId === mouse.id && item.quantity === 3),
    "Username2 must not see Username1 cart lines",
  );

  const stolenUpdate = await request(`/api/v1/cart/items/${mouse.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", cookie: cookie2 },
    body: JSON.stringify({ quantity: 1 }),
  });
  assert(
    stolenUpdate.status === 404,
    `Username2 must not update Username1 cart items, got ${stolenUpdate.status}`,
  );

  const persisted = await request("/api/v1/cart", { headers: { cookie: cookie1 } });
  const persistedPayload = await persisted.json();
  assert(persistedPayload.data.items[0].quantity === 3, "Cart should persist for the same student");

  const cartPage = await request("/cart", { headers: { cookie: cookie1 } });
  const cartHtml = await cartPage.text();
  assert(cartHtml.includes("Vwon Wireless Mouse"), "Cart page should show the mouse");
  assert(cartHtml.includes("Grand total"), "Cart page should show the grand total");

  const removed = await request(`/api/v1/cart/items/${mouse.id}`, {
    method: "DELETE",
    headers: { cookie: cookie1 },
  });
  const removedPayload = await removed.json();
  assert(removedPayload.data.items.length === 0, "Remove should empty the cart line");

  console.log("Cart checks passed.");
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
