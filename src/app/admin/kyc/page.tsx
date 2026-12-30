import type { Metadata } from "next";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { getAdminKycList } from "@/lib/data";
import { AdminKycQueue, type AdminKycItem } from "@/components/admin-kyc-queue";

export const metadata: Metadata = {
  title: "KYC verification",
  description: "Review instructor identity documents.",
};

export default async function AdminKycPage() {
  await requireRole("admin", "/admin/kyc");
  const items = getAdminKycList() as AdminKycItem[];
  const pending = items.filter((i) => i.status === "pending").length;
  const verified = items.filter((i) => i.status === "verified").length;
  const rejected = items.filter((i) => i.status === "rejected").length;

  return (
    <section className="py-7 sm:py-9">
      <div className="container-x space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow">Trust &amp; safety</p>
            <h1 className="mt-2 font-display text-4xl leading-[0.95] font-bold tracking-tight sm:text-5xl">
              KYC verification
            </h1>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted">
              Check each instructor&apos;s ID and degree, then approve them to unlock the Verified badge, course
              submissions, and payouts.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber/40 bg-amber/15 px-3 py-1.5 text-[11px] font-extrabold text-[#8a6a00]">
              <Clock className="h-3.5 w-3.5" /> {pending} pending
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/40 bg-brand/15 px-3 py-1.5 text-[11px] font-extrabold text-[#5f8a00]">
              <CheckCircle2 className="h-3.5 w-3.5" /> {verified} verified
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-coral/30 bg-coral/10 px-3 py-1.5 text-[11px] font-extrabold text-coral">
              <XCircle className="h-3.5 w-3.5" /> {rejected} rejected
            </span>
          </div>
        </div>

        <div className="rounded-[1.5rem] border border-line bg-card p-4 sm:px-5">
          <p className="text-[11px] leading-relaxed font-semibold text-muted">
            <span className="font-extrabold text-ink">Review tips:</span> make sure the CNIC/ID is clear and unexpired,
            the name matches the instructor profile, and the degree supports their listed expertise. If something is
            unclear, reject with a specific reason so they can fix it and resubmit.
          </p>
        </div>

        <AdminKycQueue initialItems={items} />
      </div>
    </section>
  );
}
