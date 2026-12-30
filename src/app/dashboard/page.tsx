import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpen,
  Check,
  Clock3,
  Flame,
  GraduationCap,
  Play,
  PlayCircle,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getCertificatesByUser, getEnrolledCourses, listCourses } from "@/lib/data";
import { formatDate, formatDuration, getCategory, levelFromXp, levelProgress } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { CourseArt } from "@/components/course-art";
import { CourseCard } from "@/components/course-card";
import { ProgressRing } from "@/components/progress-ring";

export const metadata: Metadata = {
  title: "My learning",
  description: "Pick up where you left off, track your streak, and collect certificates.",
};

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  const enrolled = getEnrolledCourses(user.id);
  const certificates = getCertificatesByUser(user.id);
  const enrolledIds = new Set(enrolled.map((c) => c.id));

  const inProgress = enrolled.filter((c) => c.progressPercent < 100);
  const completed = enrolled.filter((c) => c.progressPercent >= 100);
  const recommended = listCourses({ status: "published", sort: "popular" })
    .filter((c) => !enrolledIds.has(c.id))
    .slice(0, 4);
  const certByCourse = new Map(certificates.map((c) => [c.courseId, c]));
  const first = user.name.split(" ")[0];

  const level = levelFromXp(user.xp);
  const xpProgress = levelProgress(user.xp);
  const xpToNext = 500 - (user.xp % 500);

  const stats = [
    {
      label: "In progress",
      value: inProgress.length,
      icon: BookOpen,
      tone: "bg-sky/10 text-sky",
    },
    {
      label: "Completed",
      value: completed.length,
      icon: Trophy,
      tone: "bg-brand/20 text-[#5f8a00]",
    },
    {
      label: "Certificates",
      value: certificates.length,
      icon: Award,
      tone: "bg-grape/10 text-grape",
    },
    {
      label: "Day streak",
      value: user.streak,
      icon: Flame,
      tone: "bg-coral/10 text-coral",
    },
  ];

  const roleHome =
    user.role === "instructor" ? "/instructor" : user.role === "admin" ? "/admin" : null;

  return (
    <section className="bg-bg py-7 sm:py-10">
      <div className="container-x space-y-9">
        {/* Greeting */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="eyebrow">Your learning space</p>
            <h1 className="mt-2.5 font-display text-4xl leading-[0.92] font-bold tracking-tight text-balance sm:text-5xl">
              Welcome back, {first}.
              <br />
              <span className="text-muted">Keep the streak alive.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
              {inProgress.length > 0
                ? `You have ${inProgress.length} course${inProgress.length === 1 ? "" : "s"} in progress. A few focused minutes today goes a long way.`
                : completed.length > 0
                  ? "You've finished everything you started. Ready to stack a new skill?"
                  : "Your first course is waiting. Pick a skill, start small, and build momentum."}
            </p>
            {roleHome && (
              <Link
                href={roleHome}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 text-[11px] font-extrabold text-ink transition-colors hover:border-ink/30"
              >
                <Sparkles className="h-3 w-3" /> Go to {user.role === "instructor" ? "instructor studio" : "admin panel"}
                <ArrowRight className="h-3 w-3" />
              </Link>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:items-stretch">
            <div className="card flex items-center gap-3.5 p-4 sm:min-w-[260px]">
              <ProgressRing value={xpProgress} size={56} stroke={6} color="var(--brand)">
                <span className="flex flex-col items-center leading-none">
                  <span className="text-sm font-extrabold">{level}</span>
                  <span className="mt-0.5 text-[7px] font-extrabold tracking-wide text-muted uppercase">lvl</span>
                </span>
              </ProgressRing>
              <div className="min-w-0">
                <p className="text-[10px] font-extrabold tracking-[0.14em] text-muted uppercase">Level {level} learner</p>
                <p className="mt-0.5 font-display text-xl leading-none font-bold">
                  {user.xp.toLocaleString("en-PK")} <span className="text-xs font-bold text-muted">XP</span>
                </p>
                <p className="mt-1.5 text-[11px] font-semibold text-muted">{xpToNext} XP to level {level + 1}</p>
              </div>
            </div>
            <div
              className={cn(
                "card flex items-center gap-3.5 p-4",
                user.streak > 0 && "border-coral/30 bg-coral/8"
              )}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-coral/15 text-coral">
                <Flame className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-2xl leading-none font-bold">{user.streak}</p>
                <p className="mt-1 text-[11px] font-bold text-muted">day streak</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="card flex items-center gap-3.5 p-4 sm:p-5">
                <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl", s.tone)}>
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-display text-2xl leading-none font-bold sm:text-3xl">{s.value}</p>
                  <p className="mt-1 text-[11px] font-bold text-muted">{s.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Continue learning */}
        <div>
          {inProgress.length > 0 ? (
            <>
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow">Continue learning</p>
                  <h2 className="mt-1.5 font-display text-2xl leading-none font-bold sm:text-3xl">
                    Pick up where you left off
                  </h2>
                </div>
                <Link href="/courses" className="text-xs font-extrabold text-ink underline decoration-brand decoration-2 underline-offset-4">
                  Browse all courses
                </Link>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                {inProgress.map((course) => {
                  const cat = getCategory(course.category);
                  const href = `/learn/${course.slug}${course.nextLectureId ? `?lecture=${course.nextLectureId}` : ""}`;
                  return (
                    <Link key={course.id} href={href} className="card card-hover group grid gap-4 p-4 sm:grid-cols-[170px_minmax(0,1fr)]">
                      <CourseArt
                        category={course.category}
                        title={course.title}
                        thumbnail={course.thumbnail}
                        className="aspect-[16/10] w-full rounded-2xl sm:aspect-auto sm:h-full sm:min-h-[132px]"
                        compact
                        titleClassName="text-base"
                      />
                      <div className="flex min-w-0 flex-col">
                        <div className="flex items-center gap-2 text-[10px] font-extrabold tracking-[0.12em] text-muted uppercase">
                          <span>{cat.emoji} {cat.name}</span>
                          <span className="h-1 w-1 rounded-full bg-muted/50" />
                          <span>{course.difficulty}</span>
                        </div>
                        <h3 className="mt-1.5 line-clamp-2 font-display text-xl leading-[1.05] font-bold tracking-tight">
                          {course.title}
                        </h3>
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-muted">
                          {course.instructorName}
                          {course.instructorVerified && <BadgeCheck className="h-3.5 w-3.5 text-sky" />}
                        </p>

                        <div className="mt-auto pt-4">
                          <div className="flex items-center justify-between text-[11px] font-bold">
                            <span className="text-muted">
                              {course.completedLectures} of {course.lectureCount} lessons
                            </span>
                            <span>{course.progressPercent}%</span>
                          </div>
                          <div className="mt-2 h-2 overflow-hidden rounded-full bg-paper2">
                            <div
                              className="h-full rounded-full bg-brand transition-all"
                              style={{ width: `${Math.max(4, course.progressPercent)}%` }}
                            />
                          </div>
                          <div className="mt-3.5 flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted">
                              <Clock3 className="h-3.5 w-3.5" /> {formatDuration(course.durationSeconds)} total
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-[11px] font-extrabold text-bg transition-colors group-hover:bg-brand group-hover:text-[#0c120e]">
                              <Play className="h-3 w-3 fill-current" /> Continue
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </>
          ) : enrolled.length === 0 ? (
            <div className="relative overflow-hidden rounded-[2rem] border border-line bg-[#0b110d] p-7 text-white sm:p-10">
              <div
                className="pointer-events-none absolute -top-20 -right-16 h-72 w-72 rounded-full opacity-30 blur-3xl"
                style={{ background: "radial-gradient(circle, #b6ff3b 0%, transparent 70%)" }}
              />
              <div className="relative grid items-center gap-6 lg:grid-cols-[1fr_auto]">
                <div>
                  <p className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-[10px] font-extrabold tracking-[0.14em] text-brand uppercase">
                    <Sparkles className="h-3 w-3" /> Start here
                  </p>
                  <h2 className="mt-4 max-w-xl font-display text-3xl leading-[0.95] font-bold tracking-tight text-balance sm:text-4xl">
                    Your next skill is one click away.
                  </h2>
                  <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/60">
                    Browse career-first courses in web development, AI, design, freelancing, and more. Start with a
                    free course if you&apos;re not sure yet.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link href="/courses" className="btn btn-primary btn-lg">
                      Explore courses <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link href="/courses?price=free" className="btn btn-lg border border-white/15 bg-transparent text-white hover:bg-white/10">
                      Start with a free course
                    </Link>
                  </div>
                </div>
                <div className="hidden lg:block">
                  <div className="grid w-[210px] grid-cols-2 gap-2.5">
                    {["💻", "🤖", "🎨", "📈"].map((e, i) => (
                      <span
                        key={e}
                        className={cn(
                          "flex h-24 items-center justify-center rounded-2xl text-3xl",
                          i % 2 === 0 ? "bg-white/10" : "bg-brand/20",
                          i === 1 && "translate-y-3",
                          i === 3 && "translate-y-3"
                        )}
                      >
                        {e}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="card flex flex-col items-center px-6 py-10 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand/20 text-[#5f8a00]">
                <Trophy className="h-6 w-6" />
              </span>
              <h2 className="mt-4 font-display text-2xl font-bold">Everything&apos;s completed. Legend.</h2>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted">
                You&apos;ve finished all your enrolled courses. Stack another skill and keep the streak going.
              </p>
              <Link href="/courses" className="btn btn-primary mt-5">
                Find your next course <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>

        {/* Completed courses */}
        {completed.length > 0 && (
          <div>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">Finished</p>
                <h2 className="mt-1.5 font-display text-2xl leading-none font-bold sm:text-3xl">Completed courses</h2>
              </div>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              {completed.map((course) => {
                const cert = certByCourse.get(course.id);
                return (
                  <div key={course.id} className="card flex gap-4 p-4">
                    <CourseArt
                      category={course.category}
                      title=""
                      thumbnail={course.thumbnail}
                      className="h-24 w-32 shrink-0 rounded-2xl"
                      compact
                      titleClassName="hidden"
                    />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-center gap-2 text-[10px] font-extrabold tracking-wide text-muted uppercase">
                        <span className="flex items-center gap-1 text-[#5f8a00]">
                          <Check className="h-3 w-3 stroke-[3]" /> Completed
                        </span>
                        {course.completedAt && <span>· {formatDate(course.completedAt)}</span>}
                      </div>
                      <h3 className="mt-1 line-clamp-2 font-display text-lg leading-tight font-bold">{course.title}</h3>
                      <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-muted">
                        {course.instructorName}
                        {course.instructorVerified && <BadgeCheck className="h-3 w-3 text-sky" />}
                      </p>
                      <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
                        {cert && (
                          <Link href={`/verify/${cert.code}`} className="btn btn-sm btn-primary">
                            <Award className="h-3.5 w-3.5" /> View certificate
                          </Link>
                        )}
                        <Link href={`/learn/${course.slug}`} className="btn btn-sm btn-outline">
                          <PlayCircle className="h-3.5 w-3.5" /> Review
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Certificates */}
        {certificates.length > 0 && (
          <div>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">Proof of skill</p>
                <h2 className="mt-1.5 font-display text-2xl leading-none font-bold sm:text-3xl">Your certificates</h2>
              </div>
              <Link href="/certificates" className="text-xs font-extrabold text-ink underline decoration-brand decoration-2 underline-offset-4">
                View all ({certificates.length})
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {certificates.slice(0, 3).map((cert) => (
                <Link
                  key={cert.id}
                  href={`/verify/${cert.code}`}
                  className="card card-hover flex items-center gap-4 p-4"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-grape/10 text-grape">
                    <GraduationCap className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm leading-tight font-extrabold">{cert.courseTitle}</p>
                    <p className="mt-1 text-[11px] font-semibold text-muted">
                      <span className="font-mono font-bold text-ink">{cert.code}</span> · {formatDate(cert.issuedAt)}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Recommended */}
        {recommended.length > 0 && (
          <div>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">Recommended for you</p>
                <h2 className="mt-1.5 font-display text-2xl leading-none font-bold sm:text-3xl">
                  Level up next
                </h2>
              </div>
              <Link href="/courses" className="text-xs font-extrabold text-ink underline decoration-brand decoration-2 underline-offset-4">
                View all courses
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {recommended.map((course) => (
                <CourseCard key={course.id} course={course} showDescription={false} />
              ))}
            </div>
          </div>
        )}

        {/* Footer boost strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[1.75rem] border border-line bg-surface px-5 py-5 sm:px-7">
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-ink text-brand">
              <Zap className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-lg leading-tight font-bold">Earn +10 XP for every lesson you finish.</p>
              <p className="mt-0.5 text-xs font-semibold text-muted">Come back daily to grow your streak and climb levels.</p>
            </div>
          </div>
          {inProgress[0] ? (
            <Link
              href={`/learn/${inProgress[0].slug}${inProgress[0].nextLectureId ? `?lecture=${inProgress[0].nextLectureId}` : ""}`}
              className="btn btn-dark"
            >
              Start a lesson <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <Link href="/courses" className="btn btn-dark">
              Find a course <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
