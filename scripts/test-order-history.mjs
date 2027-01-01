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
  const guest = await request("/api/v1/orders");
  assert(guest.status === 401, `Guest history should return 401, got ${guest.status}`);

  const cookie = await login("Username1", "password1");
  const otherCookie = await login("Username3", "password3");

  const history = await request("/api/v1/orders?page=1&pageSize=5", {
    headers: { cookie },
  });
  const historyPayload = await history.json();
  assert(history.status === 200, `History API should return 200, got ${history.status}`);
  assert(Array.isArray(historyPayload.data), "History API should return an order list");
  assert(historyPayload.page === 1, "History API should return the requested page");
  assert(historyPayload.pageSize === 5, "History API should return the requested page size");
  assert(
    historyPayload.data.every((order) => Array.isArray(order.items)),
    "Each history order should include its items",
  );

  if (historyPayload.data[0]) {
    const own = historyPayload.data[0];
    const stolen = await request(`/api/v1/orders/${own.orderNumber}`, {
      headers: { cookie: otherCookie },
    });
    assert(stolen.status === 404, `Another student must not read this order, got ${stolen.status}`);

    const stolenCancel = await request(`/api/v1/orders/${own.orderNumber}/cancel`, {
      method: "POST",
      headers: { cookie: otherCookie },
    });
    assert(
      stolenCancel.status === 404,
      `Another student must not cancel this order, got ${stolenCancel.status}`,
    );
  }

  const pageHtml = await request("/orders", { headers: { cookie } });
  const html = await pageHtml.text();
  assert(html.includes("Order History"), "History page should render");
  if (historyPayload.total === 0) {
    assert(html.includes("You have no orders yet."), "Empty history should show the empty state");
  } else {
    assert(html.includes("<table"), "History should render orders in a table");
    assert(html.includes("Order ID"), "History should label the order ID");
    assert(html.includes("Actions"), "History should include an Actions column");
    assert(html.includes("View"), "History should include View");
    assert(html.includes("Cancel"), "History should include Cancel");
  }

  const emptyCookie = await login("Username3", "password3");
  const emptyApi = await request("/api/v1/orders", { headers: { cookie: emptyCookie } });
  const emptyPayload = await emptyApi.json();
  const emptyPage = await request("/orders", { headers: { cookie: emptyCookie } });
  const emptyHtml = await emptyPage.text();
  if (emptyPayload.total === 0) {
    assert(emptyHtml.includes("You have no orders yet."), "Username3 empty history should show the empty state");
  }

  if (historyPayload.total > 5) {
    const pageTwo = await request("/orders?page=2", { headers: { cookie } });
    const pageTwoHtml = await pageTwo.text();
    assert(pageTwoHtml.includes("orders-prev-page"), "History should paginate when there are many orders");
    assert(pageTwoHtml.includes("orders-page-status"), "History should show the current page");
  }

  await clearCart(cookie);
  const products = await request("/api/v1/products", { headers: { cookie } });
  const productPayload = await products.json();
  const mouse = productPayload.data.find((product) => product.sku === "VW-MOU-001");
  assert(mouse, "Seeded mouse should be listed");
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

  const created = await request("/api/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      cookie,
      "Idempotency-Key": `history-cancel-${Date.now()}`,
    },
    body: JSON.stringify({
      cardholderName: "Username1",
      cardNumber: "4111111111111111",
      expiry: "12/30",
      cvv: "123",
    }),
  });
  const createdPayload = await created.json();
  assert(created.status === 201, `History cancel setup should create an order, got ${created.status}`);

  const viewPage = await request(`/orders/${createdPayload.data.orderNumber}`, {
    headers: { cookie },
  });
  const viewHtml = await viewPage.text();
  assert(viewHtml.includes("Order Summary"), "View should open a page headed Order Summary");

  const cancelled = await request(`/api/v1/orders/${createdPayload.data.orderNumber}/cancel`, {
    method: "POST",
    headers: { cookie },
  });
  const cancelledPayload = await cancelled.json();
  assert(cancelled.status === 200, `Cancel should return 200, got ${cancelled.status}`);
  assert(cancelledPayload.data.status === "Cancelled", "Cancelled order should have Cancelled status");

  const cancelledAgain = await request(`/api/v1/orders/${createdPayload.data.orderNumber}/cancel`, {
    method: "POST",
    headers: { cookie },
  });
  assert(cancelledAgain.status === 200, `Second cancel should stay successful, got ${cancelledAgain.status}`);

  const productsAfter = await request("/api/v1/products", { headers: { cookie } });
  const afterPayload = await productsAfter.json();
  const mouseAfter = afterPayload.data.find((product) => product.sku === "VW-MOU-001");
  assert(
    mouseAfter.stockQuantity === stockBefore,
    `Cancel should restore mouse stock, before ${stockBefore} after ${mouseAfter.stockQuantity}`,
  );

  if (admin) {
    await admin.from("products").update({ stock_quantity: stockBefore }).eq("id", mouse.id);
  }

  console.log("Order history checks passed.");
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
