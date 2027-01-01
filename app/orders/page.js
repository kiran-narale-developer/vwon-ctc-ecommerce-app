import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import BackNavigationGuard from "@/components/auth/BackNavigationGuard";
import { getAuthenticatedCustomerId } from "@/lib/auth/customer";
import { listCustomerOrders } from "@/lib/orders/queries";
import { formatInr } from "@/lib/products/catalogue";

export const metadata = {
  title: "Orders | Vwon CTC E-commerce App",
};

function formatOrderDate(value) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

async function OrdersContent() {
  const customerId = await getAuthenticatedCustomerId();
  if (!customerId) {
    redirect("/login");
  }

  let orders = [];
  let loadError = "";

  try {
    orders = await listCustomerOrders(customerId);
  } catch {
    loadError = "Orders could not be loaded.";
  }

  return (
    <>
      <BackNavigationGuard />
      <h1>Order History</h1>
      {loadError ? (
        <p className="product-feedback is-error" role="alert">
          {loadError}
        </p>
      ) : orders.length === 0 ? (
        <p data-testid="orders-empty">You have no orders yet.</p>
      ) : (
        <ul className="order-history" data-testid="order-history">
          {orders.map((order) => (
            <li key={order.id} data-testid={`order-history-${order.orderNumber}`}>
              <Link href={`/checkout/confirmation/${order.orderNumber}`}>
                {order.orderNumber}
              </Link>
              <span>{formatOrderDate(order.createdAt)}</span>
              <span>{order.status}</span>
              <span>{formatInr(order.totalPaise)}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function OrdersPage() {
  return (
    <main id="main-content" className="page-main">
      <Suspense fallback={<p>Loading orders...</p>}>
        <OrdersContent />
      </Suspense>
    </main>
  );
}
