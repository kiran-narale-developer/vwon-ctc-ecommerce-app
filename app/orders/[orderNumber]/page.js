import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import BackNavigationGuard from "@/components/auth/BackNavigationGuard";
import CancelOrderButton from "@/components/orders/CancelOrderButton";
import { getAuthenticatedCustomerId } from "@/lib/auth/customer";
import { getCustomerOrder } from "@/lib/orders/queries";
import {
  cancelRefusalReason,
  displayPaymentStatus,
  formatShippingAddress,
  orderCanCancel,
} from "@/lib/orders/status";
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

  const refusalReason = cancelRefusalReason(order.status);

  return (
    <>
      <BackNavigationGuard />
      <h1>Order Summary</h1>
      <section className="order-confirmation" data-testid="order-detail">
        <p>
          Order number: <strong data-testid="summary-order-number">{order.orderNumber}</strong>
        </p>
        <p>
          Date: <span data-testid="summary-order-date">{formatOrderDate(order.createdAt)}</span>
        </p>
        <p>
          Status: <span data-testid="summary-order-status">{order.status}</span>
        </p>
        <p data-testid="summary-payment-status">
          Payment status: {displayPaymentStatus(order.paymentStatus)}
        </p>
        <p data-testid="summary-payment-mask">Payment: {displayPaymentMask(order.paymentMask)}</p>
        <ul className="order-confirmation-items">
          {order.items.map((item) => (
            <li key={item.id} data-testid={`summary-item-${item.sku}`}>
              <span>Product: {item.name}</span>
              <span>Qty: {item.quantity}</span>
              <span>Price: {formatInr(item.unitPricePaise)}</span>
              <span>Line total: {formatInr(item.lineTotalPaise)}</span>
            </li>
          ))}
        </ul>
        <p>
          Subtotal: <span data-testid="summary-subtotal">{formatInr(order.subtotalPaise)}</span>
        </p>
        <p>
          Coupon: <span data-testid="summary-coupon">{order.couponCode || "None"}</span>
        </p>
        <p>
          Discount: <span data-testid="summary-discount">{formatInr(order.discountPaise)}</span>
        </p>
        <p>
          Shipping: <span data-testid="summary-shipping">{formatInr(order.shippingPaise)}</span>
        </p>
        <p>
          Tax: <span data-testid="summary-tax">{formatInr(order.taxPaise)}</span>
        </p>
        <p className="cart-grand-total">
          Grand total: <span data-testid="summary-total">{formatInr(order.totalPaise)}</span>
        </p>
        <p data-testid="summary-shipping-address">
          Shipping address: {formatShippingAddress(order.shipping)}
        </p>
        {orderCanCancel(order.status) ? null : (
          <p className="product-feedback is-error" data-testid="summary-cancel-reason" role="status">
            {refusalReason}
          </p>
        )}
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
