# Architecture decision records

These decisions were locked in Phase 0. Later stories may amend them only with a documented reason.

## ADR-001 Guest access is login-walled

**Status:** Accepted

**Context:** The product spec allowed guest browsing. Training uses 30 named student accounts and a post-login home page.

**Decision:** Guests may open only `/login` and public error pages. Catalogue, cart, checkout, and orders require authentication.

**Consequences:** No guest cart and no cart-merge behaviour. Unauthenticated requests to shop routes redirect to `/login`. Authorization tests cover guest access as a negative case.

## ADR-002 JavaScript is the application language

**Status:** Accepted

**Context:** Learners are practising JavaScript. `create-next-app` defaults to TypeScript.

**Decision:** Application code uses `.js` and `.jsx`. Use `jsconfig.json` for path aliases. TypeScript needs explicit later approval.

**Consequences:** US-001 must scaffold JavaScript rather than accepting Next.js TypeScript defaults.

## ADR-003 Local-first until cloud accounts exist

**Status:** Accepted

**Context:** Supabase, GitHub, and Vercel were not ready at discovery.

**Decision:** Document architecture now. Implement US-001 and US-002 locally. Do not claim auth, RLS, CI remote checks, or QA deployment complete until the required services exist.

**Consequences:** US-003 is blocked on a Supabase project or a documented local Supabase setup. US-019 is blocked on GitHub and Vercel.

## ADR-004 Username login with synthetic emails

**Status:** Accepted

**Context:** The login UX requires usernames. Supabase Auth requires email identifiers.

**Decision:** Map `UsernameN` to `usernameN@students.vwonctc.training`. Students never need to type the synthetic email. Only the 30 provisioned student usernames are accepted in the training environment.

**Consequences:** Provisioning scripts create Auth users with those emails. The instructor CSV lists account number, username, and password, not the synthetic email as the login identifier. The mapping is documented for instructors.

## ADR-005 Money, shipping, and tax

**Status:** Accepted

**Context:** The spec requires INR display and safe money calculations. Tax and shipping amounts were not numerically specified.

**Decision:**

- Store money as integer paise
- Display INR
- Seed coupon `vwonctc` gives 10% off eligible merchandise after trim and case-insensitive comparison
- Shipping is ₹99 (9900 paise) when discounted merchandise is below ₹2,000; otherwise shipping is ₹0
- Tax is 18% GST on merchandise after discount, rounded half-up to the nearest paise
- Shipping is untaxed in this training model
- Never use binary floating-point for authoritative totals

**Consequences:** Pricing unit tests must cover rounding, free-shipping threshold, coupon application, and rejection of client-supplied totals.

## ADR-006 Simulated payment only

**Status:** Accepted

**Context:** Real payment processing is forbidden.

**Decision:** Checkout shows `Demo payment — no real money will be charged`. Dummy card `4111111111111111` is accepted with any future expiry, any 3-digit CVV, and any cardholder name. Full PAN and CVV are never stored or logged. The order stores a simulated payment status and optional masked indicator only.

**Consequences:** Payment tests use dummy values. Logs and API responses must not echo card secrets.

## ADR-007 Server-authoritative cart and orders

**Status:** Accepted

**Context:** Students will test tampering, IDOR, and duplicate submits.

**Decision:** Cart persistence is per signed-in customer in PostgreSQL. Checkout revalidates prices, stock, coupon, and totals on the server. Order creation is transactional and idempotent. Historical orders snapshot name, SKU, unit price, and address.

**Consequences:** Client totals are display-only. Duplicate Place Order clicks must not create two orders.

## ADR-008 Order cancellation and status model

**Status:** Accepted

**Decision:** Statuses are `Pending`, `Confirmed`, `Processing`, `Shipped`, `Delivered`, `Cancelled`, and `Failed`. Customers may cancel only `Pending` or `Processing`. Inventory restore happens once. Invalid transitions are rejected on the server.

**Allowed admin transitions:**

- `Pending` → `Confirmed` or `Cancelled` or `Failed`
- `Confirmed` → `Processing` or `Cancelled`
- `Processing` → `Shipped` or `Cancelled`
- `Shipped` → `Delivered`
- Terminal: `Delivered`, `Cancelled`, `Failed`

