import type { Metadata } from "next";
import { Clock, Info, Landmark, ShieldCheck, Wallet } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { getCommissionPercent } from "@/lib/data";
import { AdminSettingsForm } from "@/components/admin-settings-form";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage marketplace commission and platform defaults.",
};

const FACTS = [
  { label: "Marketplace", value: "Smart Vision Learning", icon: Info },
  { label: "Currency", value: "Pakistani Rupee (PKR)", icon: Landmark },
  { label: "Minimum payout", value: "Rs 1,000", icon: Wallet },
  { label: "Payout methods", value: "JazzCash · EasyPaisa · Bank Transfer", icon: Wallet },
  { label: "Approvals", value: "Manual review for KYC & courses", icon: ShieldCheck },
  { label: "Payout processing", value: "Managed by admin, off-platform transfer", icon: Clock },
];

export default async function AdminSettingsPage() {
  await requireRole("admin", "/admin/settings");
  const commission = getCommissionPercent();

  return (
    <section className="py-7 sm:py-9">
      <div className="container-x space-y-6">
        <div>
          <p className="eyebrow">Configuration</p>
          <h1 className="mt-2 font-display text-4xl leading-[0.95] font-bold tracking-tight sm:text-5xl">Settings</h1>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted">
            Tune how the marketplace splits revenue between Smart Vision and instructors.
          </p>
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] xl:items-start">
          <div className="space-y-5">
            <AdminSettingsForm initialCommission={commission} />

            <div className="rounded-[1.5rem] border border-line bg-card p-5">
              <p className="eyebrow">How it works</p>
              <ul className="mt-3.5 space-y-3">
                {[
                  "Every paid enrollment is split at checkout using the commission rate active at that moment.",
                  "The instructor's share is added to their available balance once the order is paid.",
                  `With a ${commission}% commission, instructors keep ${100 - commission}% of each sale.`,
                  "Payout requests reserve the requested amount from the available balance until paid or rejected.",
                  "Free courses never generate revenue or a platform fee.",
                ].map((line, i) => (
                  <li key={line} className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface font-display text-[10px] font-bold">
                      {i + 1}
                    </span>
                    <p className="text-[11px] leading-relaxed font-medium text-ink/75">{line}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="border-b border-line p-5">
              <p className="eyebrow">Platform</p>
              <h2 className="mt-1.5 font-display text-2xl leading-none font-bold">Defaults</h2>
            </div>
            <ul className="divide-y divide-line">
              {FACTS.map((fact) => {
                const Icon = fact.icon;
                return (
                  <li key={fact.label} className="flex items-start gap-3 px-5 py-3.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-surface text-muted">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[9px] font-extrabold tracking-wide text-muted uppercase">{fact.label}</p>
                      <p className="mt-0.5 text-[12px] font-bold text-ink/85">{fact.value}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="border-t border-line bg-surface/40 px-5 py-3.5">
              <p className="text-[10px] leading-relaxed font-medium text-muted">
                Checkout, payments, and payouts use a simulated wallet in this build. Persistent configuration lives in
                the local SQLite settings table.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
