# Coupon setup

US-008 stores training coupons in PostgreSQL. Checkout looks up the code on the server, trims whitespace, and compares case-insensitively. Students cannot read the coupon table directly.

## Apply the coupon tables

1. Confirm `supabase/migrations/202612310003_addresses.sql` is already applied.
2. Open the Supabase project SQL editor.
3. Run `supabase/migrations/202612310004_coupons.sql`.
4. If coupon checks report `permission denied`, run:

```sql
grant select, insert, update, delete on table public.coupons to service_role;
```

The seed coupon is `VWONCTC` at 10% off eligible merchandise.

## Checks

1. Start the app with `npm run dev`.
2. Sign in with `Username1` / `password1`.
3. Add a product and open `/checkout`.
4. Confirm the coupon textbox and Apply Coupon sit beside each other.
5. Apply `vwonctc`, `VWONCTC`, or the code with surrounding spaces. Confirm `Coupon code applied successfully` in green and a server discount.
6. Apply an invalid code and confirm `OOPS that is not the correct coupon code….` in red.
7. Change the cart quantity and confirm totals recalculate.
8. Apply the coupon a second time and confirm the server rejects stacking.
9. Remove the coupon and confirm the discount returns to zero.
10. Sign in as `Username2` and confirm that cart has no coupon from Username1.
11. Run `npm run test:coupons`.
