"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  CreditCard,
  Infinity as InfinityIcon,
  Loader2,
  Lock,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import type { CourseCardData } from "@/lib/types";
import { formatDuration, formatPKR, getCategory } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { CourseArt } from "./course-art";

type CouponHint = { code: string; label: string };
type AppliedCoupon = { code: string; discount: number; amount: number; message: string };

export function CheckoutClient({
  course,
  userName,
  userEmail,
  couponHints,
}: {
  course: CourseCardData;
  userName: string;
  userEmail: string;
  couponHints: CouponHint[];
}) {
  const router = useRouter();
  const [method, setMethod] = useState<"jazzcash" | "easypaisa" | "card">("jazzcash");
  const [phone, setPhone] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [accountName, setAccountName] = useState(userName);
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [redirectTo, setRedirectTo] = useState(`/learn/${course.slug}`);

  const cat = getCategory(course.category);
  const total = coupon ? coupon.amount : course.price;
  const isFree = course.price === 0 || total <= 0;
  const discount = coupon ? coupon.discount : 0;

  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => {
      router.replace(redirectTo);
      router.refresh();
    }, 1800);
    return () => clearTimeout(t);
  }, [done, redirectTo, router]);

  async function applyCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!couponInput.trim() || applyingCoupon) return;
    setApplyingCoupon(true);
    setCouponError(null);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId: course.id, code: couponInput }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.valid) {
        throw new Error(data.message ?? data.error ?? "That coupon code isn't valid.");
      }
      setCoupon({ code: data.code ?? couponInput.trim().toUpperCase(), discount: data.discount, amount: data.amount, message: data.message });
      setCouponInput("");
    } catch (err) {
      setCouponError(err instanceof Error ? err.message : "Could not apply that coupon.");
    } finally {
      setApplyingCoupon(false);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting || done) return;
    setError(null);

    if (!isFree) {
      if (method === "card") {
        const digits = cardNumber.replace(/\D/g, "");
        if (digits.length < 13 || digits.length > 19) return setError("Enter a valid card number.");
        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) return setError("Enter expiry as MM/YY.");
        if (!/^\d{3,4}$/.test(cvc)) return setError("Enter a valid CVC.");
        if (cardName.trim().length < 2) return setError("Enter the name on the card.");
      } else {
        if (!/^03\d{9}$/.test(phone.replace(/\D/g, ""))) return setError("Enter a valid Pakistani mobile number (03XXXXXXXXX).");
        if (accountName.trim().length < 2) return setError("Enter the account holder name.");
      }
    }

    setSubmitting(true);
    try {
      const payload: Record<string, string | null | undefined> = {
        courseId: course.id,
        method: isFree ? "free" : method,
        couponCode: coupon?.code ?? undefined,
      };
      if (!isFree) {
        payload.accountName = (method === "card" ? cardName : accountName).trim();
        if (method === "card") {
          payload.cardNumber = cardNumber.replace(/\D/g, "");
          payload.expiry = expiry;
          payload.cvc = cvc;
        } else {
          payload.phone = phone.replace(/\D/g, "");
        }
      }
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "We couldn't complete your enrollment. Please try again.");
      const dest = data.redirect ?? `/learn/${course.slug}`;
      setRedirectTo(dest);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <section className="container-x flex min-h-[65vh] max-w-xl flex-col items-center justify-center py-16 text-center">
        <div className="relative">
          <span className="absolute inset-0 animate-ping rounded-full bg-brand/30" />
          <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-brand text-[#0c120e]">
            <Check className="h-10 w-10 stroke-[3]" />
          </span>
        </div>
        <p className="mt-7 text-[11px] font-extrabold tracking-[0.18em] text-muted uppercase">Enrollment confirmed</p>
        <h1 className="mt-2 font-display text-4xl leading-[0.95] font-bold tracking-tight text-balance">
          You&apos;re in! <span className="text-muted">Let&apos;s go.</span>
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
          <span className="font-bold text-ink">{course.title}</span> is now in your library. Taking you to your first
          lesson…
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href={redirectTo} className="btn btn-primary btn-lg">
            Start learning now <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/dashboard" className="btn btn-outline btn-lg">
            Go to dashboard
          </Link>
        </div>
        <div className="mt-8 flex items-center gap-2 text-xs font-semibold text-muted">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Redirecting you automatically…
        </div>
      </section>
    );
  }

  return (
    <section className="bg-bg py-6 sm:py-10">
      <div className="container-x">
        <Link
          href={`/courses/${course.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to course
        </Link>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-extrabold tracking-[0.18em] text-muted uppercase">Secure checkout</p>
            <h1 className="mt-1 font-display text-3xl leading-[0.95] font-bold tracking-tight sm:text-4xl">
              Almost yours.
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-muted">
            <span className="flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-brand text-[10px] font-extrabold text-[#0c120e]">1</span>
              Account
            </span>
            <span className="h-px w-4 bg-line" />
            <span className="flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-bg">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-brand text-[10px] font-extrabold text-[#0c120e]">2</span>
              Payment
            </span>
            <span className="h-px w-4 bg-line" />
            <span className="hidden items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 sm:flex">3 Learn</span>
          </div>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_390px] lg:items-start">
          {/* Summary */}
          <aside className="order-first rounded-[1.75rem] border border-line bg-card p-5 shadow-[0_20px_60px_-40px_rgba(12,18,14,0.4)] sm:p-6 lg:sticky lg:top-24 lg:order-2">
            <p className="text-[11px] font-extrabold tracking-[0.16em] text-muted uppercase">Order summary</p>

            <div className="mt-4 flex gap-3.5">
              <CourseArt
                category={course.category}
                title=""
                thumbnail={course.thumbnail}
                className="h-20 w-28 shrink-0 rounded-2xl"
                compact
                titleClassName="hidden"
              />
              <div className="min-w-0">
                <span className="text-[10px] font-extrabold tracking-wide text-muted uppercase">
                  {cat.emoji} {cat.name}
                </span>
                <h2 className="mt-0.5 line-clamp-2 font-display text-base leading-tight font-bold">{course.title}</h2>
                <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-muted">
                  {course.instructorName}
                  {course.instructorVerified && <BadgeCheck className="h-3 w-3 text-sky" />}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-muted">
                  {course.lectureCount} lessons · {formatDuration(course.durationSeconds)}
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-line pt-5">
              {course.price === 0 ? (
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-muted">Course price</span>
                  <span className="font-display text-2xl font-bold text-brand">Free</span>
                </div>
              ) : coupon ? (
                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-muted">Original price</span>
                    <span className="font-bold">{formatPKR(course.price)}</span>
                  </div>
                  <div className="flex items-center justify-between text-brand">
                    <span className="inline-flex items-center gap-1.5 font-bold">
                      <Tag className="h-3.5 w-3.5" /> Coupon {coupon.code}
                    </span>
                    <span className="font-bold">−{formatPKR(coupon.discount)}</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-line pt-3">
                    <span className="font-bold">Total due today</span>
                    <span className="font-display text-2xl font-bold">
                      {total === 0 ? <span className="text-brand">Free</span> : formatPKR(total)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-muted">Total due today</span>
                  <span className="font-display text-2xl font-bold">{formatPKR(course.price)}</span>
                </div>
              )}
            </div>

            {course.price > 0 && !coupon && (
              <div className="mt-5 border-t border-line pt-4">
                <form onSubmit={applyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                    <input
                      value={couponInput}
                      onChange={(e) => {
                        setCouponInput(e.target.value.toUpperCase());
                        setCouponError(null);
                      }}
                      placeholder="Coupon code"
                      className="input h-10 pl-9 text-xs font-bold tracking-wide uppercase"
                      aria-label="Coupon code"
                      disabled={applyingCoupon}
                    />
                  </div>
                  <button type="submit" disabled={applyingCoupon || !couponInput.trim()} className="btn btn-dark h-10 px-4 text-xs">
                    {applyingCoupon ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Apply"}
                  </button>
                </form>
                {couponError && <p className="mt-2 text-xs font-semibold text-coral">{couponError}</p>}
                {couponHints.length > 0 && !couponError && (
                  <p className="mt-2.5 text-[11px] font-medium text-muted">
                    Demo codes:{" "}
                    {couponHints.map((h, i) => (
                      <button
                        key={h.code}
                        type="button"
                        onClick={() => setCouponInput(h.code)}
                        className="font-bold text-ink underline decoration-brand decoration-2 underline-offset-2"
                      >
                        {h.code}
                        {i < couponHints.length - 1 ? ", " : ""}
                      </button>
                    ))}
                  </p>
                )}
              </div>
            )}

            {coupon && (
              <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-brand/30 bg-brand/10 px-3.5 py-2.5">
                <p className="flex items-center gap-1.5 text-xs font-bold text-ink">
                  <Check className="h-3.5 w-3.5" /> {coupon.message}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCoupon(null);
                    setCouponInput("");
                    setCouponError(null);
                  }}
                  className="flex h-6 w-6 items-center justify-center rounded-full text-muted transition-colors hover:bg-card hover:text-ink"
                  aria-label="Remove coupon"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <ul className="mt-5 space-y-2 border-t border-line pt-4 text-xs font-semibold text-muted">
              <li className="flex items-center gap-2">
                <InfinityIcon className="h-3.5 w-3.5 text-ink" /> Lifetime access, including future updates
              </li>
              <li className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-ink" /> Certificate of completion with QR verification
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-ink" /> Learn at your own pace on any device
              </li>
            </ul>
          </aside>

          {/* Payment */}
          <div className="space-y-5 lg:order-1">
            <div className="rounded-[1.75rem] border border-line bg-card p-5 sm:p-6">
              <p className="text-[11px] font-extrabold tracking-[0.16em] text-muted uppercase">Account</p>
              <div className="mt-3 flex items-center gap-3 rounded-2xl bg-surface p-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink font-display text-sm font-bold text-bg">
                  {userName.slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{userName}</p>
                  <p className="truncate text-xs font-medium text-muted">{userEmail}</p>
                </div>
                <span className="ml-auto hidden rounded-full bg-brand/15 px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-[#5f8a00] uppercase sm:inline-flex">
                  Signed in
                </span>
              </div>
            </div>

            <form onSubmit={onSubmit} className="rounded-[1.75rem] border border-line bg-card p-5 sm:p-6" noValidate>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-extrabold tracking-[0.16em] text-muted uppercase">Payment method</p>
                  <h2 className="mt-1 font-display text-2xl leading-none font-bold">How do you want to pay?</h2>
                </div>
                <span className="hidden h-10 w-10 items-center justify-center rounded-full bg-surface text-muted sm:flex">
                  <Lock className="h-4 w-4" />
                </span>
              </div>

              {isFree ? (
                <div className="mt-5 flex items-start gap-3 rounded-2xl border border-brand/30 bg-brand/10 p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-[#0c120e]">
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-extrabold">
                      {course.price === 0 ? "This course is completely free" : "100% covered by your coupon"}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      No payment details needed. Hit enroll and start learning right away.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
                    {[
                      { id: "jazzcash", name: "JazzCash", hint: "Mobile wallet", emoji: "📱", icon: Smartphone },
                      { id: "easypaisa", name: "EasyPaisa", hint: "Mobile wallet", emoji: "💚", icon: Smartphone },
                      { id: "card", name: "Card", hint: "Visa · Mastercard", emoji: "💳", icon: CreditCard },
                    ].map((m) => {
                      const active = method === m.id;
                      const Icon = m.icon;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setMethod(m.id as typeof method)}
                          className={cn(
                            "relative flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all sm:flex-col sm:items-start",
                            active
                              ? "border-ink bg-surface shadow-[0_0_0_1px_var(--ink)]"
                              : "border-line hover:border-ink/30"
                          )}
                          aria-pressed={active}
                        >
                          <span
                            className={cn(
                              "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg",
                              active ? "bg-brand text-[#0c120e]" : "bg-surface"
                            )}
                          >
                            {m.emoji}
                          </span>
                          <span className="min-w-0">
                            <span className="block text-xs font-extrabold">{m.name}</span>
                            <span className="mt-0.5 flex items-center gap-1 text-[10px] font-semibold text-muted">
                              <Icon className="hidden h-3 w-3 sm:block" /> {m.hint}
                            </span>
                          </span>
                          {active && (
                            <span className="absolute top-3 right-3 flex h-4 w-4 items-center justify-center rounded-full bg-ink text-bg">
                              <Check className="h-2.5 w-2.5 stroke-[3]" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-5 grid gap-4">
                    {method === "card" ? (
                      <>
                        <div>
                          <label htmlFor="card-name" className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase">
                            Name on card
                          </label>
                          <input
                            id="card-name"
                            value={cardName}
                            onChange={(e) => setCardName(e.target.value)}
                            placeholder="Ayesha Khan"
                            autoComplete="cc-name"
                            className="input"
                            disabled={submitting}
                          />
                        </div>
                        <div>
                          <label htmlFor="card-number" className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase">
                            Card number
                          </label>
                          <div className="relative">
                            <CreditCard className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
                            <input
                              id="card-number"
                              value={cardNumber}
                              onChange={(e) => {
                                const digits = e.target.value.replace(/\D/g, "").slice(0, 19);
                                setCardNumber(digits.replace(/(\d{4})(?=\d)/g, "$1 "));
                              }}
                              placeholder="4242 4242 4242 4242"
                              inputMode="numeric"
                              autoComplete="cc-number"
                              className="input pl-10 tracking-wide"
                              disabled={submitting}
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label htmlFor="card-expiry" className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase">
                              Expiry
                            </label>
                            <input
                              id="card-expiry"
                              value={expiry}
                              onChange={(e) => {
                                const raw = e.target.value.replace(/\D/g, "").slice(0, 4);
                                setExpiry(raw.length > 2 ? `${raw.slice(0, 2)}/${raw.slice(2)}` : raw);
                              }}
                              placeholder="MM/YY"
                              inputMode="numeric"
                              autoComplete="cc-exp"
                              className="input"
                              disabled={submitting}
                            />
                          </div>
                          <div>
                            <label htmlFor="card-cvc" className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase">
                              CVC
                            </label>
                            <input
                              id="card-cvc"
                              value={cvc}
                              onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))}
                              placeholder="123"
                              inputMode="numeric"
                              autoComplete="cc-csc"
                              className="input"
                              disabled={submitting}
                            />
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <label htmlFor="wallet-name" className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase">
                            Account holder name
                          </label>
                          <input
                            id="wallet-name"
                            value={accountName}
                            onChange={(e) => setAccountName(e.target.value)}
                            placeholder="Name registered on your wallet"
                            autoComplete="name"
                            className="input"
                            disabled={submitting}
                          />
                        </div>
                        <div>
                          <label htmlFor="wallet-phone" className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase">
                            {method === "jazzcash" ? "JazzCash" : "EasyPaisa"} mobile number
                          </label>
                          <div className="relative">
                            <Smartphone className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
                            <input
                              id="wallet-phone"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 11))}
                              placeholder="03XX XXXXXXX"
                              inputMode="tel"
                              autoComplete="tel"
                              className="input pl-10 tracking-wide"
                              disabled={submitting}
                            />
                          </div>
                          <p className="mt-1.5 text-[11px] font-medium text-muted">
                            A payment request will be sent to this number (simulated in this demo).
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                </>
              )}

              {error && (
                <p role="alert" className="mt-4 rounded-xl border border-coral/30 bg-coral/10 px-3.5 py-2.5 text-sm font-semibold text-coral">
                  {error}
                </p>
              )}

              <button type="submit" disabled={submitting} className="btn btn-primary btn-lg mt-5 w-full">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> {isFree ? "Enrolling you…" : "Processing payment…"}
                  </>
                ) : (
                  <>
                    {isFree ? "Enroll for free" : `Pay ${formatPKR(total)} & enroll`}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
              <p className="mt-3 text-center text-[11px] leading-relaxed font-medium text-muted">
                <Lock className="mr-1 inline h-3 w-3" />
                Payments are simulated for this demo — no real money is charged.
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
