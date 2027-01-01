# Order history setup

US-011 shows only the signed-in student's orders in a table. Each order is grouped with its items, View, and Cancel. History is paginated. View opens a page headed `Order Summary`.

## Apply cancel support

1. Confirm `supabase/migrations/202701010001_orders.sql` is already applied.
2. Open the Supabase project SQL editor.
3. Run `supabase/migrations/202701010002_order_cancel.sql`.

## Checks

1. Start the app with `npm run dev`.
2. Sign in with a student who has no orders and open `/orders`. Confirm `You have no orders yet.`
3. Sign in with `Username1` / `password1` and open `/orders`.
4. Confirm the history is a table with vertical and horizontal lines, plus Order ID, product image, product name, price, ordered date, quantity, status, total amount, View, and Cancel.
5. Confirm a multi-item order stays grouped under one Order ID.
6. Click View and confirm the heading is `Order Summary`.
7. Click Cancel, confirm the prompt, and confirm the status becomes `Cancelled`.
8. Sign in as another student and confirm Username1 orders do not appear.
9. Run `npm run test:order-history`.
