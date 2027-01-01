import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import BackNavigationGuard from "@/components/auth/BackNavigationGuard";
import CartLineControls from "@/components/cart/CartLineControls";
import { getAuthenticatedCustomerId } from "@/lib/auth/customer";
import { getCustomerCart } from "@/lib/cart/get-cart";
import { formatInr } from "@/lib/products/catalogue";

export const metadata = {
  title: "Cart | Vwon CTC E-commerce App",
};

async function CartContent() {
  const customerId = await getAuthenticatedCustomerId();
  if (!customerId) {
    redirect("/login");
  }

  const cart = await getCustomerCart(customerId);

  return (
    <>
      <BackNavigationGuard />
      <h1>Cart</h1>
      {cart.items.length === 0 ? (
        <div className="cart-empty" data-testid="cart-empty">
          <p className="cart-empty-message">
            <svg
              className="cart-empty-icon"
              viewBox="0 0 24 24"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M3.5 5.5h1.7l1.2 9.2a1.5 1.5 0 0 0 1.5 1.3h8.8a1.5 1.5 0 0 0 1.5-1.2l1.3-6.3H7.1" />
              <circle cx="9.2" cy="19.2" r="1.3" />
              <circle cx="16.6" cy="19.2" r="1.3" />
            </svg>
            <span>There is nothing to checkout. Add a product</span>
          </p>
          <Link href="/products" className="continue-shopping" data-testid="continue-shopping">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <ul className="cart-lines" data-testid="cart-lines">
            {cart.items.map((item) => (
              <li
                key={item.id}
                className="cart-line"
                data-testid={`cart-line-${item.sku || item.productId}`}
              >
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    width={160}
                    height={120}
                    unoptimized
                    className="cart-line-image"
                  />
                ) : null}
                <div className="cart-line-copy">
                  <h2>{item.name}</h2>
                  <p data-testid={`cart-unit-price-${item.sku}`}>
                    {formatInr(item.unitPricePaise)}
                  </p>
                  <p data-testid={`cart-line-total-${item.sku}`}>
                    Line total {formatInr(item.lineTotalPaise)}
                  </p>
                  {!item.available ? (
                    <p className="product-feedback is-error">
                      This product is not available.
                    </p>
                  ) : null}
                  <CartLineControls
                    productId={item.productId}
                    sku={item.sku || item.productId}
                    quantity={item.quantity}
                    maxQuantity={item.stockQuantity}
                    available={item.available}
                  />
                </div>
              </li>
            ))}
          </ul>
          <aside className="cart-totals" data-testid="cart-totals">
            <p>
              Subtotal <span data-testid="cart-subtotal">{formatInr(cart.subtotalPaise)}</span>
            </p>
            <p>
              Discount <span data-testid="cart-discount">{formatInr(cart.discountPaise)}</span>
            </p>
            <p>
              Shipping <span data-testid="cart-shipping">{formatInr(cart.shippingPaise)}</span>
            </p>
            <p>
              Tax <span data-testid="cart-tax">{formatInr(cart.taxPaise)}</span>
            </p>
            <p className="cart-grand-total">
              Grand total <span data-testid="cart-grand-total">{formatInr(cart.totalPaise)}</span>
            </p>
            <div className="cart-totals-actions">
              <Link href="/checkout" className="checkout-link" data-testid="cart-checkout">
                Checkout
              </Link>
              <Link href="/products" className="continue-shopping" data-testid="continue-shopping">
                Continue Shopping
              </Link>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

export default function CartPage() {
  return (
    <main id="main-content" className="page-main">
      <Suspense fallback={<p>Loading cart...</p>}>
        <CartContent />
      </Suspense>
    </main>
  );
}
