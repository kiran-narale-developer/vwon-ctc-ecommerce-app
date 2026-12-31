export const SHIPPING_PAISE = 9900;
export const FREE_SHIPPING_THRESHOLD_PAISE = 200000;
export const TAX_PERCENT = 18;

export function roundHalfUpDivide(numerator, denominator) {
  return Math.floor((numerator + Math.floor(denominator / 2)) / denominator);
}

export function calculateCartTotals(items, discountPaise = 0) {
  const subtotalPaise = items.reduce(
    (sum, item) => sum + item.unitPricePaise * item.quantity,
    0,
  );
  const safeDiscount = Math.min(Math.max(Number(discountPaise) || 0, 0), subtotalPaise);
  const merchandisePaise = subtotalPaise - safeDiscount;
  const shippingPaise =
    items.length === 0 || merchandisePaise >= FREE_SHIPPING_THRESHOLD_PAISE
      ? 0
      : SHIPPING_PAISE;
  const taxPaise = roundHalfUpDivide(merchandisePaise * TAX_PERCENT, 100);

  return {
    subtotalPaise,
    discountPaise: safeDiscount,
    shippingPaise,
    taxPaise,
    totalPaise: merchandisePaise + taxPaise + shippingPaise,
  };
}

export function cartItemCount(items) {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}
