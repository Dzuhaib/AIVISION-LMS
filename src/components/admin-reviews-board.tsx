"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Flag,
  Loader2,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import type { Review } from "@/lib/types";
import { timeAgo } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/avatar";

export interface AdminReviewItem extends Review {
  userName: string;
  userEmail: string;
  userAvatarColor: string;
  courseTitle: string;
  courseSlug: string;
}

type Filter = "all" | "flagged" | "hidden" | "visible";

export function AdminReviewsBoard({ initialReviews }: { initialReviews: AdminReviewItem[] }) {
  const [reviews, setReviews] = useState(initialReviews);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const counts = useMemo(
    () => ({
      all: reviews.length,
      flagged: reviews.filter((r) => r.flagged).length,
      hidden: reviews.filter((r) => r.hidden).length,
      visible: reviews.filter((r) => !r.hidden && !r.flagged).length,
    }),
    [reviews]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reviews.filter((r) => {
      if (filter === "flagged" && !r.flagged) return false;
      if (filter === "hidden" && !r.hidden) return false;
      if (filter === "visible" && (r.hidden || r.flagged)) return false;
      if (!q) return true;
      return (
        r.comment.toLowerCase().includes(q) ||
        r.userName.toLowerCase().includes(q) ||
        r.userEmail.toLowerCase().includes(q) ||
        r.courseTitle.toLowerCase().includes(q)
      );
    });
  }, [reviews, filter, query]);

  async function act(review: AdminReviewItem, action: "hide" | "unhide" | "clear_flag" | "delete") {
    setBusy(review.id);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/admin/reviews/${review.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Couldn't update this review.");

      if (action === "delete") {
        setReviews((prev) => prev.filter((r) => r.id !== review.id));
        setConfirmDelete(null);
        setNotice(`Review by ${review.userName} was deleted.`);
      } else {
        setReviews((prev) =>
          prev.map((r) => {
            if (r.id !== review.id) return r;
            if (action === "hide") return { ...r, hidden: true };
            if (action === "unhide") return { ...r, hidden: false, flagged: false, flagReason: null };
            return { ...r, flagged: false, flagReason: null };
          })
        );
        setConfirmDelete(null);
        const messages: Record<string, string> = {
          hide: `Review by ${review.userName} is now hidden from the course page.`,
          unhide: `Review by ${review.userName} is visible again and its flag was cleared.`,
          clear_flag: `Flag cleared on ${review.userName}'s review.`,
        };
        setNotice(messages[action]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't update this review.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "all", label: "All" },
              { key: "flagged", label: "Flagged" },
              { key: "hidden", label: "Hidden" },
              { key: "visible", label: "Visible" },
            ] as { key: Filter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setFilter(tab.key);
                setError("");
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[11px] font-extrabold transition",
                filter === tab.key
                  ? "border-ink bg-ink text-bg"
                  : "border-line bg-card text-muted hover:border-ink/30 hover:text-ink"
              )}
            >
              {tab.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[9px] leading-none font-extrabold",
                  filter === tab.key ? "bg-bg/20 text-bg" : "bg-surface text-muted"
                )}
              >
                {counts[tab.key]}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search reviews, students, courses..."
            aria-label="Search reviews"
            className="input w-full pl-9 text-[12px]"
          />
        </div>
      </div>

      {notice && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-brand/40 bg-brand/10 px-4 py-3 text-[12px] font-semibold text-ink">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5f8a00]" />
          <p className="flex-1">{notice}</p>
          <button type="button" onClick={() => setNotice("")} aria-label="Dismiss" className="text-muted hover:text-ink">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {error && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-coral/40 bg-coral/10 px-4 py-3 text-[12px] font-semibold text-coral">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p className="flex-1">{error}</p>
          <button type="button" onClick={() => setError("")} aria-label="Dismiss" className="hover:opacity-70">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {visible.length === 0 ? (
        <div className="card flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface text-muted">
            <Flag className="h-6 w-6" />
          </span>
          <h3 className="mt-4 font-display text-2xl leading-none font-bold">
            {query.trim() ? "No reviews match your search" : filter === "flagged" ? "No flagged reviews" : "Nothing here yet"}
          </h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
            {query.trim()
              ? "Try a different student, course, or keyword."
              : filter === "flagged"
                ? "The community is behaving. Flagged reviews will show up here for moderation."
                : "Reviews matching this filter will appear here."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((review) => {
            const isBusy = busy === review.id;
            const isConfirming = confirmDelete === review.id;
            return (
              <article key={review.id} className="card p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <Avatar name={review.userName} color={review.userAvatarColor} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[13px] leading-tight font-extrabold">{review.userName}</p>
                        <p className="mt-0.5 truncate text-[10px] font-semibold text-muted">{review.userEmail}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {review.flagged && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-coral/15 px-2.5 py-1 text-[9px] font-extrabold tracking-wide text-coral uppercase">
                            <Flag className="h-3 w-3" /> Flagged
                          </span>
                        )}
                        {review.hidden && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-[9px] font-extrabold tracking-wide text-muted uppercase">
                            <EyeOff className="h-3 w-3" /> Hidden
                          </span>
                        )}
                        <span className="text-[10px] font-semibold text-muted" title={review.createdAt}>
                          {timeAgo(review.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={cn(
                              "h-3.5 w-3.5",
                              n <= review.rating ? "fill-current text-amber" : "text-muted/30"
                            )}
                          />
                        ))}
                      </span>
                      <span className="text-[10px] font-semibold text-muted">on</span>
                      <Link
                        href={`/courses/${review.courseSlug}`}
                        target="_blank"
                        className="text-[11px] font-extrabold hover:underline"
                      >
                        {review.courseTitle}
                      </Link>
                    </div>

                    <p className="mt-2.5 text-[12px] leading-relaxed font-medium text-ink/85">{review.comment}</p>

                    {review.flagged && review.flagReason && (
                      <div className="mt-3 flex items-start gap-2 rounded-2xl border border-coral/25 bg-coral/10 px-3.5 py-2.5 text-[11px] leading-relaxed font-semibold text-coral">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>
                          <span className="font-extrabold">Flag reason:</span> {review.flagReason}
                        </span>
                      </div>
                    )}

                    <div className="mt-3.5 flex flex-wrap items-center gap-2">
                      {review.flagged && !review.hidden && (
                        <button
                          type="button"
                          onClick={() => act(review, "clear_flag")}
                          disabled={busy !== null}
                          className="btn btn-outline btn-sm disabled:opacity-60"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Clear flag
                        </button>
                      )}
                      {review.hidden ? (
                        <button
                          type="button"
                          onClick={() => act(review, "unhide")}
                          disabled={busy !== null}
                          className="btn btn-outline btn-sm disabled:opacity-60"
                        >
                          <Eye className="h-3.5 w-3.5" /> Unhide review
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => act(review, "hide")}
                          disabled={busy !== null}
                          className="btn btn-outline btn-sm disabled:opacity-60"
                        >
                          <EyeOff className="h-3.5 w-3.5" /> Hide review
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(isConfirming ? null : review.id)}
                        disabled={busy !== null}
                        className="btn btn-ghost btn-sm text-coral disabled:opacity-60"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                      {isBusy && <Loader2 className="h-4 w-4 animate-spin text-muted" />}
                    </div>

                    {isConfirming && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-coral/30 bg-coral/5 px-3.5 py-3">
                        <p className="text-[11px] leading-relaxed font-semibold text-ink/80">
                          Delete this review permanently? The student will be notified and this can&apos;t be undone.
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(null)}
                            disabled={isBusy}
                            className="btn btn-ghost btn-sm"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => act(review, "delete")}
                            disabled={isBusy}
                            className="btn btn-danger btn-sm disabled:opacity-60"
                          >
                            {isBusy ? "Deleting..." : "Delete permanently"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
