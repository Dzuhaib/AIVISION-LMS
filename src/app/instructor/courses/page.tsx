import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Clock,
  Eye,
  Pencil,
  Plus,
  Star,
  Users,
} from "lucide-react";
import { requireRole } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { listCourses } from "@/lib/data";
import { formatPKR, timeAgo } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { CourseArt } from "@/components/course-art";

export const metadata: Metadata = {
  title: "My courses",
  description: "Create, edit, and publish your courses in the instructor studio.",
};

const STATUS_LABEL: Record<string, string> = {
  published: "Published",
  pending: "In review",
  draft: "Draft",
  rejected: "Changes requested",
  archived: "Archived",
};

const STATUS_CLASS: Record<string, string> = {
  published: "bg-brand/20 text-[#5f8a00]",
  pending: "bg-amber/20 text-[#8a6a00]",
  draft: "border border-line bg-surface text-muted",
  rejected: "bg-coral/15 text-coral",
  archived: "bg-surface text-muted",
};

const FILTERS = [
  { key: "all", label: "All" },
  { key: "published", label: "Published" },
  { key: "pending", label: "In review" },
  { key: "draft", label: "Drafts" },
  { key: "rejected", label: "Changes requested" },
] as const;

export default async function InstructorCoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const user = await requireRole("instructor", "/instructor/courses");
  const sp = await searchParams;
  const active = FILTERS.some((f) => f.key === sp.status) ? sp.status! : "all";

  const all = listCourses({ instructorId: user.id }).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const courses = active === "all" ? all : all.filter((c) => c.status === active);

  const counts: Record<string, number> = { all: all.length };
  for (const c of all) counts[c.status] = (counts[c.status] ?? 0) + 1;

  const profile = getDb().prepare("SELECT status FROM instructor_profiles WHERE user_id = ?").get(user.id) as
    | { status: string }
    | undefined;
  const kycVerified = profile?.status === "verified";

  return (
    <section className="py-7 sm:py-9">
      <div className="container-x space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Your studio</p>
            <h1 className="mt-2 font-display text-4xl leading-[0.95] font-bold tracking-tight sm:text-5xl">
              My courses
            </h1>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted">
              Drafts stay private to you. Submit a course for review when it&apos;s ready — once approved, it goes live
              in the catalog.
            </p>
          </div>
          <Link href="/instructor/courses/new" className="btn btn-primary shrink-0">
            <Plus className="h-4 w-4" /> New course
          </Link>
        </div>

        {!kycVerified && (
          <div className="flex flex-col gap-3 rounded-2xl border border-amber/35 bg-amber/12 p-4 text-[#6b5200] sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2.5 text-xs leading-relaxed font-semibold">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              Your KYC isn&apos;t verified yet, so submitting courses for review is locked. You can still draft and
              build everything now.
            </p>
            <Link href="/instructor/onboarding" className="btn btn-dark btn-sm shrink-0">
              {profile?.status === "pending" ? "View KYC status" : "Complete KYC"} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        {/* Filters */}
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {FILTERS.map((f) => {
            const isActive = active === f.key;
            return (
              <Link
                key={f.key}
                href={f.key === "all" ? "/instructor/courses" : `/instructor/courses?status=${f.key}`}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-extrabold transition-colors",
                  isActive
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-card text-ink hover:border-ink/30"
                )}
              >
                {f.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-extrabold",
                    isActive ? "bg-white/15 text-brand" : "bg-surface text-muted"
                  )}
                >
                  {counts[f.key] ?? 0}
                </span>
              </Link>
            );
          })}
        </div>

        {courses.length === 0 ? (
          <div className="card flex flex-col items-center px-6 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface text-muted">
              <BookOpen className="h-6 w-6" />
            </span>
            <h2 className="mt-4 font-display text-2xl leading-none font-bold">
              {active === "all" ? "No courses yet" : `No ${FILTERS.find((f) => f.key === active)?.label.toLowerCase()} courses`}
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
              {active === "all"
                ? "Turn what you know into a practical course. Start with a title and category — you can refine the rest as you go."
                : "Try a different filter, or start something new."}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <Link href="/instructor/courses/new" className="btn btn-primary btn-sm">
                <Plus className="h-3.5 w-3.5" /> Create a course
              </Link>
              {active !== "all" && (
                <Link href="/instructor/courses" className="btn btn-outline btn-sm">
                  View all courses
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {courses.map((course) => (
              <article key={course.id} className="card flex flex-col overflow-hidden">
                <div className="relative">
                  <CourseArt
                    category={course.category}
                    title={course.title}
                    thumbnail={course.thumbnail}
                    className="aspect-[16/9] w-full"
                    titleClassName="line-clamp-2 pr-10"
                  />
                  <span
                    className={cn(
                      "absolute top-3 left-3 z-20 rounded-full px-2.5 py-1 text-[10px] font-extrabold tracking-wide uppercase backdrop-blur-sm",
                      STATUS_CLASS[course.status] ?? STATUS_CLASS.draft
                    )}
                  >
                    {STATUS_LABEL[course.status] ?? course.status}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <h2 className="line-clamp-2 font-display text-xl leading-tight font-bold">{course.title}</h2>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                    {course.subtitle || "Add a subtitle to help students understand what this course covers."}
                  </p>

                  {course.status === "rejected" && course.rejectionReason && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-coral/25 bg-coral/8 px-3 py-2.5 text-[11px] leading-relaxed font-semibold text-coral">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{course.rejectionReason}</span>
                    </div>
                  )}

                  <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-[11px] font-semibold text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" /> {course.studentCount} student{course.studentCount === 1 ? "" : "s"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Star className="h-3.5 w-3.5" /> {course.rating > 0 ? `${course.rating.toFixed(1)} (${course.reviewCount})` : "No ratings"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5" /> {course.lectureCount} lesson{course.lectureCount === 1 ? "" : "s"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" /> {course.quizCount} quiz{course.quizCount === 1 ? "" : "zes"}
                    </span>
                  </div>

                  <div className="mt-4 flex items-end justify-between gap-2 border-t border-line pt-4">
                    <div>
                      <p className="font-display text-xl leading-none font-bold">
                        {course.price === 0 ? "Free" : formatPKR(course.price)}
                      </p>
                      <p className="mt-1 text-[10px] font-semibold text-muted">Updated {timeAgo(course.updatedAt)}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {course.status === "published" && (
                        <Link
                          href={`/courses/${course.slug}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-card text-muted transition-colors hover:border-ink/30 hover:text-ink"
                          title="View public page"
                        >
                          <Eye className="h-4 w-4" />
                          <span className="sr-only">View public page</span>
                        </Link>
                      )}
                      <Link href={`/instructor/courses/${course.id}`} className="btn btn-dark btn-sm">
                        <Pencil className="h-3.5 w-3.5" />
                        {course.status === "published" ? "Edit" : course.status === "rejected" ? "Fix" : "Continue"}
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {all.length > 0 && (
          <div className="flex flex-col items-start justify-between gap-3 rounded-[1.5rem] bg-surface p-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-extrabold">Ready to launch something new?</p>
              <p className="mt-0.5 text-xs text-muted">
                Courses with at least 8 lessons and a quiz convert best with Smart Vision learners.
              </p>
            </div>
            <Link href="/instructor/courses/new" className="btn btn-outline btn-sm shrink-0">
              <Plus className="h-3.5 w-3.5" /> Start a new course
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
