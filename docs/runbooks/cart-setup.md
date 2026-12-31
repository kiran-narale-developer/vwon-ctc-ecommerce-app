# Cart setup

US-006 uses the `carts` and `cart_items` tables from the US-004 migration. Totals are calculated on the server in paise.

## Checks

1. Start the app with `npm run dev`.
2. Sign in with `Username1` / `password1`.
3. Open `/cart` with an empty cart and confirm `There is nothing to checkout. Add a product`.
4. Add the same product twice and confirm one line with quantity 2.
5. Change quantity, remove a line, and confirm subtotal, discount, shipping, tax, and grand total.
6. Confirm the header cart count updates and opens `/cart`.
7. Sign in as `Username2` and confirm that cart is separate.
8. Run `npm run test:cart`.
