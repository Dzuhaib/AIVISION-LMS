"use client";

import { Percent, Plus, Ticket, Trash2 } from "lucide-react";
import { makeKey } from "@/components/builder-types";
import type { LocalCoupon } from "@/components/builder-types";

export function BuilderCoupons({
  coupons,
  setCoupons,
}: {
  coupons: LocalCoupon[];
  setCoupons: React.Dispatch<React.SetStateAction<LocalCoupon[]>>;
}) {
  function addCoupon() {
    if (coupons.length >= 20) return;
    setCoupons((prev) => [
      ...prev,
      {
        key: makeKey("cp"),
        id: null,
        code: "",
        discountType: "percent",
        value: "10",
        maxUses: "50",
        usedCount: 0,
        active: true,
        expiresAt: "",
      },
    ]);
  }

  function patchCoupon(key: string, patch: Partial<LocalCoupon>) {
    setCoupons((prev) => prev.map((c) => (c.key === key ? { ...c, ...patch } : c)));
  }

  function removeCoupon(key: string) {
    setCoupons((prev) => prev.filter((c) => c.key !== key));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Coupons</p>
          <h2 className="mt-1.5 font-display text-3xl leading-none font-bold">Run a launch offer</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            Create discount codes learners can apply at checkout on this course. Percentage discounts apply to the
            course price; fixed discounts subtract a PKR amount.
          </p>
        </div>
        <button
          type="button"
          onClick={addCoupon}
          disabled={coupons.length >= 20}
          className="btn btn-primary btn-sm shrink-0"
        >
          <Plus className="h-3.5 w-3.5" /> Add coupon
        </button>
      </div>

      {coupons.length === 0 ? (
        <div className="card flex flex-col items-center px-6 py-12 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface text-muted">
            <Ticket className="h-6 w-6" />
          </span>
          <h3 className="mt-4 font-display text-2xl leading-none font-bold">No coupons yet</h3>
          <p className="mt-2 max-w-sm text-xs leading-relaxed text-muted">
            Launch offers are a great way to get your first students. Create a code like LAUNCH20 for 20% off.
          </p>
          <button type="button" onClick={addCoupon} className="btn btn-primary btn-sm mt-4">
            <Plus className="h-3.5 w-3.5" /> Create first coupon
          </button>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {coupons.map((coupon) => (
            <div key={coupon.key} className="card p-4 sm:p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-ink text-brand">
                  <Percent className="h-4.5 w-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor={`coupon-code-${coupon.key}`}
                    className="mb-1 block text-[10px] font-extrabold tracking-wide text-muted uppercase"
                  >
                    Code
                  </label>
                  <input
                    id={`coupon-code-${coupon.key}`}
                    value={coupon.code}
                    onChange={(e) => patchCoupon(coupon.key, { code: e.target.value.toUpperCase() })}
                    maxLength={30}
                    placeholder="e.g. LAUNCH20"
                    className="input h-10 font-mono font-extrabold tracking-wider uppercase"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeCoupon(coupon.key)}
                  title="Remove coupon"
                  aria-label="Remove coupon"
                  className="mt-4 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-card text-muted transition-colors hover:border-coral/40 hover:bg-coral/5 hover:text-coral"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`coupon-type-${coupon.key}`}
                    className="mb-1.5 block text-[10px] font-extrabold tracking-wide text-muted uppercase"
                  >
                    Discount type
                  </label>
                  <select
                    id={`coupon-type-${coupon.key}`}
                    value={coupon.discountType}
                    onChange={(e) =>
                      patchCoupon(coupon.key, { discountType: e.target.value as "percent" | "fixed" })
                    }
                    className="input h-10"
                  >
                    <option value="percent">Percentage off</option>
                    <option value="fixed">Fixed amount (PKR)</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor={`coupon-value-${coupon.key}`}
                    className="mb-1.5 block text-[10px] font-extrabold tracking-wide text-muted uppercase"
                  >
                    Value {coupon.discountType === "percent" ? "(%)" : "(Rs)"}
                  </label>
                  <input
                    id={`coupon-value-${coupon.key}`}
                    type="number"
                    min={1}
                    max={coupon.discountType === "percent" ? 100 : 1_000_000}
                    step={1}
                    inputMode="numeric"
                    value={coupon.value}
                    onChange={(e) => patchCoupon(coupon.key, { value: e.target.value })}
                    className="input h-10"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`coupon-max-${coupon.key}`}
                    className="mb-1.5 block text-[10px] font-extrabold tracking-wide text-muted uppercase"
                  >
                    Usage limit
                  </label>
                  <input
                    id={`coupon-max-${coupon.key}`}
                    type="number"
                    min={1}
                    step={1}
                    inputMode="numeric"
                    value={coupon.maxUses}
                    onChange={(e) => patchCoupon(coupon.key, { maxUses: e.target.value })}
                    className="input h-10"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`coupon-expiry-${coupon.key}`}
                    className="mb-1.5 block text-[10px] font-extrabold tracking-wide text-muted uppercase"
                  >
                    Expires <span className="font-semibold normal-case">(optional)</span>
                  </label>
                  <input
                    id={`coupon-expiry-${coupon.key}`}
                    type="date"
                    value={coupon.expiresAt}
                    onChange={(e) => patchCoupon(coupon.key, { expiresAt: e.target.value })}
                    className="input h-10"
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                <label className="inline-flex cursor-pointer items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={coupon.active}
                    onChange={(e) => patchCoupon(coupon.key, { active: e.target.checked })}
                    className="h-4 w-4 accent-[#5f8a00]"
                  />
                  <span className="text-xs font-extrabold">{coupon.active ? "Active" : "Paused"}</span>
                </label>
                <p className="text-[10px] font-semibold text-muted">
                  {coupon.id ? (
                    <>
                      Redeemed <span className="font-extrabold text-ink">{coupon.usedCount}</span> time
                      {coupon.usedCount === 1 ? "" : "s"}
                    </>
                  ) : (
                    "Not saved yet"
                  )}
                </p>
              </div>
              <p className="mt-2 text-[10px] leading-relaxed text-muted">
                {coupon.id
                  ? "Share this code with learners at checkout. Lowering the usage limit below redeemed count pauses future use."
                  : "Save the course to activate this code for checkout."}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 rounded-2xl bg-surface px-4 py-3 text-[11px] font-semibold text-muted">
        <Ticket className="h-3.5 w-3.5 shrink-0 text-ink" />
        <span>
          Codes are case-insensitive at checkout. You can create up to 20 coupons per course.
        </span>
      </div>
    </div>
  );
}
