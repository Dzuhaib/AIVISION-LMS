"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Loader2, Wallet } from "lucide-react";
import { formatPKR } from "@/lib/constants";

const METHODS = ["JazzCash", "EasyPaisa", "Bank Transfer"] as const;
const MIN_WITHDRAWAL = 1000;

export function PayoutRequestForm({
  available,
  kycVerified,
  kycStatus,
}: {
  available: number;
  kycVerified: boolean;
  kycStatus: string;
}) {
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<(typeof METHODS)[number]>("JazzCash");
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const canWithdraw = kycVerified && available >= MIN_WITHDRAWAL;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setSuccess(null);
    if (!kycVerified) {
      setError("Your KYC must be verified before requesting a payout.");
      return;
    }
    const amountNumber = Number(amount);
    if (!Number.isFinite(amountNumber) || !Number.isInteger(amountNumber) || amountNumber < MIN_WITHDRAWAL) {
      setError(`Minimum withdrawal is ${formatPKR(MIN_WITHDRAWAL)}. Enter a whole number amount.`);
      return;
    }
    if (amountNumber > available) {
      setError(`Your available balance is ${formatPKR(available)}.`);
      return;
    }
    if (details.trim().length < 5) {
      setError("Enter your account details (account title and number / IBAN).");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/instructor/payouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: amountNumber, method, accountDetails: details.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Could not request a payout. Please try again.");
      setSuccess(
        `Payout request for ${formatPKR(amountNumber)} submitted via ${method}. Our team will process it shortly.`
      );
      setAmount("");
      setDetails("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function fillAll() {
    if (available >= MIN_WITHDRAWAL) setAmount(String(Math.floor(available)));
  }

  const detailsPlaceholder =
    method === "Bank Transfer"
      ? "Bank name · Account title · IBAN / account number"
      : `${method} number (03XX-XXXXXXX) and account title`;

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink text-brand">
          <Wallet className="h-4 w-4" />
        </span>
        <div>
          <p className="eyebrow">Withdraw earnings</p>
          <h2 className="mt-1 font-display text-2xl leading-none font-bold">Request a payout</h2>
        </div>
      </div>

      {!kycVerified ? (
        <div className="mt-5 rounded-2xl border border-amber/35 bg-amber/12 p-4 text-[#6b5200]">
          <p className="flex items-start gap-2.5 text-xs leading-relaxed font-semibold">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            {kycStatus === "pending"
              ? "Your KYC is under review. Payout requests unlock as soon as your identity is verified."
              : kycStatus === "rejected"
                ? "Your KYC needs changes before payouts are unlocked. Fix and resubmit your verification."
                : "Verify your identity to unlock payouts to JazzCash, EasyPaisa, or your bank."}
          </p>
          <Link href="/instructor/onboarding" className="btn btn-dark btn-sm mt-3">
            {kycStatus === "pending" ? "View KYC status" : kycStatus === "rejected" ? "Fix & resubmit KYC" : "Complete KYC"}
          </Link>
        </div>
      ) : available < MIN_WITHDRAWAL ? (
        <div className="mt-5 rounded-2xl border border-line bg-surface p-4">
          <p className="text-xs leading-relaxed font-semibold text-muted">
            Your available balance is <span className="font-extrabold text-ink">{formatPKR(available)}</span>. The
            minimum withdrawal is {formatPKR(MIN_WITHDRAWAL)} — you need{" "}
            <span className="font-extrabold text-ink">{formatPKR(MIN_WITHDRAWAL - available)}</span> more in sales
            before you can request a payout.
          </p>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-5 space-y-4" noValidate>
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="payout-amount" className="text-xs font-extrabold tracking-wide text-ink uppercase">
                Amount (PKR)
              </label>
              <button
                type="button"
                onClick={fillAll}
                disabled={loading}
                className="text-[10px] font-extrabold text-ink underline decoration-brand decoration-2 underline-offset-2 hover:decoration-ink disabled:opacity-40"
              >
                Withdraw all ({formatPKR(Math.floor(available))})
              </button>
            </div>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-xs font-extrabold text-muted">
                Rs
              </span>
              <input
                id="payout-amount"
                type="number"
                min={MIN_WITHDRAWAL}
                max={available}
                step={1}
                inputMode="numeric"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={String(MIN_WITHDRAWAL)}
                className="input pl-9 font-extrabold"
                disabled={loading}
              />
            </div>
            <p className="mt-1.5 text-[10px] font-semibold text-muted">
              Available {formatPKR(available)} · minimum {formatPKR(MIN_WITHDRAWAL)}
            </p>
          </div>

          <div>
            <label htmlFor="payout-method" className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase">
              Payout method
            </label>
            <select
              id="payout-method"
              value={method}
              onChange={(e) => setMethod(e.target.value as (typeof METHODS)[number])}
              className="input"
              disabled={loading}
            >
              {METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="payout-details" className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase">
              Account details
            </label>
            <textarea
              id="payout-details"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={3}
              maxLength={300}
              placeholder={detailsPlaceholder}
              className="input resize-y"
              disabled={loading}
            />
            <p className="mt-1.5 text-[10px] font-semibold text-muted">
              Use an account registered in your own name. Details are only shared with the Smart Vision payout team.
            </p>
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-coral/30 bg-coral/10 px-3.5 py-2.5 text-xs font-semibold text-coral">
              {error}
            </p>
          )}

          {success && (
            <p role="status" className="flex items-start gap-2 rounded-xl border border-brand/40 bg-brand/12 px-3.5 py-2.5 text-xs font-bold text-[#4f7400]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{success}</span>
            </p>
          )}

          <button type="submit" disabled={loading || !canWithdraw} className="btn btn-primary w-full">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Submitting request…
              </>
            ) : (
              <>
                <Wallet className="h-4 w-4" /> Request payout
              </>
            )}
          </button>
          <p className="text-center text-[10px] font-medium text-muted">
            Payouts are reviewed and processed by the Smart Vision admin team.
          </p>
        </form>
      )}
    </div>
  );
}
