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

async function clearCart(cookie) {
  const current = await request("/api/v1/cart", { headers: { cookie } });
  const payload = await current.json();
  for (const item of payload.data.items) {
    await request(`/api/v1/cart/items/${item.productId}`, {
      method: "DELETE",
      headers: { cookie },
    });
  }
  await request("/api/v1/coupons", {
    method: "DELETE",
    headers: { cookie },
  });
}

async function applyCoupon(cookie, body) {
  return request("/api/v1/coupons/apply", {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify(body),
  });
}

async function main() {
  const guest = await applyCoupon("", { code: "vwonctc" });
  assert(guest.status === 401, `Guest coupon apply should return 401, got ${guest.status}`);

  const cookie1 = await login("Username1", "password1");
  const products = await request("/api/v1/products", { headers: { cookie: cookie1 } });
  const productPayload = await products.json();
  const mouse = productPayload.data.find((product) => product.sku === "VW-MOU-001");
  assert(mouse, "Seeded mouse should be listed");

  await clearCart(cookie1);

  const added = await request("/api/v1/cart/items", {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: cookie1 },
    body: JSON.stringify({ productId: mouse.id, quantity: 1 }),
  });
  assert(added.status === 200, `Add mouse should return 200, got ${added.status}`);

  const invalid = await applyCoupon(cookie1, { code: "NOTREAL" });
  const invalidPayload = await invalid.json();
  assert(invalid.status === 400, `Invalid coupon should return 400, got ${invalid.status}`);
  assert(
    invalidPayload.error.message === "OOPS that is not the correct coupon code….",
    "Invalid coupon should use the training error message",
  );

  const applied = await applyCoupon(cookie1, {
    code: " vwonctc ",
    discountPaise: 1,
  });
  const appliedPayload = await applied.json();
  assert(applied.status === 200, `Valid coupon should return 200, got ${applied.status}`);
  assert(appliedPayload.data.couponCode === "VWONCTC", "Applied coupon code should be VWONCTC");
  assert(
    appliedPayload.data.discountPaise === Math.floor((mouse.pricePaise * 10 + 50) / 100),
    "Discount must be calculated on the server",
  );
  assert(
    appliedPayload.data.discountPaise !== 1,
    "Client-supplied discount amounts must be ignored",
  );

  const stacked = await applyCoupon(cookie1, { code: "VWONCTC" });
  assert(stacked.status === 409, `Second apply should return 409, got ${stacked.status}`);

  const increased = await request(`/api/v1/cart/items/${mouse.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", cookie: cookie1 },
    body: JSON.stringify({ quantity: 2 }),
  });
  const increasedPayload = await increased.json();
  assert(
    increasedPayload.data.discountPaise ===
      Math.floor((mouse.pricePaise * 2 * 10 + 50) / 100),
    "Cart changes must recalculate the coupon discount",
  );

  const checkoutPage = await request("/checkout", { headers: { cookie: cookie1 } });
  const checkoutHtml = await checkoutPage.text();
  assert(checkoutHtml.includes("Apply Coupon"), "Checkout should show Apply Coupon");
  assert(checkoutHtml.includes("coupon-code"), "Checkout should show the coupon textbox");

  const cookie2 = await login("Username2", "password2");
  await clearCart(cookie2);
  const otherCart = await request("/api/v1/cart", { headers: { cookie: cookie2 } });
  const otherPayload = await otherCart.json();
  assert(otherPayload.data.couponCode == null, "Username2 must not inherit Username1 coupon");
  assert(otherPayload.data.discountPaise === 0, "Username2 discount must stay 0");

  const removed = await request("/api/v1/coupons", {
    method: "DELETE",
    headers: { cookie: cookie1 },
  });
  const removedPayload = await removed.json();
  assert(removed.status === 200, `Remove coupon should return 200, got ${removed.status}`);
  assert(removedPayload.data.couponCode == null, "Removed coupon should clear the code");
  assert(removedPayload.data.discountPaise === 0, "Removed coupon should clear the discount");

  await clearCart(cookie1);
  console.log("Coupon checks passed.");
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
