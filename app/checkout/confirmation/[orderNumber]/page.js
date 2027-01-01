import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import BackNavigationGuard from "@/components/auth/BackNavigationGuard";
import { getAuthenticatedCustomerId } from "@/lib/auth/customer";
import { getCustomerOrder } from "@/lib/orders/queries";
import { displayPaymentMask } from "@/lib/payments/validate";
import { formatInr } from "@/lib/products/catalogue";

export const metadata = {
  title: "Order confirmation | Vwon CTC E-commerce App",
};

function formatOrderDate(value) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatShipping(shipping) {
  return [
    shipping.recipientName,
    shipping.line1,
    shipping.line2,
    `${shipping.city}, ${shipping.stateRegion} ${shipping.postalCode}`,
    shipping.country,
  ]
    .filter(Boolean)
    .join(", ");
}

async function ConfirmationContent({ params }) {
  const customerId = await getAuthenticatedCustomerId();
  if (!customerId) {
    redirect("/login");
  }

  const { orderNumber } = await params;
  let order = null;
  let loadError = "";

  try {
    order = await getCustomerOrder(customerId, orderNumber);
  } catch {
    loadError = "This order could not be loaded.";
  }

  if (loadError) {
    return (
      <>
        <BackNavigationGuard />
        <h1>Your order placed successfully. Thank you.</h1>
        <p className="product-feedback is-error" role="alert">
          {loadError}
        </p>
      </>
    );
  }

  if (!order) {
    notFound();
  }

  return (
    <>
      <BackNavigationGuard />
      <h1>Your order placed successfully. Thank you.</h1>
      <section className="order-confirmation" data-testid="order-confirmation">
        <p>
          Order number:{" "}
          <strong data-testid="confirmation-order-number">{order.orderNumber}</strong>
        </p>
        <p>
          Date: <span data-testid="confirmation-order-date">{formatOrderDate(order.createdAt)}</span>
        </p>
        <p>
          Status: <span data-testid="confirmation-order-status">{order.status}</span>
        </p>
        <p data-testid="confirmation-payment-mask">
          Payment: {displayPaymentMask(order.paymentMask)}
        </p>
        <ul className="order-confirmation-items">
          {order.items.map((item) => (
            <li key={item.id} data-testid={`confirmation-item-${item.sku}`}>
              <span>Product: {item.name}</span>
              <span>Qty: {item.quantity}</span>
              <span>Price: {formatInr(item.unitPricePaise)}</span>
              <span>Line total: {formatInr(item.lineTotalPaise)}</span>
            </li>
          ))}
        </ul>
        <p>
          Subtotal: <span data-testid="confirmation-subtotal">{formatInr(order.subtotalPaise)}</span>
        </p>
        <p>
          Discount: <span data-testid="confirmation-discount">{formatInr(order.discountPaise)}</span>
        </p>
        <p>
          Shipping: <span data-testid="confirmation-shipping">{formatInr(order.shippingPaise)}</span>
        </p>
        <p>
          Tax: <span data-testid="confirmation-tax">{formatInr(order.taxPaise)}</span>
        </p>
        <p className="cart-grand-total">
          Grand total: <span data-testid="confirmation-total">{formatInr(order.totalPaise)}</span>
        </p>
        <p data-testid="confirmation-shipping-summary">
          Deliver to: {formatShipping(order.shipping)}
        </p>
        <Link href="/orders" className="continue-shopping" data-testid="order-history-link">
          Order History
        </Link>
      </section>
    </>
  );
}

export default function OrderConfirmationPage({ params }) {
  return (
    <main id="main-content" className="page-main">
      <Suspense fallback={<p>Loading confirmation...</p>}>
        <ConfirmationContent params={params} />
      </Suspense>
    </main>
  );
}
