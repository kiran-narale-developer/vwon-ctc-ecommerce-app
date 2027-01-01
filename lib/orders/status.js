const CANCELLABLE_STATUSES = new Set(["Pending", "Confirmed", "Processing"]);

export function orderCanCancel(status) {
  return CANCELLABLE_STATUSES.has(status);
}

export function cancelRefusalReason(status) {
  if (orderCanCancel(status)) {
    return "";
  }
  return `This order cannot be cancelled because it is ${status}.`;
}

export function displayPaymentStatus(status) {
  if (status === "simulated_paid") {
    return "Simulated paid";
  }
  if (status === "simulated_failed") {
    return "Simulated failed";
  }
  return status || "Unknown";
}

export function formatShippingAddress(shipping) {
  if (!shipping) {
    return "";
  }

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
