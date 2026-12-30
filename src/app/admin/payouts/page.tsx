import type { Metadata } from "next";
import { AlertTriangle, CheckCircle2, Clock, RefreshCw, Wallet } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { getAdminPayouts } from "@/lib/data";
import { formatPKR } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { AdminPayoutsBoard } from "@/components/admin-payouts-board";

export const metadata: Metadata = {
  title: "Payouts",
  description: "Process instructor payout requests.",
};

export default async function AdminPayoutsPage() {
  await requireRole("admin", "/admin/payouts");
  const payouts = getAdminPayouts();

  const sum = (status: string) =>
    payouts.filter((p) => p.status === status).reduce((total, p) => total + Number(p.amount ?? 0), 0);
  const count = (status: string) => payouts.filter((p) => p.status === status).length;

  const pendingAmount = sum("pending");
  const processingAmount = sum("processing");
  const paidAmount = sum("paid");
  const rejectedAmount = sum("rejected");

  const stats = [
    {
      label: "Pending requests",
      value: formatPKR(pendingAmount),
      sub: `${count("pending")} request${count("pending") === 1 ? "" : "s"} waiting`,
      icon: Clock,
      tone: "bg-amber/25 text-[#8a6a00]",
    },
    {
      label: "In processing",
      value: formatPKR(processingAmount),
      sub: `${count("processing")} being processed`,
      icon: RefreshCw,
      tone: "bg-sky/15 text-sky",
    },
    {
      label: "Paid out",
      value: formatPKR(paidAmount),
      sub: `${count("paid")} completed payout${count("paid") === 1 ? "" : "s"}`,
      icon: CheckCircle2,
      tone: "bg-brand/20 text-[#5f8a00]",
    },
    {
      label: "Rejected",
      value: formatPKR(rejectedAmount),
      sub: `${count("rejected")} rejected request${count("rejected") === 1 ? "" : "s"}`,
      icon: AlertTriangle,
      tone: "bg-coral/15 text-coral",
    },
  ];

  return (
    <section className="py-7 sm:py-9">
      <div className="container-x space-y-6">
        <div>
          <p className="eyebrow">Finance</p>
          <h1 className="mt-2 font-display text-4xl leading-[0.95] font-bold tracking-tight sm:text-5xl">Payouts</h1>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted">
            Send instructors their share. Start processing a request, mark it paid once the transfer is sent, or reject it
            with a clear reason so they can fix their details.
          </p>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          <div className="relative overflow-hidden rounded-[1.5rem] bg-[#0b110d] p-5 text-white shadow-[0_24px_60px_-35px_rgba(12,18,14,0.7)]">
            <div
              className="pointer-events-none absolute -top-14 -right-10 h-40 w-40 rounded-full opacity-30 blur-3xl"
              style={{ background: "radial-gradient(circle, #b6ff3b 0%, transparent 70%)" }}
            />
            <div className="relative flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-extrabold tracking-[0.16em] text-white/45 uppercase">
                  Awaiting payout
                </p>
                <p className="mt-2 font-display text-3xl leading-none font-bold">
                  {formatPKR(pendingAmount + processingAmount)}
                </p>
                <p className="mt-2 text-[11px] font-semibold text-white/50">
                  {count("pending") + count("processing")} open request{count("pending") + count("processing") === 1 ? "" : "s"}
                </p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand text-[#0c120e]">
                <Wallet className="h-4.5 w-4.5" />
              </span>
            </div>
          </div>

          {stats.slice(1).map((s) => {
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

        <AdminPayoutsBoard initialPayouts={payouts} />
      </div>
    </section>
  );
}
