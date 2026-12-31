# Address and checkout shipping setup

US-007 stores each student's addresses in PostgreSQL. Checkout shipping is saved on the server. Another student's address ID is rejected.

## Apply the address tables

1. Confirm `supabase/migrations/202612310002_products_and_carts.sql` is already applied.
2. Open the Supabase project SQL editor.
3. Run `supabase/migrations/202612310003_addresses.sql`.
4. If address checks report `permission denied`, run:

```sql
grant select, insert, update, delete on table public.addresses to service_role;
grant select, insert, update, delete on table public.checkout_shipping to service_role;
```

## Checks

1. Start the app with `npm run dev`.
2. Sign in with `Username1` / `password1`.
3. Open `/account/addresses` and save a complete address.
4. Edit, choose, and delete addresses, and confirm only this student's addresses change.
5. Add a product, open `/checkout`, and confirm recipient name, address line 1, optional line 2, city, state or region, postal code, and country are collected.
6. Type in Country and confirm the typed characters stay in the textbox and suggestions appear. Use arrow keys and Enter to choose a country.
7. Select a saved address and save shipping details.
8. Sign in as `Username2` and confirm that address book is separate.
9. Run `npm run test:addresses`.
