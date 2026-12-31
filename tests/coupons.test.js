import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateCouponDiscountPaise,
  couponIsEligible,
} from "../lib/coupons/discount.js";
import { normalizeCouponCode } from "../lib/coupons/normalize.js";
import { calculateCartTotals } from "../lib/pricing/totals.js";

const seedCoupon = {
  code: "VWONCTC",
  discount_type: "percent",
  discount_value: 10,
  min_cart_paise: 0,
  is_active: true,
  eligible_product_ids: null,
  eligible_categories: null,
};

test("trims and uppercases coupon codes", () => {
  assert.equal(normalizeCouponCode(" vwonctc "), "VWONCTC");
  assert.equal(normalizeCouponCode("VWONCTC"), "VWONCTC");
});

test("applies 10 percent half-up and never exceeds the subtotal", () => {
  assert.equal(calculateCouponDiscountPaise(seedCoupon, 79900), 7990);
  assert.equal(calculateCouponDiscountPaise(seedCoupon, 0), 0);
  assert.equal(
    calculateCouponDiscountPaise(
      { ...seedCoupon, discount_type: "fixed", discount_value: 90000 },
      79900,
    ),
    79900,
  );
});

test("recalculates shipping and tax after the coupon discount", () => {
  const discountPaise = calculateCouponDiscountPaise(seedCoupon, 79900);
  const totals = calculateCartTotals(
    [{ unitPricePaise: 79900, quantity: 1 }],
    discountPaise,
  );
  assert.equal(totals.discountPaise, 7990);
  assert.equal(totals.shippingPaise, 9900);
  assert.equal(totals.taxPaise, 12944);
  assert.equal(totals.totalPaise, 71910 + 12944 + 9900);
  assert.ok(totals.totalPaise >= 0);
});

test("rejects inactive, expired, and empty-cart coupons", () => {
  const items = [{ productId: "p1", category: "Peripherals" }];
  assert.equal(
    couponIsEligible(seedCoupon, { subtotalPaise: 79900, items }),
    true,
  );
  assert.equal(
    couponIsEligible(
      { ...seedCoupon, is_active: false },
      { subtotalPaise: 79900, items },
    ),
    false,
  );
  assert.equal(
    couponIsEligible(
      { ...seedCoupon, ends_at: "2020-01-01T00:00:00.000Z" },
      { subtotalPaise: 79900, items },
    ),
    false,
  );
  assert.equal(
    couponIsEligible(seedCoupon, { subtotalPaise: 0, items: [] }),
    false,
  );
});
