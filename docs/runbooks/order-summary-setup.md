# Order summary setup

US-012 opens a complete Order Summary and enforces cancel rules on the server.

## Checks

1. Confirm `supabase/migrations/202701010001_orders.sql` and `supabase/migrations/202701010002_order_cancel.sql` are already applied.
2. Start the app with `npm run dev`.
3. Sign in with `Username1` / `password1` and open an owned order from `/orders`.
4. Confirm the heading is `Order Summary`.
5. Confirm the page shows order number, date, status, items, quantities, unit and line prices, subtotal, coupon, discount, shipping, tax, grand total, shipping address, simulated payment status, and the masked card.
6. Confirm Cancel asks for confirmation, then sets `Cancelled`.
7. Confirm a `Shipped`, `Delivered`, `Cancelled`, or `Failed` order refuses Cancel with a reason.
8. Sign in as another student and confirm the first student's order number is not available.
9. Run `npm run test:order-summary`.
