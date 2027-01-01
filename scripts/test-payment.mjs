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
  const guest = await request("/api/v1/checkout/payment", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  assert(guest.status === 401, `Guest payment check should return 401, got ${guest.status}`);

  const cookie = await login("Username1", "password1");
  const products = await request("/api/v1/products", { headers: { cookie } });
  const productPayload = await products.json();
  const mouse = productPayload.data.find((product) => product.sku === "VW-MOU-001");
  assert(mouse, "Seeded mouse should be listed");

  const current = await request("/api/v1/cart", { headers: { cookie } });
  const currentPayload = await current.json();
  for (const item of currentPayload.data.items) {
    await request(`/api/v1/cart/items/${item.productId}`, {
      method: "DELETE",
      headers: { cookie },
    });
  }

  await request("/api/v1/cart/items", {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify({ productId: mouse.id, quantity: 1 }),
  });

  const checkoutPage = await request("/checkout", { headers: { cookie } });
  const checkoutHtml = await checkoutPage.text();
  assert(
    checkoutHtml.includes("Demo payment — no real money will be charged"),
    "Checkout should label the demo payment section",
  );
  assert(checkoutHtml.includes("Place Order"), "Checkout should show Place Order");

  const invalid = await request("/api/v1/checkout/payment", {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify({
      cardholderName: "",
      cardNumber: "4111111111111111999",
      expiry: "",
      cvv: "",
    }),
  });
  const invalidPayload = await invalid.json();
  assert(invalid.status === 400, `Invalid payment should return 400, got ${invalid.status}`);
  assert(invalidPayload.error.fields.cardholderName, "Missing name should be reported");
  assert(
    !JSON.stringify(invalidPayload).includes("4111111111111111"),
    "Payment errors must not echo the full card number",
  );

  await request("/api/v1/checkout/shipping", {
    method: "PUT",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify({
      recipientName: "Username1",
      line1: "Vwon CTC Lab",
      line2: "Training Block",
      city: "Navi Mumbai",
      stateRegion: "Maharashtra",
      postalCode: "410206",
      country: "India",
    }),
  });

  const valid = await request("/api/v1/checkout/payment", {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify({
      cardholderName: "Username1",
      cardNumber: "4111111111111111",
      expiry: "1230",
      cvv: "123",
    }),
  });
  const validPayload = await valid.json();
  assert(valid.status === 200, `Valid demo payment should return 200, got ${valid.status}`);
  assert(validPayload.data.mask === "demo-card-****1111", "Success should return only a mask");
  assert(
    !JSON.stringify(validPayload).includes("4111111111111111"),
    "Success response must not echo the full card number",
  );
  assert(!JSON.stringify(validPayload).includes("123"), "Success response must not echo the CVV");

  console.log("Payment checks passed.");
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
