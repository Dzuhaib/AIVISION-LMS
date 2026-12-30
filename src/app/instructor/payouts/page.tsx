import type { Metadata } from "next";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { requireRole } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getInstructorBalance, getPayoutsByInstructor } from "@/lib/data";
import { formatDate, formatPKR, timeAgo } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { PayoutRequestForm } from "@/components/payout-request-form";

export const metadata: Metadata = {
  title: "Payouts",
  description: "Track your earnings and request withdrawals.",
};

const STATUS_META: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-amber/20 text-[#8a6a00]" },
  processing: { label: "Processing", className: "bg-sky/15 text-sky" },
  paid: { label: "Paid", className: "bg-brand/20 text-[#5f8a00]" },
  rejected: { label: "Rejected", className: "bg-coral/15 text-coral" },
};

const STEPS = [
  "You request a withdrawal from your available balance (minimum Rs 1,000).",
  "The Smart Vision admin team reviews and processes it.",
  "Funds are sent to your JazzCash, EasyPaisa, or bank account.",
];

export default async function InstructorPayoutsPage() {
  const user = await requireRole("instructor", "/instructor/payouts");
  const balance = getInstructorBalance(user.id);
  const payouts = getPayoutsByInstructor(user.id);

  const profile = getDb().prepare("SELECT status FROM instructor_profiles WHERE user_id = ?").get(user.id) as
    | { status: string }
    | undefined;
  const kycStatus = profile?.status ?? "not_started";
  const kycVerified = kycStatus === "verified";
  const pendingAmount = Math.max(0, balance.reserved - balance.paidOut);

  return (
    <section className="py-7 sm:py-9">
      <div className="container-x space-y-6">
        <div>
          <p className="eyebrow">Earnings</p>
          <h1 className="mt-2 font-display text-4xl leading-[0.95] font-bold tracking-tight sm:text-5xl">Payouts</h1>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted">
            You keep 80% of every paid enrollment. Track what you&apos;ve earned and withdraw to JazzCash, EasyPaisa, or
            your bank.
          </p>
        </div>

        {/* Balance stats */}
        <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          <div className="relative overflow-hidden rounded-[1.5rem] bg-[#0b110d] p-5 text-white shadow-[0_24px_60px_-35px_rgba(12,18,14,0.7)]">
            <div
              className="pointer-events-none absolute -top-14 -right-10 h-40 w-40 rounded-full opacity-30 blur-3xl"
              style={{ background: "radial-gradient(circle, #b6ff3b 0%, transparent 70%)" }}
            />
            <div className="relative flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-extrabold tracking-[0.16em] text-white/45 uppercase">
                  Available balance
                </p>
                <p className="mt-2 font-display text-3xl leading-none font-bold">{formatPKR(balance.available)}</p>
                <p className="mt-2 text-[11px] font-semibold text-white/50">Ready to withdraw</p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand text-[#0c120e]">
                <Wallet className="h-4.5 w-4.5" />
              </span>
            </div>
          </div>

          {[
            {
              label: "Total earned",
              value: formatPKR(balance.totalEarned),
              sub: "Your 80% share, all time",
              icon: TrendingUp,
              tone: "bg-brand/20 text-[#5f8a00]",
            },
            {
              label: "Pending payouts",
              value: formatPKR(pendingAmount),
              sub: "Requested, not yet paid",
              icon: Clock,
              tone: "bg-amber/20 text-[#8a6a00]",
            },
            {
              label: "Paid out",
              value: formatPKR(balance.paidOut),
              sub: "Completed withdrawals",
              icon: CheckCircle2,
              tone: "bg-sky/10 text-sky",
            },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-extrabold tracking-[0.16em] text-muted uppercase">{s.label}</p>
                    <p className="mt-2 font-display text-3xl leading-none font-bold">{s.value}</p>
                    <p className="mt-2 text-[11px] font-semibold text-muted">{s.sub}</p>
                  </div>
                  <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl", s.tone)}>
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,380px)_minmax(0,1fr)] xl:items-start">
          <div className="space-y-4">
            <PayoutRequestForm available={balance.available} kycVerified={kycVerified} kycStatus={kycStatus} />

            <div className="rounded-[1.5rem] border border-line bg-card p-5">
              <p className="eyebrow">How payouts work</p>
              <ul className="mt-3.5 space-y-3">
                {STEPS.map((step, i) => (
                  <li key={step} className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface font-display text-[10px] font-bold">
                      {i + 1}
                    </span>
                    <p className="text-[11px] leading-relaxed font-medium text-ink/75">{step}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-5 sm:p-6">
              <div>
                <p className="eyebrow">History</p>
                <h2 className="mt-1.5 font-display text-2xl leading-none font-bold">Payout requests</h2>
              </div>
              <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-[11px] font-extrabold text-muted">
                {payouts.length} request{payouts.length === 1 ? "" : "s"}
              </span>
            </div>

            {payouts.length === 0 ? (
              <div className="flex flex-col items-center px-6 py-14 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface text-muted">
                  <Wallet className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-2xl leading-none font-bold">No payouts yet</h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
                  Once you request a withdrawal, you&apos;ll be able to track its status here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-line">
                {payouts.map((payout) => {
                  const meta = STATUS_META[payout.status] ?? STATUS_META.pending;
                  const StatusIcon =
                    payout.status === "processing" ? Loader2 : payout.status === "paid" ? CheckCircle2 : payout.status === "rejected" ? AlertTriangle : Clock;
                  return (
                    <div key={payout.id} className="p-4 sm:p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                          <span
                            className={cn(
                              "flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl",
                              payout.status === "paid"
                                ? "bg-brand/20 text-[#5f8a00]"
                                : payout.status === "rejected"
                                  ? "bg-coral/15 text-coral"
                                  : payout.status === "processing"
                                    ? "bg-sky/15 text-sky"
                                    : "bg-amber/20 text-[#8a6a00]"
                            )}
                          >
                            <StatusIcon className={cn("h-4.5 w-4.5", payout.status === "processing" && "animate-spin")} />
                          </span>
                          <div className="min-w-0">
                            <p className="font-display text-xl leading-none font-bold">{formatPKR(payout.amount)}</p>
                            <p className="mt-1 text-[11px] font-semibold text-muted">
                              {payout.method} · Requested {timeAgo(payout.requestedAt)}
                            </p>
                            <p className="mt-0.5 text-[10px] font-medium text-muted/80">
                              {formatDate(payout.requestedAt)}
                              {payout.processedAt ? ` · Processed ${formatDate(payout.processedAt)}` : ""}
                            </p>
                          </div>
                        </div>
                        <span className={cn("rounded-full px-2.5 py-1 text-[10px] font-extrabold tracking-wide uppercase", meta.className)}>
                          {meta.label}
                        </span>
                      </div>

                      <div className="mt-3 rounded-2xl bg-surface/70 px-3.5 py-3">
                        <p className="text-[10px] font-extrabold tracking-wide text-muted uppercase">Account details</p>
                        <p className="mt-1 text-[11px] leading-relaxed font-semibold break-words text-ink/80">
                          {payout.accountDetails}
                        </p>
                      </div>

                      {payout.note && (
                        <div
                          className={cn(
                            "mt-3 flex items-start gap-2 rounded-2xl border px-3.5 py-2.5 text-[11px] leading-relaxed font-semibold",
                            payout.status === "rejected"
                              ? "border-coral/30 bg-coral/10 text-coral"
                              : "border-line bg-surface text-muted"
                          )}
                        >
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>{payout.note}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
