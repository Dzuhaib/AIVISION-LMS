import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { getAdminReviews } from "@/lib/data";
import { AdminReviewsBoard, type AdminReviewItem } from "@/components/admin-reviews-board";

export const metadata: Metadata = {
  title: "Review moderation",
  description: "Moderate flagged and reported course reviews.",
};

export default async function AdminReviewsPage() {
  await requireRole("admin", "/admin/reviews");
  const reviews = getAdminReviews() as AdminReviewItem[];
  const flagged = reviews.filter((r) => r.flagged).length;
  const hidden = reviews.filter((r) => r.hidden).length;

  return (
    <section className="py-7 sm:py-9">
      <div className="container-x space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow">Community</p>
            <h1 className="mt-2 font-display text-4xl leading-[0.95] font-bold tracking-tight sm:text-5xl">
              Reviews
            </h1>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted">
              Keep course feedback honest and useful. Review flagged comments, hide anything abusive, or remove reviews
              that break community guidelines.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full border border-line bg-card px-3 py-1.5 text-[11px] font-extrabold text-muted">
              <span className="text-ink">{reviews.length}</span> total
            </span>
            <span className="rounded-full border border-coral/30 bg-coral/10 px-3 py-1.5 text-[11px] font-extrabold text-coral">
              <span className="text-ink">{flagged}</span> flagged
            </span>
            <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-[11px] font-extrabold text-muted">
              <span className="text-ink">{hidden}</span> hidden
            </span>
          </div>
        </div>

        <AdminReviewsBoard initialReviews={reviews} />
      </div>
    </section>
  );
}
