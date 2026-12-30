import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  Clock,
  MessageCircle,
  Plus,
  Star,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { requireRole } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getInstructorBalance, getInstructorDashboard } from "@/lib/data";
import { formatPKR, timeAgo } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/avatar";
import { CourseArt } from "@/components/course-art";

export const metadata: Metadata = {
  title: "Instructor overview",
  description: "Track your courses, students, earnings, and questions in the instructor studio.",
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

export default async function InstructorDashboardPage() {
  const user = await requireRole("instructor", "/instructor");
  const dash = getInstructorDashboard(user.id);
  const balance = getInstructorBalance(user.id);

  const profile = getDb()
    .prepare("SELECT status, rejection_reason FROM instructor_profiles WHERE user_id = ?")
    .get(user.id) as { status: string; rejection_reason: string | null } | undefined;
  const kycStatus = profile?.status ?? "not_started";

  const { totals } = dash;
  const courses = dash.courses.slice(0, 5);
  const recentOrders = dash.recentOrders.slice(0, 5);
  const questions = dash.questions.slice(0, 4);
  const monthly = dash.monthly;
  const maxShare = Math.max(...monthly.map((m) => Number(m.share) || 0), 1);
  const firstName = user.name.split(" ")[0];

  const banner =
    kycStatus === "pending"
      ? {
          tone: "border-amber/35 bg-amber/12 text-[#6b5200]",
          icon: Clock,
          title: "KYC under review",
          body: "Our team is verifying your documents. You can build courses now, but you'll need approval before submitting for review or requesting payouts.",
          cta: "View application",
        }
      : kycStatus === "rejected"
        ? {
            tone: "border-coral/30 bg-coral/10 text-coral",
            icon: AlertTriangle,
            title: "KYC needs another look",
            body: profile?.rejection_reason || "Please review your details and documents, then resubmit your verification.",
            cta: "Fix & resubmit",
          }
        : kycStatus !== "verified"
          ? {
              tone: "border-grape/25 bg-grape/8 text-grape",
              icon: BadgeCheck,
              title: "Complete KYC to start earning",
              body: "Verify your identity to unlock your verified badge, submit courses for review, and receive payouts to JazzCash, EasyPaisa, or your bank.",
              cta: "Start verification",
            }
          : null;
  const BannerIcon = banner?.icon;

  return (
    <section className="py-7 sm:py-9">
      <div className="container-x space-y-7">
        {/* Header */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="eyebrow inline-flex items-center gap-2">
              Instructor studio
              {kycStatus === "verified" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-brand/20 px-2 py-0.5 text-[9px] font-extrabold tracking-wide text-[#5f8a00] normal-case">
                  <BadgeCheck className="h-3 w-3" /> Verified
                </span>
              )}
            </p>
            <h1 className="mt-2.5 font-display text-4xl leading-[0.92] font-bold tracking-tight text-balance sm:text-5xl">
              Welcome back, {firstName}.
              <br />
              <span className="text-muted">Let&apos;s grow your studio.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
              A snapshot of your courses, students, and earnings. Keep your courses fresh and answer questions to build
              trust with learners.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/instructor/courses/new" className="btn btn-primary">
              <Plus className="h-4 w-4" /> New course
            </Link>
            <Link href="/instructor/payouts" className="btn btn-outline">
              <Wallet className="h-4 w-4" /> Payouts
            </Link>
          </div>
        </div>

        {/* KYC banner */}
        {banner && BannerIcon && (
          <div className={cn("flex flex-col gap-4 rounded-[1.75rem] border p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6", banner.tone)}>
            <div className="flex items-start gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/50">
                <BannerIcon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-xl leading-tight font-bold">{banner.title}</p>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed opacity-80">{banner.body}</p>
              </div>
            </div>
            <Link href="/instructor/onboarding" className="btn btn-dark shrink-0">
              {banner.cta} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* Stats */}
        <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          <div className="relative overflow-hidden rounded-[1.5rem] bg-[#0b110d] p-5 text-white shadow-[0_24px_60px_-35px_rgba(12,18,14,0.7)]">
            <div
              className="pointer-events-none absolute -top-14 -right-10 h-40 w-40 rounded-full opacity-30 blur-3xl"
              style={{ background: "radial-gradient(circle, #b6ff3b 0%, transparent 70%)" }}
            />
            <div className="relative flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-extrabold tracking-[0.16em] text-white/45 uppercase">Available balance</p>
                <p className="mt-2 font-display text-3xl leading-none font-bold">{formatPKR(balance.available)}</p>
                <p className="mt-2 text-[11px] font-semibold text-white/50">
                  Total earned {formatPKR(balance.totalEarned)}
                </p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand text-[#0c120e]">
                <Wallet className="h-4.5 w-4.5" />
              </span>
            </div>
            <Link
              href="/instructor/payouts"
              className="relative mt-4 inline-flex items-center gap-1.5 text-[11px] font-extrabold text-brand underline decoration-brand/40 decoration-2 underline-offset-4 hover:decoration-brand"
            >
              Request a payout <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {[
            {
              label: "Total students",
              value: totals.totalStudents.toLocaleString("en-PK"),
              sub: `Across ${totals.publishedCourses} live course${totals.publishedCourses === 1 ? "" : "s"}`,
              icon: Users,
              tone: "bg-sky/10 text-sky",
            },
            {
              label: "Average rating",
              value: totals.avgRating > 0 ? totals.avgRating.toFixed(1) : "—",
              sub: totals.flaggedReviews > 0 ? `${totals.flaggedReviews} flagged review${totals.flaggedReviews === 1 ? "" : "s"}` : "From verified learners",
              icon: Star,
              tone: "bg-amber/20 text-[#8a6a00]",
            },
            {
              label: "Sales · last 30 days",
              value: formatPKR(totals.revenue30d),
              sub: `${totals.orders30d} order${totals.orders30d === 1 ? "" : "s"} · ${totals.pendingCourses} pending review`,
              icon: TrendingUp,
              tone: "bg-brand/20 text-[#5f8a00]",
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

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div className="space-y-5">
            {/* Courses */}
            <div className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="eyebrow">Your courses</p>
                  <h2 className="mt-1.5 font-display text-2xl leading-none font-bold">Manage your catalog</h2>
                </div>
                <Link href="/instructor/courses" className="text-xs font-extrabold text-ink underline decoration-brand decoration-2 underline-offset-4">
                  View all ({totals.totalCourses})
                </Link>
              </div>

              {courses.length === 0 ? (
                <div className="mt-5 rounded-2xl border border-dashed border-line p-8 text-center">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface text-muted">
                    <BookOpen className="h-5 w-5" />
                  </span>
                  <p className="mt-3 font-display text-lg font-bold">You haven&apos;t created a course yet</p>
                  <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-muted">
                    Turn your expertise into a course learners can buy. It only takes a few minutes to start a draft.
                  </p>
                  <Link href="/instructor/courses/new" className="btn btn-primary btn-sm mt-4">
                    <Plus className="h-3.5 w-3.5" /> Create your first course
                  </Link>
                </div>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {courses.map((course) => (
                    <Link
                      key={course.id}
                      href={`/instructor/courses/${course.id}`}
                      className="group flex items-center gap-3.5 rounded-2xl border border-line bg-surface/50 p-3 transition-colors hover:border-ink/25 hover:bg-surface sm:p-3.5"
                    >
                      <CourseArt
                        category={course.category}
                        title=""
                        thumbnail={course.thumbnail}
                        className="h-14 w-20 shrink-0 rounded-xl"
                        compact
                        titleClassName="hidden"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-extrabold tracking-wide uppercase", STATUS_CLASS[course.status] ?? STATUS_CLASS.draft)}>
                            {STATUS_LABEL[course.status] ?? course.status}
                          </span>
                          <span className="text-[10px] font-semibold text-muted">
                            {course.lectureCount} lessons · {course.studentCount} students
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-1 text-sm font-extrabold">{course.title}</p>
                        <p className="mt-0.5 text-[11px] font-semibold text-muted">
                          {course.price === 0 ? "Free" : formatPKR(course.price)} ·{" "}
                          {course.rating > 0 ? `${course.rating.toFixed(1)} ★` : "No ratings yet"}
                        </p>
                      </div>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-card text-muted transition-colors group-hover:bg-brand group-hover:text-[#0c120e]">
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  ))}
                  {dash.courses.length > courses.length && (
                    <Link href="/instructor/courses" className="flex items-center justify-center gap-1.5 rounded-2xl border border-dashed border-line py-2.5 text-[11px] font-extrabold text-muted transition-colors hover:border-ink/25 hover:text-ink">
                      + {dash.courses.length - courses.length} more courses <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              )}
            </div>

            {/* Recent sales */}
            <div className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="eyebrow">Recent sales</p>
                  <h2 className="mt-1.5 font-display text-2xl leading-none font-bold">Latest enrollments</h2>
                </div>
              </div>
              {recentOrders.length === 0 ? (
                <p className="mt-4 rounded-2xl border border-dashed border-line p-5 text-center text-xs font-semibold text-muted">
                  No sales yet. Once your course is published, enrollments will appear here.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-line">
                  {recentOrders.map((o: Record<string, any>) => (
                    <div key={String(o.id)} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                      <Avatar name={String(o.student_name)} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-extrabold">{String(o.student_name)}</p>
                        <p className="mt-0.5 truncate text-[11px] font-semibold text-muted">
                          {String(o.course_title)} · {timeAgo(String(o.created_at))}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-extrabold">{formatPKR(Number(o.amount))}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-5">
            {/* Earnings chart */}
            <div className="card p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="eyebrow">Earnings trend</p>
                  <h2 className="mt-1.5 font-display text-2xl leading-none font-bold">Your share, monthly</h2>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand/20 text-[#5f8a00]">
                  <TrendingUp className="h-4.5 w-4.5" />
                </span>
              </div>

              {monthly.length === 0 ? (
                <p className="mt-4 rounded-2xl border border-dashed border-line p-5 text-center text-xs font-semibold text-muted">
                  No earnings data yet. Complete your first sale to see trends here.
                </p>
              ) : (
                <>
                  <div className="mt-5 flex h-36 items-end gap-2.5">
                    {monthly.map((m: Record<string, any>, i: number) => {
                      const share = Number(m.share) || 0;
                      const pct = Math.max(6, Math.round((share / maxShare) * 100));
                      const isLast = i === monthly.length - 1;
                      return (
                        <div key={String(m.month)} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5" title={`${m.month}: ${formatPKR(share)}`}>
                          <span className="text-[9px] font-bold text-muted">{share > 0 ? `${Math.round(share / 1000)}k` : "0"}</span>
                          <div
                            className={cn("w-full rounded-t-lg transition-all", isLast ? "bg-ink" : "bg-brand/55")}
                            style={{ height: `${pct}%` }}
                          />
                          <span className="text-[9px] font-extrabold tracking-wide text-muted uppercase">
                            {String(m.month).slice(5)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-3 text-[11px] font-semibold text-muted">
                    Instructor share after platform fee · last 6 months
                  </p>
                </>
              )}
            </div>

            {/* Questions */}
            <div className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="eyebrow">Student questions</p>
                  <h2 className="mt-1.5 font-display text-2xl leading-none font-bold">Lend a hand</h2>
                </div>
                <Link href="/instructor/questions" className="text-xs font-extrabold text-ink underline decoration-brand decoration-2 underline-offset-4">
                  View all
                </Link>
              </div>

              {questions.length === 0 ? (
                <p className="mt-4 rounded-2xl border border-dashed border-line p-5 text-center text-xs font-semibold text-muted">
                  No questions yet. When students ask, you&apos;ll see them here.
                </p>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {questions.map((q: Record<string, any>) => {
                    const answered = Number(q.answer_count) > 0;
                    return (
                      <Link
                        key={String(q.id)}
                        href="/instructor/questions"
                        className="block rounded-2xl border border-line bg-surface/50 p-3.5 transition-colors hover:border-ink/25"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 text-[10px] font-extrabold text-muted">
                            <MessageCircle className="h-3 w-3" /> {String(q.user_name)}
                          </span>
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-extrabold",
                              answered ? "bg-brand/20 text-[#5f8a00]" : "bg-coral/15 text-coral"
                            )}
                          >
                            {answered ? (
                              <>
                                <CheckCircle2 className="h-2.5 w-2.5" /> Answered
                              </>
                            ) : (
                              "Needs reply"
                            )}
                          </span>
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-snug font-semibold text-ink/85">
                          {String(q.content)}
                        </p>
                        <p className="mt-1.5 truncate text-[10px] font-semibold text-muted">
                          {String(q.course_title)} · {timeAgo(String(q.created_at))}
                        </p>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex items-start gap-3 rounded-[1.5rem] border border-line bg-surface p-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink text-brand">
                <SparklesIcon />
              </span>
              <div>
                <p className="text-xs font-extrabold">Tip: add a promo reel</p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted">
                  Courses with a short vertical promo reel get featured on the Reels page and attract more clicks.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SparklesIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" strokeLinejoin="round" />
      <path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" strokeLinejoin="round" />
    </svg>
  );
}
