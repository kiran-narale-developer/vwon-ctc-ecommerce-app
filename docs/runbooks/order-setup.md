# Order setup

US-010 creates a confirmed training order from checkout. Place Order rechecks the cart, prices, stock, shipping, coupon, and totals on the server. Full card numbers and CVV values are not stored.

## Apply the order tables

1. Confirm `supabase/migrations/202612310004_coupons.sql` is already applied.
2. Open the Supabase project SQL editor.
3. Run `supabase/migrations/202701010001_orders.sql`.
4. If order checks report `permission denied`, grant the service role access to `orders`, `order_items`, `coupon_redemptions`, and `idempotency_keys`.

## Checks

1. Start the app with `npm run dev`.
2. Sign in with `Username1` / `password1`.
3. Add a product, save shipping details, and open `/checkout`.
4. Enter the dummy card `4111111111111111`, a future expiry, CVV, and cardholder name.
5. Click Place Order and confirm the page heading is `Your order placed successfully. Thank you.` Labels use a colon before each value, such as `Order number: VWON-2027-000005`. Product, Qty, Price, and Line total sit one below the other. Payment shows `****1111`.
6. Click Order History and confirm `/orders` opens.
7. Run `npm run test:orders`.
