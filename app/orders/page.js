import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import BackNavigationGuard from "@/components/auth/BackNavigationGuard";
import CancelOrderButton from "@/components/orders/CancelOrderButton";
import { getAuthenticatedCustomerId } from "@/lib/auth/customer";
import { listCustomerOrders, readHistoryPage } from "@/lib/orders/queries";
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

async function OrdersContent({ searchParams }) {
  const customerId = await getAuthenticatedCustomerId();
  if (!customerId) {
    redirect("/login");
  }

  const params = await searchParams;
  const page = readHistoryPage(params?.page);
  let history = { orders: [], page, pageSize: 5, total: 0 };
  let loadError = "";

  try {
    history = await listCustomerOrders(customerId, { page });
  } catch {
    loadError = "Orders could not be loaded.";
  }

  const totalPages = Math.max(Math.ceil(history.total / history.pageSize), 1);

  return (
    <>
      <BackNavigationGuard />
      <h1>Order History</h1>
      {loadError ? (
        <p className="product-feedback is-error" role="alert">
          {loadError}
        </p>
      ) : history.total === 0 ? (
        <p data-testid="orders-empty">You have no orders yet.</p>
      ) : (
        <>
          <div className="order-history-wrap">
            <table className="order-history" data-testid="order-history">
              <thead>
                <tr>
                  <th scope="col">Order ID</th>
                  <th scope="col">Product</th>
                  <th scope="col">Qty</th>
                  <th scope="col">Price</th>
                  <th scope="col">Ordered date</th>
                  <th scope="col">Status</th>
                  <th scope="col">Total amount</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {history.orders.map((order) => {
                  const items = order.items.length > 0 ? order.items : [null];
                  return items.map((item, index) => (
                    <tr
                      key={item?.id || `${order.id}-empty`}
                      data-testid={index === 0 ? `order-history-${order.orderNumber}` : undefined}
                    >
                      {index === 0 ? (
                        <td rowSpan={items.length} className="order-history-nowrap">
                          <strong>{order.orderNumber}</strong>
                        </td>
                      ) : null}
                      <td
                        data-testid={
                          item ? `order-history-item-${order.orderNumber}-${item.sku}` : undefined
                        }
                      >
                        {item ? (
                          <div className="order-history-product">
                            <Image
                              src={item.imageUrl}
                              alt={item.name}
                              width={56}
                              height={42}
                              unoptimized
                              className="order-history-image"
                            />
                            <span>{item.name}</span>
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="order-history-nowrap">{item ? item.quantity : "—"}</td>
                      <td className="order-history-nowrap">{item ? formatInr(item.unitPricePaise) : "—"}</td>
                      {index === 0 ? (
                        <>
                          <td rowSpan={items.length} className="order-history-nowrap">
                            {formatOrderDate(order.createdAt)}
                          </td>
                          <td rowSpan={items.length}>{order.status}</td>
                          <td rowSpan={items.length} className="order-history-nowrap">
                            {formatInr(order.totalPaise)}
                          </td>
                          <td rowSpan={items.length}>
                            <div className="order-history-actions">
                              <Link
                                href={`/orders/${order.orderNumber}`}
                                className="continue-shopping"
                                data-testid={`order-view-${order.orderNumber}`}
                              >
                                View
                              </Link>
                              <CancelOrderButton orderNumber={order.orderNumber} status={order.status} />
                            </div>
                          </td>
                        </>
                      ) : null}
                    </tr>
                  ));
                })}
              </tbody>
            </table>
          </div>
          {history.total > history.pageSize ? (
            <nav className="order-history-pagination" aria-label="Order history pages">
              {history.page > 1 ? (
                <Link href={`/orders?page=${history.page - 1}`} data-testid="orders-prev-page">
                  Previous
                </Link>
              ) : (
                <span>Previous</span>
              )}
              <span data-testid="orders-page-status">
                Page {history.page} of {totalPages}
              </span>
              {history.page < totalPages ? (
                <Link href={`/orders?page=${history.page + 1}`} data-testid="orders-next-page">
                  Next
                </Link>
              ) : (
                <span>Next</span>
              )}
            </nav>
          ) : null}
        </>
      )}
    </>
  );
}

export default function OrdersPage({ searchParams }) {
  return (
    <main id="main-content" className="page-main">
      <Suspense fallback={<p>Loading orders...</p>}>
        <OrdersContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
