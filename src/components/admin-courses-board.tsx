"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  Search,
  Star,
  Users,
  X,
} from "lucide-react";
import type { CourseCardData } from "@/lib/types";
import { formatPKR, getCategory, timeAgo } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { CourseArt } from "@/components/course-art";

type Filter = "pending" | "published" | "rejected" | "draft" | "all";

const STATUS_META: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending review", className: "bg-amber/25 text-[#8a6a00]" },
  published: { label: "Published", className: "bg-brand/20 text-[#5f8a00]" },
  rejected: { label: "Rejected", className: "bg-coral/15 text-coral" },
  draft: { label: "Draft", className: "bg-surface text-muted" },
  archived: { label: "Archived", className: "bg-surface text-muted" },
};

export function AdminCoursesBoard({ initialCourses }: { initialCourses: CourseCardData[] }) {
  const [courses, setCourses] = useState(initialCourses);
  const [filter, setFilter] = useState<Filter>("pending");
  const [query, setQuery] = useState("");
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const counts = useMemo(
    () => ({
      pending: courses.filter((c) => c.status === "pending").length,
      published: courses.filter((c) => c.status === "published").length,
      rejected: courses.filter((c) => c.status === "rejected").length,
      draft: courses.filter((c) => c.status === "draft").length,
      all: courses.length,
    }),
    [courses]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((c) => {
      if (filter !== "all" && c.status !== filter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.instructorName.toLowerCase().includes(q) ||
        getCategory(c.category).name.toLowerCase().includes(q)
      );
    });
  }, [courses, filter, query]);

  async function act(
    course: CourseCardData,
    action: "approve" | "reject" | "feature" | "unfeature" | "unpublish",
    note?: string
  ) {
    setBusy(course.id);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/admin/courses/${course.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, reason: note }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Couldn't update this course.");

      setCourses((prev) =>
        prev.map((c) => {
          if (c.id !== course.id) return c;
          if (action === "approve") return { ...c, status: "published", rejectionReason: null };
          if (action === "reject") return { ...c, status: "rejected", rejectionReason: (note ?? "").trim() };
          if (action === "unpublish") return { ...c, status: "draft" };
          if (action === "feature") return { ...c, featured: true };
          return { ...c, featured: false };
        })
      );
      setRejecting(null);
      setReason("");
      const messages: Record<string, string> = {
        approve: `"${course.title}" is now live on the marketplace.`,
        reject: `Changes requested for "${course.title}". The instructor has been notified.`,
        feature: `"${course.title}" is now featured.`,
        unfeature: `"${course.title}" was removed from featured.`,
        unpublish: `"${course.title}" was moved back to drafts.`,
      };
      setNotice(messages[action]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't update this course.");
    } finally {
      setBusy(null);
    }
  }

  function handleUnpublish(course: CourseCardData) {
    if (window.confirm(`Unpublish "${course.title}"? It will be moved back to drafts and hidden from students.`)) {
      act(course, "unpublish");
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "pending", label: "Needs review" },
              { key: "published", label: "Published" },
              { key: "rejected", label: "Rejected" },
              { key: "draft", label: "Drafts" },
              { key: "all", label: "All" },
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
            placeholder="Search title, instructor, category..."
            aria-label="Search courses"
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
            <Search className="h-6 w-6" />
          </span>
          <h3 className="mt-4 font-display text-2xl leading-none font-bold">
            {query.trim() ? "No courses match your search" : filter === "pending" ? "No courses waiting for review" : "Nothing here yet"}
          </h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
            {query.trim()
              ? "Try a different title, instructor, or category."
              : filter === "pending"
                ? "New instructor submissions will appear here for approval."
                : "Courses matching this filter will appear here."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((course) => {
            const meta = STATUS_META[course.status] ?? STATUS_META.draft;
            const isBusy = busy === course.id;
            const isRejecting = rejecting === course.id;
            return (
              <article key={course.id} className="card overflow-hidden">
                <div className="flex flex-col gap-4 p-4 sm:flex-row sm:p-5">
                  <CourseArt
                    category={course.category}
                    title={course.title}
                    thumbnail={course.thumbnail}
                    className="h-32 w-full shrink-0 rounded-2xl sm:h-28 sm:w-44"
                    titleClassName="text-lg"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={cn("rounded-full px-2.5 py-1 text-[9px] font-extrabold tracking-wide uppercase", meta.className)}>
                            {meta.label}
                          </span>
                          {course.featured && (
                            <span className="rounded-full bg-ink px-2.5 py-1 text-[9px] font-extrabold tracking-wide text-bg uppercase">
                              Featured
                            </span>
                          )}
                          <span className="rounded-full bg-surface px-2.5 py-1 text-[9px] font-extrabold text-muted uppercase">
                            {getCategory(course.category).name}
                          </span>
                        </div>
                        <h2 className="mt-2 font-display text-xl leading-tight font-bold">{course.title}</h2>
                        <p className="mt-1 line-clamp-1 text-[11px] font-medium text-muted">{course.subtitle}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-display text-lg leading-none font-bold">
                          {course.price === 0 ? "Free" : formatPKR(course.price)}
                        </p>
                        <p className="mt-1 text-[10px] font-semibold text-muted">Updated {timeAgo(course.updatedAt)}</p>
                      </div>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-semibold text-muted">
                      <span className="inline-flex items-center gap-1 font-bold text-ink/80">
                        {course.instructorName}
                        {course.instructorVerified && <BadgeCheck className="h-3.5 w-3.5 text-sky" />}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3 w-3" /> {course.studentCount.toLocaleString("en-PK")} students
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3 fill-current text-amber" /> {course.rating.toFixed(1)}
                      </span>
                      <span>{course.lectureCount} lessons</span>
                      <span>{course.difficulty}</span>
                    </div>

                    {course.status === "rejected" && course.rejectionReason && (
                      <div className="mt-3 flex items-start gap-2 rounded-2xl border border-coral/30 bg-coral/10 px-3.5 py-2.5 text-[11px] leading-relaxed font-semibold text-coral">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>
                          <span className="font-extrabold">Reason sent:</span> {course.rejectionReason}
                        </span>
                      </div>
                    )}

                    <div className="mt-3.5 flex flex-wrap items-center gap-2">
                      {course.status === "pending" && (
                        <>
                          <button
                            type="button"
                            onClick={() => act(course, "approve")}
                            disabled={busy !== null}
                            className="btn btn-primary btn-sm disabled:opacity-60"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {isBusy && !isRejecting ? "Approving..." : "Approve & publish"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRejecting(isRejecting ? null : course.id);
                              setReason("");
                              setError("");
                            }}
                            disabled={busy !== null}
                            className="btn btn-outline btn-sm border-coral/40 text-coral hover:bg-coral/10 disabled:opacity-60"
                          >
                            <X className="h-3.5 w-3.5" /> Request changes
                          </button>
                        </>
                      )}

                      {course.status === "published" && (
                        <>
                          <Link href={`/courses/${course.slug}`} target="_blank" className="btn btn-outline btn-sm">
                            View live <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => act(course, course.featured ? "unfeature" : "feature")}
                            disabled={busy !== null}
                            className="btn btn-outline btn-sm disabled:opacity-60"
                          >
                            <Star className={cn("h-3.5 w-3.5", course.featured && "fill-current text-amber")} />
                            {course.featured ? "Unfeature" : "Feature"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUnpublish(course)}
                            disabled={busy !== null}
                            className="btn btn-ghost btn-sm text-coral disabled:opacity-60"
                          >
                            Unpublish
                          </button>
                        </>
                      )}

                      {(course.status === "draft" || course.status === "archived") && (
                        <p className="text-[10px] font-semibold text-muted">
                          {course.status === "draft"
                            ? "Still being prepared by the instructor. Nothing to review yet."
                            : "This course is archived."}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {isRejecting && (
                  <div className="border-t border-coral/20 bg-coral/5 p-5">
                    <label htmlFor={`course-reason-${course.id}`} className="text-[11px] font-extrabold text-ink">
                      What needs to change? <span className="font-semibold text-muted">(shown to the instructor)</span>
                    </label>
                    <textarea
                      id={`course-reason-${course.id}`}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      maxLength={500}
                      rows={3}
                      placeholder="e.g. Add a clear intro video and make the curriculum outcomes more specific."
                      className="input mt-2 min-h-20 w-full"
                    />
                    <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setRejecting(null);
                          setReason("");
                        }}
                        disabled={isBusy}
                        className="btn btn-ghost btn-sm"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => act(course, "reject", reason)}
                        disabled={isBusy || reason.trim().length < 3}
                        className="btn btn-danger btn-sm disabled:opacity-60"
                      >
                        {isBusy && isRejecting ? "Sending..." : "Send changes request"}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
