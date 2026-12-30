"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BadgeCheck, Flag, Loader2, MessageCircle, Send, Star, ThumbsUp } from "lucide-react";
import type { Review, User } from "@/lib/types";
import { timeAgo } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Avatar } from "./avatar";
import { RatingStars } from "./rating-stars";

export function ReviewSection({
  courseId,
  courseSlug,
  initialReviews,
  user,
  enrolled,
  canReply,
}: {
  courseId: string;
  courseSlug: string;
  initialReviews: Review[];
  user: User | null;
  enrolled: boolean;
  canReply: boolean;
}) {
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [formError, setFormError] = useState("");
  const [formSaved, setFormSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [listError, setListError] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replyBusy, setReplyBusy] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const myExisting = reviews.find((r) => r.userId === user?.id);
  const [initializedFor, setInitializedFor] = useState<string | null>(null);

  useEffect(() => {
    if (myExisting && initializedFor !== myExisting.id) {
      setRating(myExisting.rating);
      setComment(myExisting.comment);
      setInitializedFor(myExisting.id);
    }
  }, [myExisting, initializedFor]);

  const stats = useMemo(() => {
    const count = reviews.length;
    const average = count ? reviews.reduce((s, r) => s + r.rating, 0) / count : 0;
    const distribution = [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: reviews.filter((r) => r.rating === star).length,
    }));
    return { count, average, distribution };
  }, [reviews]);

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setFormSaved(false);
    if (!rating) {
      setFormError("Pick a star rating first.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error ?? "Could not save your review.");
        return;
      }
      const existing = reviews.find((r) => r.userId === user?.id);
      const now = new Date().toISOString();
      const saved: Review = {
        id: data.reviewId,
        userId: user!.id,
        courseId,
        rating,
        comment: comment.trim(),
        helpfulCount: existing?.helpfulCount ?? 0,
        flagged: false,
        flagReason: null,
        hidden: false,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
        userName: user!.name,
        userAvatarColor: user!.avatarColor,
        helpfulByMe: existing?.helpfulByMe ?? false,
        replies: existing?.replies ?? [],
      };
      setReviews((prev) => (existing ? prev.map((r) => (r.id === existing.id ? saved : r)) : [saved, ...prev]));
      setFormSaved(true);
      setTimeout(() => setFormSaved(false), 3000);
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleHelpful(review: Review) {
    if (!user) {
      setListError("Log in to mark reviews as helpful.");
      return;
    }
    setBusyId(review.id);
    setListError("");
    try {
      const res = await fetch(`/api/reviews/${review.id}/helpful`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setListError(data.error ?? "Could not update vote.");
        return;
      }
      setReviews((prev) =>
        prev.map((r) =>
          r.id === review.id ? { ...r, helpfulByMe: data.helpfulByMe, helpfulCount: data.helpfulCount } : r
        )
      );
    } finally {
      setBusyId(null);
    }
  }

  async function flagReview(review: Review) {
    if (!user) {
      setListError("Log in to report a review.");
      return;
    }
    if (!window.confirm("Report this review to moderators as spam or abuse?")) return;
    setBusyId(review.id);
    setListError("");
    try {
      const res = await fetch(`/api/reviews/${review.id}/flag`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "Reported by a learner" }),
      });
      if (res.ok) {
        setReviews((prev) => prev.map((r) => (r.id === review.id ? { ...r, flagged: true } : r)));
      }
    } finally {
      setBusyId(null);
    }
  }

  async function submitReply(reviewId: string) {
    if (!replyText.trim()) return;
    setReplyBusy(true);
    setListError("");
    try {
      const res = await fetch(`/api/reviews/${reviewId}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: replyText }),
      });
      const data = await res.json();
      if (!res.ok) {
        setListError(data.error ?? "Could not post reply.");
        return;
      }
      setReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? { ...r, replies: [...(r.replies ?? []), data.reply] } : r))
      );
      setReplyText("");
      setReplyingTo(null);
    } finally {
      setReplyBusy(false);
    }
  }

  return (
    <section id="reviews" className="scroll-mt-24">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Student reviews</p>
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Real results, verified buyers.</h2>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* Summary */}
        <div className="card h-fit p-5">
          <div className="flex items-end gap-3">
            <span className="font-display text-5xl leading-none font-bold">{stats.average > 0 ? stats.average.toFixed(1) : "—"}</span>
            <div className="pb-1">
              <RatingStars rating={stats.average} size={16} />
              <p className="mt-1 text-xs font-semibold text-muted">{stats.count} verified reviews</p>
            </div>
          </div>
          <div className="mt-5 space-y-2">
            {stats.distribution.map((d) => {
              const pct = stats.count ? Math.round((d.count / stats.count) * 100) : 0;
              return (
                <div key={d.star} className="flex items-center gap-2 text-xs">
                  <span className="flex w-8 items-center gap-0.5 font-bold">
                    {d.star} <Star className="h-3 w-3 fill-current text-amber" />
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-paper2">
                    <div className="h-full rounded-full bg-amber" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-6 text-right font-semibold text-muted">{d.count}</span>
                </div>
              );
            })}
          </div>
          <p className="mt-5 flex items-start gap-2 rounded-xl bg-paper2 p-3 text-[11px] leading-relaxed text-muted">
            <BadgeCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky" />
            Only students enrolled in this course can leave a rating or review.
          </p>
        </div>

        {/* Form + list */}
        <div className="space-y-4">
          {enrolled && user && (
            <form onSubmit={submitReview} className="card p-5">
              <div className="flex items-center gap-2">
                <Avatar name={user.name} color={user.avatarColor} size="sm" />
                <div>
                  <p className="text-sm font-bold">{myExisting ? "Update your review" : "Share your experience"}</p>
                  <p className="text-xs text-muted">You&apos;re a verified learner in this course.</p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((i) => {
                  const active = i <= (hoverRating || rating);
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setRating(i)}
                      onMouseEnter={() => setHoverRating(i)}
                      onMouseLeave={() => setHoverRating(0)}
                      aria-label={`Rate ${i} star${i > 1 ? "s" : ""}`}
                      className="rounded-md p-0.5 text-amber transition-transform hover:scale-110"
                    >
                      <Star className={cn("h-6 w-6", active ? "fill-current" : "opacity-30")} />
                    </button>
                  );
                })}
                {rating > 0 && (
                  <span className="ml-1.5 text-xs font-bold text-muted">
                    {["", "Not for me", "Could be better", "Pretty good", "Really good", "Life-changing"][rating]}
                  </span>
                )}
              </div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="What did you learn? Who would you recommend this course to?"
                className="textarea mt-3"
                rows={3}
                maxLength={1500}
                required
              />
              {formError && <p className="mt-2 text-xs font-semibold text-red-500">{formError}</p>}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p className="text-[11px] text-muted">Be honest and kind. Spam and abuse get flagged.</p>
                <button type="submit" disabled={submitting} className="btn btn-primary btn-sm">
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                  {myExisting ? "Update review" : "Post review"}
                </button>
              </div>
              {formSaved && <p className="mt-2 text-xs font-bold text-emerald-500">Review saved — thank you!</p>}
            </form>
          )}

          {!user && (
            <div className="card flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <p className="text-muted">
                <Link href={`/login?next=/courses/${courseSlug}`} className="font-bold text-ink underline underline-offset-4">
                  Log in
                </Link>{" "}
                to vote on reviews. Reviews are open to enrolled students only.
              </p>
            </div>
          )}

          {listError && (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-semibold text-red-500">
              {listError}
            </p>
          )}

          {reviews.length === 0 ? (
            <div className="card p-8 text-center">
              <p className="font-display text-xl font-bold">No reviews yet.</p>
              <p className="mt-1 text-sm text-muted">Be the first verified learner to share your experience.</p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {reviews.map((review) => {
                const isOwn = review.userId === user?.id;
                const replying = replyingTo === review.id;
                return (
                  <article key={review.id} className="card p-4 sm:p-5">
                    <div className="flex items-start gap-3">
                      <Avatar name={review.userName ?? "Student"} color={review.userAvatarColor ?? "#c8ff3d"} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <p className="text-sm font-bold">{review.userName}</p>
                          <span className="chip !bg-sky/10 !py-0.5 !text-[10px] !text-sky">
                            <BadgeCheck className="h-3 w-3" /> Verified learner
                          </span>
                          <span className="ml-auto text-[11px] font-semibold text-muted">{timeAgo(review.createdAt)}</span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-2">
                          <RatingStars rating={review.rating} size={13} />
                          {review.createdAt !== review.updatedAt && (
                            <span className="text-[10px] font-semibold text-muted">edited</span>
                          )}
                        </div>
                        <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-ink2">{review.comment}</p>

                        <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-2">
                          <button
                            type="button"
                            onClick={() => toggleHelpful(review)}
                            disabled={busyId === review.id || isOwn}
                            title={isOwn ? "You can't vote on your own review" : "Helpful"}
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                              review.helpfulByMe ? "border-ink bg-ink text-paper" : "hover:border-ink"
                            )}
                          >
                            <ThumbsUp className={cn("h-3.5 w-3.5", review.helpfulByMe && "fill-current")} />
                            Helpful · {review.helpfulCount}
                          </button>
                          {!isOwn && user && (
                            <button
                              type="button"
                              onClick={() => flagReview(review)}
                              disabled={review.flagged || busyId === review.id}
                              className="inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-[11px] font-bold text-muted transition-colors hover:text-red-500 disabled:opacity-50"
                            >
                              <Flag className="h-3.5 w-3.5" /> {review.flagged ? "Reported" : "Report"}
                            </button>
                          )}
                          {canReply && !replying && (
                            <button
                              type="button"
                              onClick={() => {
                                setReplyingTo(review.id);
                                setReplyText("");
                              }}
                              className="inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-[11px] font-bold text-muted transition-colors hover:text-ink"
                            >
                              <MessageCircle className="h-3.5 w-3.5" /> Reply
                            </button>
                          )}
                        </div>

                        {(review.replies ?? []).length > 0 && (
                          <div className="mt-3.5 space-y-2 border-l-2 border-line pl-3.5">
                            {review.replies!.map((reply) => (
                              <div key={reply.id} className="rounded-xl bg-paper2 p-3">
                                <div className="flex flex-wrap items-center gap-2">
                                  <Avatar name={reply.userName ?? "Instructor"} color={reply.userAvatarColor ?? "#7c5cff"} size="xs" />
                                  <span className="text-xs font-bold">{reply.userName}</span>
                                  {(reply.userRole === "instructor" || reply.userRole === "admin") && (
                                    <span className="chip chip-brand !py-0.5 !text-[9px] uppercase">Instructor</span>
                                  )}
                                  <span className="ml-auto text-[10px] font-semibold text-muted">{timeAgo(reply.createdAt)}</span>
                                </div>
                                <p className="mt-2 text-[13px] leading-relaxed text-ink2">{reply.content}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        {canReply && replying && (
                          <div className="mt-3 rounded-xl border bg-paper2/60 p-3">
                            <textarea
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              placeholder="Write a helpful public reply…"
                              className="textarea min-h-20 bg-card"
                              rows={2}
                              autoFocus
                            />
                            <div className="mt-2 flex justify-end gap-2">
                              <button type="button" onClick={() => setReplyingTo(null)} className="btn btn-ghost btn-sm">
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => submitReply(review.id)}
                                disabled={replyBusy || !replyText.trim()}
                                className="btn btn-dark btn-sm"
                              >
                                {replyBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                                Post reply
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
      </div>
    </section>
  );
}
