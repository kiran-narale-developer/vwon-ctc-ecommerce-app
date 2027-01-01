import { createClient } from "@supabase/supabase-js";
import { loadLocalEnv } from "./load-env.mjs";

loadLocalEnv();

const baseUrl = process.env.AUTH_TEST_BASE_URL || "http://localhost:3000";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey =
  process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
const admin =
  url && secretKey
    ? createClient(url, secretKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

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
}

async function readMouse(cookie) {
  const products = await request("/api/v1/products", { headers: { cookie } });
  const payload = await products.json();
  const mouse = payload.data.find((product) => product.sku === "VW-MOU-001");
  assert(mouse, "Seeded mouse should be listed");
  return mouse;
}

async function main() {
  const guest = await request("/api/v1/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotency-Key": "guest-key" },
    body: JSON.stringify({}),
  });
  assert(guest.status === 401, `Guest order create should return 401, got ${guest.status}`);

  const cookie = await login("Username1", "password1");
  const otherCookie = await login("Username2", "password2");
  await clearCart(cookie);

  const missingKey = await request("/api/v1/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify({
      cardholderName: "Username1",
      cardNumber: "4111111111111111",
      expiry: "12/30",
      cvv: "123",
    }),
  });
  assert(missingKey.status === 400, `Missing idempotency key should return 400, got ${missingKey.status}`);

  const empty = await request("/api/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      cookie,
      "Idempotency-Key": `empty-${Date.now()}`,
    },
    body: JSON.stringify({
      cardholderName: "Username1",
      cardNumber: "4111111111111111",
      expiry: "12/30",
      cvv: "123",
    }),
  });
  assert(empty.status === 409, `Empty cart order should return 409, got ${empty.status}`);

  const mouse = await readMouse(cookie);
  const stockBefore = mouse.stockQuantity;

  await request("/api/v1/cart/items", {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify({ productId: mouse.id, quantity: 1 }),
  });
  await request("/api/v1/checkout/shipping", {
    method: "PUT",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify({
      recipientName: "Username1",
      line1: "Vwon CTC Lab",
      city: "Navi Mumbai",
      stateRegion: "Maharashtra",
      postalCode: "410206",
      country: "India",
    }),
  });

  const idempotencyKey = `order-${Date.now()}`;
  const created = await request("/api/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      cookie,
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({
      cardholderName: "Username1",
      cardNumber: "4111111111111111",
      expiry: "1230",
      cvv: "123",
      totalPaise: 1,
    }),
  });
  const createdPayload = await created.json();
  assert(created.status === 201, `Place Order should return 201, got ${created.status}`);
  assert(createdPayload.data.orderNumber, "Created order should include an order number");
  assert(createdPayload.data.status === "Confirmed", "Created order should be Confirmed");
  assert(
    createdPayload.data.paymentMask === "demo-card-****1111",
    "Confirmation payload should include only a payment mask",
  );
  assert(
    !JSON.stringify(createdPayload).includes("4111111111111111"),
    "Order response must not echo the full card number",
  );
  assert(createdPayload.data.totalPaise !== 1, "Client totals must be ignored");

  const replay = await request("/api/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      cookie,
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({
      cardholderName: "Username1",
      cardNumber: "4111111111111111",
      expiry: "12/30",
      cvv: "123",
    }),
  });
  const replayPayload = await replay.json();
  assert(replay.status === 200, `Idempotent replay should return 200, got ${replay.status}`);
  assert(
    replayPayload.data.orderNumber === createdPayload.data.orderNumber,
    "Replay should return the same order",
  );

  const confirmation = await request(
    `/checkout/confirmation/${createdPayload.data.orderNumber}`,
    { headers: { cookie } },
  );
  const confirmationHtml = await confirmation.text();
  assert(
    confirmationHtml.includes("Your order placed successfully. Thank you."),
    "Confirmation should show the success thank-you message",
  );
  assert(
    confirmationHtml.includes("Order number:"),
    "Confirmation labels should include a colon before the value",
  );
  assert(confirmationHtml.includes(createdPayload.data.orderNumber), "Confirmation should show the order number");
  assert(confirmationHtml.includes("Payment:"), "Confirmation should show the payment label");
  assert(confirmationHtml.includes("****1111"), "Confirmation should show the masked card ending");
  assert(
    !confirmationHtml.includes("demo-card-"),
    "Confirmation should not show the demo-card prefix",
  );
  assert(confirmationHtml.includes("Order History"), "Confirmation should link to Order History");

  const stolen = await request(`/api/v1/orders/${createdPayload.data.orderNumber}`, {
    headers: { cookie: otherCookie },
  });
  assert(stolen.status === 404, `Another student must not read this order, got ${stolen.status}`);

  const mouseAfter = await readMouse(cookie);
  assert(
    mouseAfter.stockQuantity === stockBefore - 1,
    `Mouse stock should drop by 1, before ${stockBefore} after ${mouseAfter.stockQuantity}`,
  );

  if (admin) {
    await admin
      .from("products")
      .update({ stock_quantity: stockBefore })
      .eq("id", mouse.id);

    await request("/api/v1/cart/items", {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie },
      body: JSON.stringify({ productId: mouse.id, quantity: 1 }),
    });
    await admin.from("products").update({ stock_quantity: 0 }).eq("id", mouse.id);

    const stale = await request("/api/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie,
        "Idempotency-Key": `stale-${Date.now()}`,
      },
      body: JSON.stringify({
        cardholderName: "Username1",
        cardNumber: "4111111111111111",
        expiry: "12/30",
        cvv: "123",
      }),
    });
    assert(stale.status === 409, `Stale stock should return 409, got ${stale.status}`);

    await admin
      .from("products")
      .update({ stock_quantity: stockBefore })
      .eq("id", mouse.id);
    await clearCart(cookie);
  }

  console.log("Order checks passed.");
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
