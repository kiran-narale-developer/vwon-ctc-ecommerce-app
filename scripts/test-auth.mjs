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

async function main() {
  const guestHome = await request("/");
  assert(
    guestHome.status === 307 || guestHome.status === 302,
    `Guest / should redirect, got ${guestHome.status}`,
  );
  assert(
    guestHome.headers.get("location")?.includes("/login"),
    "Guest / should redirect to /login",
  );

  const guestProducts = await request("/products");
  assert(
    guestProducts.status === 307 || guestProducts.status === 302,
    `Guest /products should redirect, got ${guestProducts.status}`,
  );

  const loginPage = await request("/login");
  assert(loginPage.status === 200, "Login page should be public");
  const loginHtml = await loginPage.text();
  assert(loginHtml.includes("Enter Username"), "Username placeholder missing");
  assert(loginHtml.includes("Enter Password"), "Password placeholder missing");

  const badLogin = await request("/api/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "Username1", password: "wrong-password" }),
  });
  assert(badLogin.status === 401, "Invalid login should return 401");
  const badPayload = await badLogin.json();
  assert(
    badPayload.error?.message === "Either username or password is incorrect",
    "Invalid login should use the generic error",
  );

  const unknownLogin = await request("/api/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "Nobody", password: "password1" }),
  });
  assert(unknownLogin.status === 401, "Unknown username should return 401");

  const goodLogin = await request("/api/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "Username1", password: "password1" }),
  });
  assert(goodLogin.status === 200, `Valid login should return 200, got ${goodLogin.status}`);
  const cookie =
    goodLogin.headers.getSetCookie?.().map((item) => item.split(";")[0]).join("; ") ||
    goodLogin.headers.get("set-cookie");
  assert(cookie, "Valid login should set a session cookie");

  const session = await request("/api/v1/auth/session", {
    headers: { cookie },
  });
  assert(session.status === 200, "Session endpoint should accept the login cookie");
  const sessionPayload = await session.json();
  assert(sessionPayload.data?.username === "Username1", "Session username should be Username1");
  assert(sessionPayload.data?.role === "customer", "Student role should be customer");

  const products = await request("/products", { headers: { cookie } });
  assert(products.status === 200, "Signed-in student should open /products");

  const logout = await request("/api/v1/auth/logout", {
    method: "POST",
    headers: { cookie },
  });
  assert(logout.status === 204, "Logout should return 204");
  const logoutCookies =
    logout.headers.getSetCookie?.().map((item) => item.split(";")[0]).join("; ") ||
    "";

  const afterLogout = await request("/products", {
    headers: logoutCookies ? { cookie: logoutCookies } : {},
  });
  assert(
    afterLogout.status === 307 || afterLogout.status === 302,
    "Protected page should redirect to login after logout",
  );
  assert(
    afterLogout.headers.get("location")?.includes("/login"),
    "Logout should send the browser back to /login",
  );

  console.log("Auth checks passed.");
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
