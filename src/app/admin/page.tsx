import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Flag,
  GraduationCap,
  ShieldCheck,
  Star,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { requireRole } from "@/lib/auth";
import { getAdminOverview } from "@/lib/data";
import { formatPKR, formatDate, getCategory, timeAgo } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/avatar";
import { CourseArt } from "@/components/course-art";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function monthLabel(value: string) {
  const index = Number(value.slice(5, 7)) - 1;
  return MONTHS[index] ?? value;
}

export default async function AdminOverviewPage() {
  const user = await requireRole("admin", "/admin");
  const overview = getAdminOverview();
  const { totals, monthly, topCourses, recentOrders, recentStudents } = overview;
  const firstName = user.name.split(" ")[0];

  const maxRevenue = Math.max(1, ...monthly.map((m) => Number(m.revenue ?? 0)));

  const stats = [
    {
      label: "Gross revenue",
      value: formatPKR(totals.grossRevenue),
      sub: `Platform revenue ${formatPKR(totals.platformRevenue)}`,
      icon: Wallet,
      tone: "bg-brand/20 text-[#5f8a00]",
    },
    {
      label: "Students",
      value: totals.students.toLocaleString("en-PK"),
      sub: `${totals.certificates} certificates issued`,
      icon: Users,
      tone: "bg-sky/15 text-sky",
    },
    {
      label: "Instructors",
      value: totals.instructors.toLocaleString("en-PK"),
      sub: `${totals.publishedCourses} published courses`,
      icon: GraduationCap,
      tone: "bg-grape/15 text-grape",
    },
    {
      label: "Paid orders",
      value: totals.orders.toLocaleString("en-PK"),
      sub: `${totals.pendingCourses} course${totals.pendingCourses === 1 ? "" : "s"} in review`,
      icon: TrendingUp,
      tone: "bg-amber/25 text-[#8a6a00]",
    },
  ];

  const queue = [
    {
      label: "KYC reviews",
      count: totals.pendingKyc,
      sub: totals.pendingKyc ? "Awaiting verification" : "All caught up",
      href: "/admin/kyc",
      icon: ShieldCheck,
      tone: "bg-amber/25 text-[#8a6a00]",
    },
    {
      label: "Course approvals",
      count: totals.pendingCourses,
      sub: totals.pendingCourses ? "Submitted & pending" : "Nothing in review",
      href: "/admin/courses",
      icon: BookOpen,
      tone: "bg-sky/15 text-sky",
    },
    {
      label: "Payout requests",
      count: totals.pendingPayouts,
      sub: `${formatPKR(totals.pendingPayoutAmount)} waiting`,
      href: "/admin/payouts",
      icon: Wallet,
      tone: "bg-brand/20 text-[#5f8a00]",
    },
    {
      label: "Flagged reviews",
      count: totals.flaggedReviews,
      sub: totals.flaggedReviews ? "Need moderation" : "No open flags",
      href: "/admin/reviews",
      icon: Flag,
      tone: "bg-coral/15 text-coral",
    },
  ];

  return (
    <section className="py-7 sm:py-9">
      <div className="container-x space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow">Admin console</p>
            <h1 className="mt-2 font-display text-4xl leading-[0.95] font-bold tracking-tight sm:text-5xl">
              Platform overview
            </h1>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted">
              Welcome back, {firstName}. Here&apos;s how Smart Vision Learning is doing today.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/admin/kyc" className="btn btn-dark">
              Moderation queue
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/admin/courses" className="btn btn-outline">
              Browse courses
            </Link>
          </div>
        </div>

        {/* Headline stats */}
        <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          <div className="relative overflow-hidden rounded-[1.5rem] bg-[#0b110d] p-5 text-white shadow-[0_24px_60px_-35px_rgba(12,18,14,0.7)]">
            <div
              className="pointer-events-none absolute -top-14 -right-10 h-40 w-40 rounded-full opacity-30 blur-3xl"
              style={{ background: "radial-gradient(circle, #b6ff3b 0%, transparent 70%)" }}
            />
            <div className="relative flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-extrabold tracking-[0.16em] text-white/45 uppercase">Gross revenue</p>
                <p className="mt-2 font-display text-3xl leading-none font-bold">{formatPKR(totals.grossRevenue)}</p>
                <p className="mt-2 text-[11px] font-semibold text-white/50">
                  Platform revenue {formatPKR(totals.platformRevenue)}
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

        {/* Queue links */}
        <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          {queue.map((q) => {
            const Icon = q.icon;
            return (
              <Link
                key={q.label}
                href={q.href}
                className="group flex items-start justify-between gap-3 rounded-[1.5rem] border border-line bg-card p-4 transition hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-[0_18px_40px_-30px_rgba(12,18,14,0.5)]"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl", q.tone)}>
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-2xl leading-none font-bold">{q.count}</p>
                    <p className="mt-1 truncate text-[11px] font-extrabold">{q.label}</p>
                    <p className="mt-0.5 truncate text-[10px] font-semibold text-muted">{q.sub}</p>
                  </div>
                </div>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-ink" />
              </Link>
            );
          })}
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] xl:items-start">
          <div className="space-y-5">
            {/* Revenue chart */}
            <div className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="eyebrow">Revenue</p>
                  <h2 className="mt-1.5 font-display text-2xl leading-none font-bold">Monthly earnings</h2>
                  <p className="mt-1.5 text-[11px] font-medium text-muted">Last 6 months of paid enrollments, split by share.</p>
                </div>
                <div className="flex items-center gap-3 text-[10px] font-bold text-muted">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-ink" /> Platform
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-brand" /> Instructors
                  </span>
                </div>
              </div>

              {monthly.length === 0 ? (
                <div className="flex h-52 items-center justify-center rounded-2xl bg-surface/60 text-xs font-semibold text-muted">
                  No paid orders in this period yet.
                </div>
              ) : (
                <div className="mt-6 flex h-56 items-end gap-2 sm:gap-4">
                  {monthly.map((m) => {
                    const revenue = Number(m.revenue ?? 0);
                    const platform = Number(m.platform ?? 0);
                    const feePct = revenue > 0 ? Math.max(4, Math.min(96, Math.round((platform / revenue) * 100))) : 20;
                    const heightPct = Math.max(8, Math.round((revenue / maxRevenue) * 100));
                    return (
                      <div key={String(m.month)} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                        <span className="text-[9px] font-extrabold text-muted">{Math.round(revenue / 1000)}k</span>
                        <div
                          className="flex w-full max-w-[40px] flex-col justify-end overflow-hidden rounded-t-lg transition hover:opacity-85"
                          style={{ height: `${heightPct}%` }}
                          title={`${monthLabel(String(m.month))}: ${formatPKR(revenue)} gross · ${formatPKR(platform)} platform · ${m.orders} orders`}
                        >
                          <div className="w-full bg-ink" style={{ height: `${feePct}%` }} />
                          <div className="w-full flex-1 bg-brand" />
                        </div>
                        <span className="text-[10px] font-extrabold text-muted">{monthLabel(String(m.month))}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Recent orders */}
            <div className="card overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-5 sm:p-6">
                <div>
                  <p className="eyebrow">Sales</p>
                  <h2 className="mt-1.5 font-display text-2xl leading-none font-bold">Recent orders</h2>
                </div>
                <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-[10px] font-extrabold text-muted">
                  Latest {recentOrders.length}
                </span>
              </div>

              {recentOrders.length === 0 ? (
                <p className="px-6 py-10 text-center text-xs font-semibold text-muted">No orders yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] text-left text-[11px]">
                    <thead>
                      <tr className="border-b border-line text-[9px] font-extrabold tracking-[0.14em] text-muted uppercase">
                        <th className="px-5 py-3 font-extrabold">Student</th>
                        <th className="px-4 py-3 font-extrabold">Course</th>
                        <th className="px-4 py-3 font-extrabold">Instructor</th>
                        <th className="px-4 py-3 text-right font-extrabold">Amount</th>
                        <th className="px-5 py-3 text-right font-extrabold">When</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {recentOrders.map((o) => (
                        <tr key={String(o.id)} className="align-middle">
                          <td className="px-5 py-3 font-bold whitespace-nowrap">{String(o.student_name)}</td>
                          <td className="max-w-[200px] truncate px-4 py-3 font-semibold text-ink/80">{String(o.course_title)}</td>
                          <td className="px-4 py-3 whitespace-nowrap text-muted">{String(o.instructor_name)}</td>
                          <td className="px-4 py-3 text-right font-extrabold whitespace-nowrap">{formatPKR(Number(o.amount))}</td>
                          <td className="px-5 py-3 text-right whitespace-nowrap text-muted">{timeAgo(String(o.created_at))}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-5">
            {/* Top courses */}
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-line p-5">
                <div>
                  <p className="eyebrow">Catalog</p>
                  <h2 className="mt-1.5 font-display text-2xl leading-none font-bold">Top courses</h2>
                </div>
                <Link href="/admin/courses" className="text-[11px] font-extrabold text-muted transition hover:text-ink">
                  View all
                </Link>
              </div>
              {topCourses.length === 0 ? (
                <p className="px-5 py-8 text-center text-xs font-semibold text-muted">No published courses yet.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {topCourses.slice(0, 5).map((course, index) => (
                    <li key={course.id}>
                      <Link href={`/courses/${course.slug}`} className="group flex items-center gap-3 px-5 py-3.5 transition hover:bg-surface/50">
                        <span className="w-4 shrink-0 font-display text-sm font-bold text-muted">{index + 1}</span>
                        <CourseArt
                          category={course.category}
                          title={course.title}
                          thumbnail={course.thumbnail}
                          compact
                          className="h-12 w-16 shrink-0 rounded-xl"
                          titleClassName="hidden"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[12px] font-extrabold group-hover:underline">{course.title}</p>
                          <p className="mt-0.5 flex items-center gap-2 text-[10px] font-semibold text-muted">
                            <span>{getCategory(course.category).name}</span>
                            <span className="flex items-center gap-0.5 text-amber">
                              <Star className="h-3 w-3 fill-current" />
                              {course.rating}
                            </span>
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[11px] font-extrabold">{formatPKR(course.price)}</p>
                          <p className="text-[9px] font-semibold text-muted">{course.studentCount.toLocaleString("en-PK")} students</p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Recent students */}
            <div className="card overflow-hidden">
              <div className="border-b border-line p-5">
                <p className="eyebrow">Growth</p>
                <h2 className="mt-1.5 font-display text-2xl leading-none font-bold">New students</h2>
              </div>
              {recentStudents.length === 0 ? (
                <p className="px-5 py-8 text-center text-xs font-semibold text-muted">No students yet.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {recentStudents.map((student) => (
                    <li key={student.id} className="flex items-center gap-3 px-5 py-3">
                      <Avatar name={student.name} color={student.avatarColor} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] font-extrabold">{student.name}</p>
                        <p className="truncate text-[10px] font-semibold text-muted">{student.email}</p>
                      </div>
                      <span className="shrink-0 text-[10px] font-semibold text-muted" title={formatDate(student.createdAt)}>
                        {timeAgo(student.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
