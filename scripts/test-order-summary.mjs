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

async function createMouseOrder(cookie, mouse) {
  await clearCart(cookie);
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
      "Idempotency-Key": `summary-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    },
    body: JSON.stringify({
      cardholderName: "Username1",
      cardNumber: "4111111111111111",
      expiry: "12/30",
      cvv: "123",
    }),
  });
  const payload = await created.json();
  assert(created.status === 201, `Summary setup should create an order, got ${created.status}`);
  return payload.data;
}

async function main() {
  const guest = await request("/orders/VWON-2027-000001");
  assert(
    guest.status === 307 || guest.status === 302 || guest.status === 303,
    `Guest summary should redirect to login, got ${guest.status}`,
  );

  const cookie = await login("Username1", "password1");
  const otherCookie = await login("Username3", "password3");
  const products = await request("/api/v1/products", { headers: { cookie } });
  const productPayload = await products.json();
  const mouse = productPayload.data.find((product) => product.sku === "VW-MOU-001");
  assert(mouse, "Seeded mouse should be listed");
  const stockBefore = mouse.stockQuantity;
  const priceBefore = mouse.pricePaise;

  const order = await createMouseOrder(cookie, mouse);
  const summaryApi = await request(`/api/v1/orders/${order.orderNumber}`, {
    headers: { cookie },
  });
  const summaryPayload = await summaryApi.json();
  assert(summaryApi.status === 200, `Owned summary API should return 200, got ${summaryApi.status}`);
  assert(summaryPayload.data.orderNumber === order.orderNumber, "Summary API should return the owned order");
  assert(summaryPayload.data.shipping?.line1, "Summary API should include the shipping address snapshot");
  assert(summaryPayload.data.paymentStatus === "simulated_paid", "Summary API should include simulated payment status");
  assert(
    summaryPayload.data.items[0].unitPricePaise === priceBefore,
    "Summary API should keep the snapshot unit price",
  );

  const summaryPage = await request(`/orders/${order.orderNumber}`, { headers: { cookie } });
  const summaryHtml = await summaryPage.text();
  assert(summaryHtml.includes("Order Summary"), "View should open Order Summary");
  assert(summaryHtml.includes("Payment status:"), "Summary should show simulated payment status");
  assert(summaryHtml.includes("Shipping address:"), "Summary should show the shipping address");
  assert(summaryHtml.includes("Vwon CTC Lab"), "Summary should show the snapshot street");
  assert(summaryHtml.includes("Coupon:"), "Summary should show coupon or None");
  assert(summaryHtml.includes("****1111"), "Summary should show the masked card");

  const stolenApi = await request(`/api/v1/orders/${order.orderNumber}`, {
    headers: { cookie: otherCookie },
  });
  assert(stolenApi.status === 404, `Another student must not read this summary, got ${stolenApi.status}`);
  const stolenPage = await request(`/orders/${order.orderNumber}`, { headers: { cookie: otherCookie } });
  const stolenHtml = await stolenPage.text();
  assert(
    stolenPage.status === 404 || stolenHtml.includes("Page not found"),
    "Another student must not open this summary page",
  );
  assert(!stolenHtml.includes("Vwon CTC Lab"), "Another student must not see the shipping snapshot");

  if (admin) {
    const changedPrice = priceBefore + 100;
    await admin.from("products").update({ price_paise: changedPrice }).eq("id", mouse.id);
    const afterPrice = await request(`/api/v1/orders/${order.orderNumber}`, { headers: { cookie } });
    const afterPricePayload = await afterPrice.json();
    assert(
      afterPricePayload.data.items[0].unitPricePaise === priceBefore,
      "A later catalogue price change must not rewrite the order snapshot",
    );
    await admin.from("products").update({ price_paise: priceBefore }).eq("id", mouse.id);

    await admin.from("orders").update({ status: "Shipped" }).eq("order_number", order.orderNumber);
    const blocked = await request(`/api/v1/orders/${order.orderNumber}/cancel`, {
      method: "POST",
      headers: { cookie },
    });
    const blockedPayload = await blocked.json();
    assert(blocked.status === 409, `Shipped cancel should return 409, got ${blocked.status}`);
    assert(
      String(blockedPayload.error?.message || "").includes("Shipped"),
      "Ineligible cancel should explain the refusal",
    );
    const blockedPage = await request(`/orders/${order.orderNumber}`, { headers: { cookie } });
    const blockedHtml = await blockedPage.text();
    assert(
      blockedHtml.includes("This order cannot be cancelled because it is Shipped."),
      "Summary should show the ineligible cancel reason",
    );
    await admin.from("orders").update({ status: "Confirmed" }).eq("order_number", order.orderNumber);
  }

  const cancelled = await request(`/api/v1/orders/${order.orderNumber}/cancel`, {
    method: "POST",
    headers: { cookie },
  });
  const cancelledPayload = await cancelled.json();
  assert(cancelled.status === 200, `Eligible cancel should return 200, got ${cancelled.status}`);
  assert(cancelledPayload.data.status === "Cancelled", "Eligible cancel should set Cancelled");

  const cancelledAgain = await request(`/api/v1/orders/${order.orderNumber}/cancel`, {
    method: "POST",
    headers: { cookie },
  });
  assert(cancelledAgain.status === 200, `Second cancel should stay successful, got ${cancelledAgain.status}`);

  const productsAfter = await request("/api/v1/products", { headers: { cookie } });
  const afterPayload = await productsAfter.json();
  const mouseAfter = afterPayload.data.find((product) => product.sku === "VW-MOU-001");
  assert(
    mouseAfter.stockQuantity === stockBefore,
    `Cancel should restore mouse stock once, before ${stockBefore} after ${mouseAfter.stockQuantity}`,
  );
  assert(mouseAfter.pricePaise === priceBefore, "Catalogue price should be restored after the snapshot check");

  if (admin) {
    await admin.from("products").update({ stock_quantity: stockBefore, price_paise: priceBefore }).eq("id", mouse.id);
  }

  console.log("Order summary checks passed.");
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
