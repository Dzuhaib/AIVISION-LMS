import { getDb } from "./db";

export interface CouponResult {
  valid: boolean;
  discount: number;
  amount: number;
  code: string | null;
  message: string;
}

export function evaluateCoupon(courseId: string, price: number, rawCode: string | undefined | null): CouponResult {
  const code = (rawCode ?? "").trim().toUpperCase();
  if (!code) return { valid: false, discount: 0, amount: price, code: null, message: "Enter a coupon code." };
  if (price <= 0) return { valid: false, discount: 0, amount: 0, code: null, message: "Free courses don't need a coupon." };

  const row = getDb()
    .prepare("SELECT * FROM coupons WHERE course_id = ? AND UPPER(code) = ?")
    .get(courseId, code) as Record<string, any> | undefined;
  if (!row) return { valid: false, discount: 0, amount: price, code, message: "That coupon code isn't valid for this course." };
  if (!row.active) return { valid: false, discount: 0, amount: price, code, message: "This coupon is no longer active." };
  if (row.expires_at && new Date(row.expires_at).getTime() < Date.now()) {
    return { valid: false, discount: 0, amount: price, code, message: "This coupon has expired." };
  }
  if (row.used_count >= row.max_uses) {
    return { valid: false, discount: 0, amount: price, code, message: "This coupon has reached its usage limit." };
  }

  let discount = row.discount_type === "percent" ? Math.round((price * row.value) / 100) : Number(row.value);
  discount = Math.max(0, Math.min(price, discount));
  return {
    valid: true,
    discount,
    amount: price - discount,
    code,
    message: row.discount_type === "percent" ? `${row.value}% off applied` : `Rs ${row.value} off applied`,
  };
}
