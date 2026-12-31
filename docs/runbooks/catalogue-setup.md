# Catalogue setup

US-004 stores product price and stock in PostgreSQL. The browser never supplies those values.

## Apply the products tables

1. Confirm `supabase/migrations/202612310001_profiles.sql` is already applied.
2. Open the Supabase project SQL editor.
3. Run `supabase/migrations/202612310002_products_and_carts.sql`.
4. If seeding reports `permission denied`, run:

```sql
grant select, insert, update, delete on table public.products to service_role;
grant select, insert, update, delete on table public.carts to service_role;
grant select, insert, update, delete on table public.cart_items to service_role;
```

## Seed the nine products

From the repository root, with `.env.local` filled:

```bash
npm run seed:products
```

The script upserts the nine training products by SKU. Each product uses a local photo under `public/images/products/`. `VW-SSD-001` is seeded with zero stock so Add to Cart can be blocked.

## Listing checks

1. Start the app with `npm run dev`.
2. Sign in with `Username1` / `password1`.
3. Confirm `/products` shows nine cards in a three-column grid on desktop.
4. Confirm each card shows image, name, short description, INR price, stock status, and Add to Cart.
5. Confirm the SSD Add to Cart control is blocked with out-of-stock feedback.
6. Run `npm run test:products`.

## Discovery checks

1. Search for `wireless mouse` and confirm only the mouse remains.
2. Filter by `Peripherals`, sort by price low to high, then use Clear filters.
3. Search for `no-such-hardware` and confirm the no-results message.
4. Open a product card and confirm SKU, full description, price, stock, image, and quantity.
5. Confirm an unknown slug shows the not-found page.
6. Run `npm run test:discovery`.