## ADR-009 Footer contact details

**Status:** Accepted

**Context:** Official phone, email, and website were not supplied during Phase 0. The spec forbids inventing them. On 30 December 2026 the instructor supplied the real values.

**Decision:** Footer shows Vwon CTC name and location text `Panvel, Navi Mumbai, Maharashtra, India`, plus:
- Phone: `+91 9653301129`
- Email: `vwonctc@gmail.com`
- Website: `https://vwonctc.vercel.app/`

## ADR-010 Intentional defects stay off main

**Status:** Accepted

**Decision:** `main` remains defect-free. Three instructor-controlled branches hold one defect each and are never merged. Exact defect details live only in the instructor register, which is not published to the student site.

## ADR-011 Default Git branch is main

**Status:** Accepted

**Decision:** The repository default branch is `main`. Story work happens on `feature/US-00N-short-name` branches. Direct pushes to `main` are not part of the delivery process.

## ADR-013 Downloads branding files were not used as logos

**Status:** Accepted

**Context:** US-002 required visual review of `Vwon CTC Logo.jpeg` and `Vwon Logo.jpeg` before copying them into `public/`.

**Decision:** Those files are generic computer/QA illustrations, not Vwon CTC wordmarks. The app uses an original local SVG mark at `public/images/vwon-ctc-mark.svg` and an original login background at `public/images/login-tech-bg.svg`.

**Consequences:** If official Vwon CTC logo files are supplied later, they can replace the temporary mark.

## ADR-014 CI uses a self-hosted Windows runner

**Status:** Superseded

**Context:** GitHub-hosted Actions jobs stayed queued because the account has a `$0` Actions budget marked usage blocked, and changing that budget asks for a payment method. The repository was made public so standard hosted runners could run for free, but jobs still did not start.

**Decision:** Pull request and `main` CI temporarily ran on a repository self-hosted Windows runner labelled `vwon-ctc`. Fork pull request workflows required maintainer approval for all external contributors.

**Consequences:** GitHub-hosted runners later started and passed lint and build. CI returned to `ubuntu-latest`. The unused self-hosted runner can stay registered but is no longer required for pull requests.

## ADR-012 Current Supabase API key names

**Status:** Accepted

**Context:** Phase 0 listed legacy `anon` and `service_role` environment names. Current Supabase projects issue publishable and secret keys, and the legacy keys are scheduled for deprecation.

**Decision:** `.env.example` uses `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY`. Legacy names remain documented as optional fallbacks for older dashboards.

**Consequences:** US-003 will read the current key names first. Secret keys stay server-only.

## ADR-015 Page background is solid light blue

**Status:** Accepted

**Context:** US-002 used a dark technology-themed login background. On 31 December 2026 the instructor asked for the page background to match a supplied light-blue sample.

**Decision:** Catalogue and public error pages use `#83C8E4`. Header and footer keep the dark brand colours. The login page uses a separate dark technology layout described in ADR-016.

**Consequences:** Body text and in-page links on light-blue pages use dark colours so contrast stays readable.

## ADR-016 Login screen uses a dark technology layout

**Status:** Accepted

**Context:** The instructor supplied a reference login screen with a dark background, a network globe, and a cyan-framed sign-in panel.

**Decision:** `/login` uses an original local background at `public/images/login-tech-bg.svg` and an original computer-parts illustration at `public/images/login-parts.svg`. The form keeps the required English labels, placeholders, practice label, and working Login control. Reference-only items such as remember-password and forgot-password are omitted because they are not part of the story.

**Consequences:** Login contrast is light text on a dark panel. Other pages keep the light-blue background.

## ADR-017 US-004 Add to Cart writes cart rows

**Status:** Accepted

**Context:** US-004 requires a working Add to Cart control and a blocked out-of-stock action. The cart page, totals, and header count belong to US-006.

**Decision:** US-004 creates `carts` and `cart_items` so Add to Cart can persist a real server-checked quantity. `/cart`, cart totals, and the header cart count stay in US-006.

**Consequences:** Students can add in-stock products from the listing. Out-of-stock adds are rejected by the server. The cart page is not part of this story.

## ADR-018 US-007 stores the current checkout shipping selection

**Status:** Accepted

