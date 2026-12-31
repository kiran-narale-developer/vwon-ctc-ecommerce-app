import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import BackNavigationGuard from "@/components/auth/BackNavigationGuard";
import CheckoutCouponForm from "@/components/checkout/CheckoutCouponForm";
import CheckoutShippingForm from "@/components/checkout/CheckoutShippingForm";
import { getAuthenticatedCustomerId } from "@/lib/auth/customer";
import { listCustomerAddresses } from "@/lib/addresses/queries";
import { getCustomerCart } from "@/lib/cart/get-cart";
import { getCheckoutShipping } from "@/lib/checkout/shipping";
import { formatInr } from "@/lib/products/catalogue";

export const metadata = {
  title: "Checkout | Vwon CTC E-commerce App",
};

async function CheckoutContent() {
  const customerId = await getAuthenticatedCustomerId();
  if (!customerId) {
    redirect("/login");
  }

  const cart = await getCustomerCart(customerId);
  if (cart.items.length === 0) {
    redirect("/cart");
  }

  let addresses = [];
  let shipping = null;
  let loadError = "";

  try {
    [addresses, shipping] = await Promise.all([
      listCustomerAddresses(customerId),
      getCheckoutShipping(customerId),
    ]);
  } catch {
    loadError = "Checkout shipping could not be loaded.";
  }

  return (
    <>
      <BackNavigationGuard />
      <h1>Checkout</h1>
      {loadError ? (
        <p className="product-feedback is-error" role="alert">
          {loadError}
        </p>
      ) : (
      <div className="checkout-layout">
        <CheckoutShippingForm addresses={addresses} initialShipping={shipping} />
        <aside className="cart-totals" data-testid="checkout-totals">
          <CheckoutCouponForm appliedCode={cart.couponCode} />
          <p>
            Subtotal <span data-testid="checkout-subtotal">{formatInr(cart.subtotalPaise)}</span>
          </p>
          <p>
            Discount <span data-testid="checkout-discount">{formatInr(cart.discountPaise)}</span>
          </p>
          <p>
            Shipping <span data-testid="checkout-shipping">{formatInr(cart.shippingPaise)}</span>
          </p>
          <p>
            Tax <span data-testid="checkout-tax">{formatInr(cart.taxPaise)}</span>
          </p>
          <p className="cart-grand-total">
            Grand total <span data-testid="checkout-grand-total">{formatInr(cart.totalPaise)}</span>
          </p>
          <Link href="/cart" className="continue-shopping" data-testid="back-to-cart">
            Back to cart
          </Link>
        </aside>
      </div>
      )}
    </>
  );
}

export default function CheckoutPage() {
  return (
    <main id="main-content" className="page-main">
      <Suspense fallback={<p>Loading checkout...</p>}>
        <CheckoutContent />
      </Suspense>
    </main>
  );
}
