export const COUPON_INVALID_MESSAGE = "OOPS that is not the correct coupon code….";
export const COUPON_SUCCESS_MESSAGE = "Coupon code applied successfully";
export const COUPON_ALREADY_APPLIED_MESSAGE = "A coupon is already applied.";

export function normalizeCouponCode(value) {
  return String(value || "")
    .trim()
    .toUpperCase();
}
