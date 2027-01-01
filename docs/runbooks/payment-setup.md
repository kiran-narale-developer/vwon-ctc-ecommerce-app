# Demo payment setup

US-009 adds a labelled demo payment form on checkout. No real payment gateway is called. Full card numbers and CVV values are not stored or logged.

## Dummy values

- Card number: `4111111111111111`
- Expiry: any future `MM/YY`. Typing `1230` becomes `12/30`.
- CVV: any 3 digits
- Cardholder name: any non-empty name

## Checks

1. Start the app with `npm run dev`.
2. Sign in with `Username1` / `password1`.
3. Add a product, save shipping details, and open `/checkout`.
4. Confirm Shipping details, Coupon code, and Payment appear side by side in that order with matching heights, Payment is on the far right, Place Order and Back to cart sit together at the bottom of Payment, and the payment section shows `Demo payment — no real money will be charged`.
5. Type more than 16 digits in Card number and confirm only 16 digits remain.
6. Click Place Order with empty fields and confirm accessible inline errors in red.
7. Enter a card number, leave another payment field empty, click Place Order, and confirm the card number stays filled.
8. Type `1230` in Expiry and confirm it becomes `12/30`.
9. Enter the dummy values with a future expiry and confirm the payment format is accepted. US-010 Place Order then creates the training order.
10. Run `npm run test:payment`.