**Context:** US-007 needs checkout to remember the chosen shipping address after refresh. Order creation belongs to US-010.

**Decision:** Keep saved addresses in `addresses`. Store the current checkout shipping choice in `checkout_shipping`, including an optional owned `address_id` and a field snapshot. Coupon, payment, and Place Order stay in later stories.

**Consequences:** Selecting a saved address copies that student's address onto checkout. Another student's address ID is rejected. `/checkout` does not create an order in this story.

## ADR-019 US-008 validates coupons on the server

**Status:** Accepted

**Context:** US-008 needs a checkout coupon field. Students must not list coupon codes, and the browser must not supply the discount amount.

**Decision:** Store uppercase coupon codes in `coupons`. Look up codes with the server secret key after trim and case-insensitive compare. Save the applied coupon on `carts.coupon_id`. Recalculate discount, shipping, and tax from current cart lines. Reject a second apply while a coupon is already on the cart. `coupon_redemptions` stays in US-010 with order creation.

**Consequences:** `vwonctc`, `VWONCTC`, and padded codes apply the same 10% training discount. Invalid codes show the training error. Cart changes refresh totals from the server.

## ADR-020 US-009 validates demo payment without storing card data

**Status:** Accepted

**Context:** US-009 needs a labelled demo payment form. Order creation belongs to US-010.

**Decision:** Checkout shows Shipping details, Coupon code, and Payment side by side on a desktop view, with Payment on the far right and matching section heights. Checkout shipping does not show Address line 2. Place Order and Back to cart sit side by side at the bottom of Payment. The payment section shows `Demo payment — no real money will be charged`. Card number input keeps only 16 digits. Expiry digits such as `1230` are formatted as `12/30`. The dummy card `4111111111111111`, a future `MM/YY` expiry, a 3-digit CVV, and a cardholder name can pass format validation. Place Order validates those fields and returns only a mask such as `demo-card-****1111`. Full PAN and CVV are not stored or logged. Order creation stays in US-010.

**Consequences:** Students can practise payment validation without real money. Full PAN and CVV stay off the server store. A validation error on another field keeps the entered card number so the student can correct the missing value.

## ADR-021 US-010 creates one confirmed order from server checkout state

**Status:** Accepted

**Context:** US-010 needs Place Order to create a training order. The browser must not supply totals, stock, or payment success.

**Decision:** Place Order posts dummy card fields and an `Idempotency-Key`. The server validates the card, reloads the cart, saved shipping, coupon, prices, and stock, then creates the order in `create_customer_order`. That function decrements stock, snapshots item and address fields, records coupon redemption, clears the cart, and returns the same order for a repeated key. Confirmation shows the snapshot and a masked demo card only.

**Consequences:** A double-click creates one order. Empty carts, stale stock, and client totals cannot create a mismatched order.

## ADR-022 US-011 lists only the signed-in student's orders

**Status:** Accepted

**Context:** US-011 needs a readable order history. US-010 created a short list so Order History was not a dead link.

**Decision:** `/orders` shows the session customer's orders only, five per page, in a table. Each order is grouped with item image, name, quantity, price, date, status, total, View, and Cancel. View opens `/orders/[orderNumber]` with the heading `Order Summary`. Cancel asks for confirmation, then `cancel_customer_order` sets `Cancelled` and restores stock once for `Pending`, `Confirmed`, or `Processing` orders.

**Consequences:** Another student's orders stay hidden. A second cancel does not restore stock twice.

## ADR-023 US-012 Order Summary uses snapshot fields and server cancel rules

**Status:** Accepted

**Context:** US-012 needs a complete owned-order summary and safe cancellation. US-011 already opened View and Cancel from history.

**Decision:** `/orders/[orderNumber]` shows the stored snapshot only: items, prices, totals, coupon, shipping address, masked card, and simulated payment status. Cancel remains available for `Pending`, `Confirmed`, and `Processing` because US-010 creates `Confirmed` orders. `Shipped`, `Delivered`, `Cancelled`, and `Failed` refuse cancel with a reason. A later catalogue price change does not rewrite old order prices.

**Consequences:** Students can review the purchase as it was placed. Ineligible cancel attempts fail on the server even if the browser is altered.
