import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import BackNavigationGuard from "@/components/auth/BackNavigationGuard";
import CancelOrderButton from "@/components/orders/CancelOrderButton";
import { getAuthenticatedCustomerId } from "@/lib/auth/customer";
import { getCustomerOrder } from "@/lib/orders/queries";
import { displayPaymentMask } from "@/lib/payments/validate";
import { formatInr } from "@/lib/products/catalogue";

export const metadata = {
  title: "Order Summary | Vwon CTC E-commerce App",
};

function formatOrderDate(value) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

async function OrderDetailContent({ params }) {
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
        <h1>Order Summary</h1>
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
      <h1>Order Summary</h1>
      <section className="order-confirmation" data-testid="order-detail">
        <p>
          Order number: <strong>{order.orderNumber}</strong>
        </p>
        <p>Date: {formatOrderDate(order.createdAt)}</p>
        <p>Status: {order.status}</p>
        <p>Payment: {displayPaymentMask(order.paymentMask)}</p>
        <ul className="order-confirmation-items">
          {order.items.map((item) => (
            <li key={item.id}>
              <span>Product: {item.name}</span>
              <span>Qty: {item.quantity}</span>
              <span>Price: {formatInr(item.unitPricePaise)}</span>
              <span>Line total: {formatInr(item.lineTotalPaise)}</span>
            </li>
          ))}
        </ul>
        <p>Subtotal: {formatInr(order.subtotalPaise)}</p>
        <p>Discount: {formatInr(order.discountPaise)}</p>
        <p>Shipping: {formatInr(order.shippingPaise)}</p>
        <p>Tax: {formatInr(order.taxPaise)}</p>
        <p className="cart-grand-total">Grand total: {formatInr(order.totalPaise)}</p>
        <div className="order-history-actions">
          <Link href="/orders" className="continue-shopping" data-testid="back-to-order-history">
            Order History
          </Link>
          <CancelOrderButton orderNumber={order.orderNumber} status={order.status} />
        </div>
      </section>
    </>
  );
}

export default function OrderDetailPage({ params }) {
  return (
    <main id="main-content" className="page-main">
      <Suspense fallback={<p>Loading order...</p>}>
        <OrderDetailContent params={params} />
      </Suspense>
    </main>
  );
}
