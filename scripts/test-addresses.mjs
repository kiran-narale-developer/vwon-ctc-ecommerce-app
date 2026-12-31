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

const sampleAddress = {
  recipientName: "Username1",
  line1: "Vwon CTC Lab",
  line2: "Training Block",
  city: "Navi Mumbai",
  stateRegion: "Maharashtra",
  postalCode: "410206",
  country: "India",
};

async function clearAddresses(cookie) {
  const list = await request("/api/v1/addresses", { headers: { cookie } });
  const payload = await list.json();
  for (const address of payload.data || []) {
    await request(`/api/v1/addresses/${address.id}`, {
      method: "DELETE",
      headers: { cookie },
    });
  }
}

async function main() {
  const guestList = await request("/api/v1/addresses");
  assert(guestList.status === 401, `Guest address API should return 401, got ${guestList.status}`);

  const guestPage = await request("/account/addresses");
  assert(
    guestPage.status === 307 || guestPage.status === 302,
    `Guest /account/addresses should redirect, got ${guestPage.status}`,
  );

  const cookie1 = await login("Username1", "password1");
  await clearAddresses(cookie1);

  const invalid = await request("/api/v1/addresses", {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: cookie1 },
    body: JSON.stringify({ recipientName: "Username1" }),
  });
  assert(invalid.status === 400, `Incomplete address should return 400, got ${invalid.status}`);

  const created = await request("/api/v1/addresses", {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: cookie1 },
    body: JSON.stringify(sampleAddress),
  });
  assert(created.status === 201, `Create address should return 201, got ${created.status}`);
  const createdPayload = await created.json();
  const addressId = createdPayload.data.id;
  assert(createdPayload.data.isDefault === true, "The first address should become the default");

  const updated = await request(`/api/v1/addresses/${addressId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", cookie: cookie1 },
    body: JSON.stringify({ ...sampleAddress, line2: "Lab 2" }),
  });
  const updatedPayload = await updated.json();
  assert(updatedPayload.data.line2 === "Lab 2", "PATCH should update the owned address");

  const cookie2 = await login("Username2", "password2");
  const stolen = await request(`/api/v1/addresses/${addressId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", cookie: cookie2 },
    body: JSON.stringify({ ...sampleAddress, recipientName: "Username2" }),
  });
  assert(stolen.status === 404, `Username2 must not update Username1 address, got ${stolen.status}`);

  const stolenDelete = await request(`/api/v1/addresses/${addressId}`, {
    method: "DELETE",
    headers: { cookie: cookie2 },
  });
  assert(
    stolenDelete.status === 404,
    `Username2 must not delete Username1 address, got ${stolenDelete.status}`,
  );

  const products = await request("/api/v1/products", { headers: { cookie: cookie1 } });
  const productPayload = await products.json();
  const mouse = productPayload.data.find((product) => product.sku === "VW-MOU-001");
  assert(mouse, "Seeded mouse should be listed");

  const cart = await request("/api/v1/cart", { headers: { cookie: cookie1 } });
  const cartPayload = await cart.json();
  for (const item of cartPayload.data.items) {
    await request(`/api/v1/cart/items/${item.productId}`, {
      method: "DELETE",
      headers: { cookie: cookie1 },
    });
  }

  await request("/api/v1/cart/items", {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: cookie1 },
    body: JSON.stringify({ productId: mouse.id, quantity: 1 }),
  });

  const cookie2Cart = await request("/api/v1/cart", { headers: { cookie: cookie2 } });
  const cookie2CartPayload = await cookie2Cart.json();
  if ((cookie2CartPayload.data.items || []).length === 0) {
    await request("/api/v1/cart/items", {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: cookie2 },
      body: JSON.stringify({ productId: mouse.id, quantity: 1 }),
    });
  }

  const stolenCheckout = await request("/api/v1/checkout/shipping", {
    method: "PUT",
    headers: { "Content-Type": "application/json", cookie: cookie2 },
    body: JSON.stringify({ addressId }),
  });
  assert(
    stolenCheckout.status === 404,
    `Username2 must not use Username1 address, got ${stolenCheckout.status}`,
  );

  const checkout = await request("/api/v1/checkout/shipping", {
    method: "PUT",
    headers: { "Content-Type": "application/json", cookie: cookie1 },
    body: JSON.stringify({ addressId }),
  });
  const checkoutPayload = await checkout.json();
  assert(checkout.status === 200, `Owned address checkout should return 200, got ${checkout.status}`);
  assert(checkoutPayload.data.addressId === addressId, "Checkout should keep the saved address id");
  assert(checkoutPayload.data.city === "Navi Mumbai", "Checkout should copy the saved address");

  const checkoutPage = await request("/checkout", { headers: { cookie: cookie1 } });
  const checkoutHtml = await checkoutPage.text();
  assert(checkoutHtml.includes("Shipping details"), "Checkout page should collect shipping details");
  assert(checkoutHtml.includes("Recipient name"), "Checkout page should show recipient name");

  const removed = await request(`/api/v1/addresses/${addressId}`, {
    method: "DELETE",
    headers: { cookie: cookie1 },
  });
  assert(removed.status === 204, `Delete should return 204, got ${removed.status}`);

  console.log("Address checks passed.");
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
