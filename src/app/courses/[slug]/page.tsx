import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock3,
  FileText,
  Globe,
  Layers,
  Lock,
  MessageCircle,
  Pencil,
  PlayCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Target,
  Users,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import {
  getCertificateByUserAndCourse,
  getCourseDetail,
  getEnrollment,
  getProgressMap,
  getReviews,
  listCourses,
} from "@/lib/data";
import { getDb } from "@/lib/db";
import { getCategory, getCareerPath, formatDate, formatDuration, formatPKR } from "@/lib/constants";
import { Avatar } from "@/components/avatar";
import { CourseArt } from "@/components/course-art";
import { CourseCard } from "@/components/course-card";
import { ProgressRing } from "@/components/progress-ring";
import { RatingStars } from "@/components/rating-stars";
import { ReviewSection } from "@/components/review-section";
import { TrailerModal } from "@/components/trailer-modal";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const course = getCourseDetail(slug, "slug");
  if (!course) return { title: "Course not found" };
  return {
    title: course.title,
    description: course.subtitle || course.description.slice(0, 160),
  };
}

export default async function CourseDetailPage({ params }: Props) {
  const { slug } = await params;
  const course = getCourseDetail(slug, "slug");
  if (!course) notFound();

  const user = await getSessionUser();
  const isOwner = Boolean(user && user.id === course.instructorId);
  const isAdmin = user?.role === "admin";
  const canManage = isOwner || isAdmin;
  if (course.status !== "published" && !canManage) notFound();

  const enrollment = user ? getEnrollment(user.id, course.id) : null;
  const certificate = user && enrollment ? getCertificateByUserAndCourse(user.id, course.id) : null;
  const progress = user && enrollment ? getProgressMap(user.id, course.id) : new Map();
  const reviews = getReviews(course.id, user?.id);
  const allLectures = course.sections.flatMap((s) => s.lectures);
  const completedCount = allLectures.filter((l) => progress.get(l.id)?.completed).length;
  const progressPercent = allLectures.length ? Math.round((completedCount / allLectures.length) * 100) : 0;
  const canReply = Boolean(user && (isOwner || isAdmin));

  const couponRows = getDb()
    .prepare("SELECT * FROM coupons WHERE course_id = ? AND active = 1 AND used_count < max_uses ORDER BY value DESC")
    .all(course.id) as Record<string, any>[];
  const activeCoupons = couponRows.filter((c) => !c.expires_at || new Date(c.expires_at).getTime() > Date.now());

  const sameCategory = listCourses({ status: "published", category: course.category }).filter(
    (c) => c.id !== course.id
  );
  const related = [...sameCategory, ...listCourses({ status: "published", sort: "popular" })].filter(
    (c, i, arr) => c.id !== course.id && arr.findIndex((x) => x.id === c.id) === i
  ).slice(0, 4);

  const cat = getCategory(course.category);
  const discount =
    course.originalPrice && course.originalPrice > course.price
      ? Math.round(((course.originalPrice - course.price) / course.originalPrice) * 100)
      : 0;

  const statusBanner =
    course.status !== "published" ? (
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm">
        <p className="font-semibold">
          <span className="font-extrabold uppercase">Preview mode:</span> this course is currently{" "}
          <span className="font-extrabold">{course.status}</span> and isn&apos;t visible to students yet.
          {course.rejectionReason && <span className="block text-xs opacity-80">Admin note: {course.rejectionReason}</span>}
        </p>
        <Link
          href={isAdmin ? "/admin/courses" : `/instructor/courses/${course.id}`}
          className="btn btn-dark btn-sm"
        >
          {isAdmin ? "Open moderation" : "Edit course"}
        </Link>
      </div>
    ) : null;

  return (
    <div>
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-gradient-to-b from-brand/12 via-transparent to-transparent" />
      <div className="container-page pt-6 pb-4">
        <nav className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-muted">
          <Link href="/" className="hover:text-ink">
            Home
          </Link>
          <span>/</span>
          <Link href="/courses" className="hover:text-ink">
            Courses
          </Link>
          <span>/</span>
          <Link href={`/courses?category=${course.category}`} className="hover:text-ink">
            {cat.name}
          </Link>
          <span>/</span>
          <span className="max-w-[220px] truncate text-ink">{course.title}</span>
        </nav>
      </div>

      <div className="container-page">
        {statusBanner}

        {/* HERO */}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_390px] lg:gap-10">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Link href={`/courses?category=${course.category}`} className="chip hover:bg-card">
                <span>{cat.emoji}</span> {cat.name}
              </Link>
              <span className="chip chip-outline">{course.difficulty}</span>
              <span className="chip chip-outline">
                <Globe className="h-3 w-3" /> {course.language}
              </span>
              {course.featured && (
                <span className="chip chip-brand">
                  <Sparkles className="h-3 w-3" /> Bestseller
                </span>
              )}
            </div>

            <h1 className="mt-4 font-display text-[2.15rem] leading-[0.98] font-bold tracking-[-0.04em] text-balance sm:text-5xl lg:text-[3.4rem]">
              {course.title}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{course.subtitle}</p>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-sm">
              <a href="#reviews" className="flex items-center gap-1.5 font-bold">
                <span className="font-display text-lg font-bold">{course.rating > 0 ? course.rating.toFixed(1) : "New"}</span>
                <RatingStars rating={course.rating} size={15} />
                <span className="text-xs font-semibold text-muted underline decoration-line underline-offset-4">
                  ({course.reviewCount} {course.reviewCount === 1 ? "review" : "reviews"})
                </span>
              </a>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-muted">
                <Users className="h-4 w-4" /> {course.studentCount} students enrolled
              </span>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-muted">
                <Clock3 className="h-4 w-4" /> {formatDuration(course.durationSeconds)} total
              </span>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-muted">
                <BookOpen className="h-4 w-4" /> {course.lectureCount} lessons
              </span>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Avatar name={course.instructor.name} color={course.instructor.avatarColor} size="md" />
              <div>
                <p className="flex items-center gap-1.5 text-sm font-bold">
                  Taught by {course.instructor.name}
                  {course.instructor.verified && <BadgeCheck className="h-4 w-4 text-sky" />}
                </p>
                <p className="text-xs text-muted">
                  {course.instructor.headline ?? "Verified Smart Vision instructor"} · Updated {formatDate(course.updatedAt)}
                </p>
              </div>
            </div>

            {user && enrollment ? (
              <div className="mt-6 inline-flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm font-semibold">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                You&apos;re enrolled in this course.
                {certificate && (
                  <Link href="/certificates" className="font-extrabold underline underline-offset-4">
                    View certificate
                  </Link>
                )}
              </div>
            ) : null}
          </div>

          {/* PURCHASE CARD */}
          <aside className="lg:row-span-2">
            <div className="card sticky top-24 overflow-hidden shadow-[var(--shadow)]">
              <TrailerModal
                category={course.category}
                title={course.title}
                thumbnail={course.thumbnail}
                videoUrl={course.promoVideoUrl}
              />
              <div className="p-5">
                {enrollment && user ? (
                  <>
                    <div className="flex items-center gap-3">
                      <ProgressRing value={progressPercent} size={52} stroke={6} />
                      <div>
                        <p className="font-display text-lg font-bold">
                          {progressPercent === 100 ? "Course complete!" : "You're learning this"}
                        </p>
                        <p className="text-xs font-semibold text-muted">
                          {completedCount} of {allLectures.length} lessons completed
                        </p>
                      </div>
                    </div>
                    <Link href={`/learn/${course.slug}`} className="btn btn-primary btn-lg mt-4 w-full">
                      {progressPercent === 0 ? "Start learning" : "Continue learning"} <ArrowRight className="h-4 w-4" />
                    </Link>
                    {certificate && (
                      <Link
                        href={`/verify/${certificate.code}`}
                        className="btn btn-outline mt-2 w-full"
                      >
                        <Award className="h-4 w-4" /> View verified certificate
                      </Link>
                    )}
                  </>
                ) : (
                  <>
                    <div className="flex flex-wrap items-end gap-2">
                      {course.price === 0 ? (
                        <span className="font-display text-4xl font-bold tracking-tight">Free</span>
                      ) : (
                        <>
                          <span className="font-display text-4xl font-bold tracking-tight">{formatPKR(course.price)}</span>
                          {course.originalPrice && course.originalPrice > course.price && (
                            <span className="pb-1 text-sm font-semibold text-muted line-through">
                              {formatPKR(course.originalPrice)}
                            </span>
                          )}
                          {discount > 0 && (
                            <span className="mb-1 rounded-full bg-coral/15 px-2 py-0.5 text-[11px] font-extrabold text-coral">
                              {discount}% off
                            </span>
                          )}
                        </>
                      )}
                    </div>
                    {activeCoupons.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="font-bold text-muted">Offers:</span>
                        {activeCoupons.slice(0, 3).map((c) => (
                          <span key={c.code} className="rounded-md border border-dashed px-1.5 py-0.5 font-extrabold">
                            {c.code} · {c.discount_type === "percent" ? `${c.value}% off` : `${formatPKR(c.value)} off`}
                          </span>
                        ))}
                      </div>
                    )}

                    {canManage ? (
                      <div className="mt-4 space-y-2">
                        <Link
                          href={isAdmin ? "/admin/courses" : `/instructor/courses/${course.id}`}
                          className="btn btn-primary btn-lg w-full"
                        >
                          <Pencil className="h-4 w-4" /> {isAdmin ? "Open admin moderation" : "Edit this course"}
                        </Link>
                        {isAdmin && (
                          <p className="text-center text-[11px] font-semibold text-muted">
                            Admin preview mode — students see the enrollment button here.
                          </p>
                        )}
                      </div>
                    ) : (
                      <>
                        <Link href={`/checkout/${course.slug}`} className="btn btn-primary btn-lg mt-4 w-full">
                          {course.price === 0 ? "Enroll for free" : "Enroll now"} <ArrowRight className="h-4 w-4" />
                        </Link>
                        <p className="mt-2.5 text-center text-[11px] font-semibold text-muted">
                          One-time payment · Lifetime access · {course.price === 0 ? "No card needed" : "JazzCash, EasyPaisa or card"}
                        </p>
                      </>
                    )}
                  </>
                )}

                <div className="mt-5 border-t pt-4">
                  <p className="mb-3 text-xs font-extrabold tracking-wide text-muted uppercase">This course includes</p>
                  <ul className="space-y-2.5 text-[13px] font-semibold text-ink2">
                    <li className="flex items-center gap-2.5">
                      <PlayCircle className="h-4 w-4 shrink-0 text-muted" /> {formatDuration(course.durationSeconds)} of on-demand video
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Layers className="h-4 w-4 shrink-0 text-muted" /> {course.lectureCount} lessons in {course.sections.length} sections
                    </li>
                    {course.quizCount > 0 && (
                      <li className="flex items-center gap-2.5">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-muted" /> Final quiz with instant results
                      </li>
                    )}
                    <li className="flex items-center gap-2.5">
                      <FileText className="h-4 w-4 shrink-0 text-muted" /> Downloadable PDFs & templates
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Smartphone className="h-4 w-4 shrink-0 text-muted" /> Access on mobile, tablet & desktop
                    </li>
                    <li className="flex items-center gap-2.5">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-muted" /> QR-verified certificate of completion
                    </li>
                  </ul>
                </div>

                <div className="mt-4 flex items-center gap-2 rounded-xl bg-paper2 px-3 py-2.5 text-[11px] font-bold">
                  <Target className="h-4 w-4 shrink-0 text-grape" />
                  <span>
                    Career tags:{" "}
                    {course.careerTags
                      .map((t) => getCareerPath(t)?.name ?? t)
                      .slice(0, 3)
                      .join(", ") || "Career-ready skills"}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* CONTENT */}
        <div className="mt-8 max-w-4xl space-y-12 pb-4">
          {course.whatYouWillLearn.length > 0 && (
            <section className="card p-5 sm:p-6">
              <h2 className="font-display text-2xl font-bold tracking-tight">What you&apos;ll learn</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {course.whatYouWillLearn.map((item) => (
                  <div key={item} className="flex gap-2.5 text-sm leading-relaxed text-ink2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {course.description && (
            <section>
              <p className="eyebrow mb-2">About this course</p>
              <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">What you&apos;re getting into.</h2>
              <p className="mt-4 text-[15px] leading-[1.8] whitespace-pre-line text-ink2">{course.description}</p>
              {course.skillTags.length > 0 && (
                <div className="mt-5">
                  <p className="mb-2 text-xs font-extrabold tracking-wide text-muted uppercase">Skills you&apos;ll practice</p>
                  <div className="flex flex-wrap gap-2">
                    {course.skillTags.map((skill) => (
                      <span key={skill} className="chip">
                        {skill.replace(/-/g, " ")}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* CURRICULUM */}
          <section id="curriculum" className="scroll-mt-24">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow mb-2">Curriculum</p>
                <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Lessons that build on each other.</h2>
              </div>
              <p className="text-xs font-semibold text-muted">
                {course.sections.length} sections · {allLectures.length} lessons · {formatDuration(course.durationSeconds)}
              </p>
            </div>

            <div className="space-y-3">
              {course.sections.map((section, idx) => {
                const sectionMinutes = Math.round(section.lectures.reduce((s, l) => s + l.durationSeconds, 0) / 60);
                return (
                  <details key={section.id} open={idx === 0} className="card group overflow-hidden">
                    <summary className="flex cursor-pointer list-none items-center gap-3 p-4 transition-colors hover:bg-paper2/50 sm:p-5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-paper2 font-display text-sm font-bold">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-base font-bold sm:text-lg">{section.title}</p>
                        <p className="mt-0.5 text-xs font-semibold text-muted">
                          {section.lectures.length} lessons · {sectionMinutes} min
                        </p>
                      </div>
                      <ChevronDown className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="border-t">
                      {section.lectures.map((lecture, li) => {
                        const done = Boolean(progress.get(lecture.id)?.completed);
                        const canOpen = Boolean(enrollment) || lecture.isPreview;
                        const href = enrollment
                          ? `/learn/${course.slug}?lecture=${lecture.id}`
                          : `/reels?course=${course.slug}&lecture=${lecture.id}`;
                        const inner = (
                          <>
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-paper2 text-ink2">
                              {done ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                              ) : canOpen ? (
                                <PlayCircle className="h-4 w-4" />
                              ) : (
                                <Lock className="h-3.5 w-3.5" />
                              )}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className={cn("text-sm font-semibold", !canOpen && "text-muted")}>
                                {String(li + 1).padStart(2, "0")}. {lecture.title}
                              </p>
                              {lecture.resources.length > 0 && (
                                <p className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-muted">
                                  <FileText className="h-3 w-3" /> {lecture.resources.length} resource
                                  {lecture.resources.length > 1 ? "s" : ""}
                                </p>
                              )}
                            </div>
                            {lecture.isPreview ? (
                              <span className="chip chip-brand !py-0.5 !text-[10px] uppercase">Free preview</span>
                            ) : (
                              <span className="shrink-0 text-[11px] font-semibold text-muted">
                                {Math.round(lecture.durationSeconds / 60)} min
                              </span>
                            )}
                          </>
                        );
                        return canOpen ? (
                          <Link
                            key={lecture.id}
                            href={href}
                            className="flex items-center gap-3 border-t px-4 py-3 transition-colors first:border-t-0 hover:bg-paper2/60 sm:px-5"
                          >
                            {inner}
                          </Link>
                        ) : (
                          <div key={lecture.id} className="flex items-center gap-3 border-t px-4 py-3 first:border-t-0 sm:px-5">
                            {inner}
                          </div>
                        );
                      })}
                    </div>
                  </details>
                );
              })}
            </div>
          </section>

          {course.requirements.length > 0 && (
            <section>
              <p className="eyebrow mb-2">Requirements</p>
              <h2 className="font-display text-2xl font-bold tracking-tight">Before you start</h2>
              <ul className="mt-4 space-y-2.5">
                {course.requirements.map((r) => (
                  <li key={r} className="flex gap-2.5 text-sm leading-relaxed text-ink2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink/50" /> {r}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* INSTRUCTOR */}
          <section>
            <p className="eyebrow mb-2">Your instructor</p>
            <div className="card mt-4 p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="relative shrink-0">
                  <Avatar name={course.instructor.name} color={course.instructor.avatarColor} size="xl" />
                  {course.instructor.verified && (
                    <span className="absolute -right-1 -bottom-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-card bg-sky text-white">
                      <BadgeCheck className="h-4 w-4" />
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-xl font-bold">{course.instructor.name}</h3>
                    {course.instructor.verified ? (
                      <span className="chip !bg-sky/12 !text-sky">
                        <BadgeCheck className="h-3 w-3" /> Verified instructor
                      </span>
                    ) : (
                      <span className="chip">Instructor</span>
                    )}
                  </div>
                  <p className="mt-1 text-sm font-semibold text-muted">
                    {course.instructor.headline ?? "Smart Vision instructor"}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs font-bold">
                    <span className="flex items-center gap-1.5">
                      <Star className="h-3.5 w-3.5 fill-amber text-amber" />
                      {course.instructor.rating > 0 ? course.instructor.rating.toFixed(1) : "New"} instructor rating
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-muted" /> {course.instructor.studentCount} students
                    </span>
                    <span className="flex items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5 text-muted" /> {course.instructor.courseCount} courses
                    </span>
                  </div>
                  {course.instructor.bio && (
                    <p className="mt-3 text-sm leading-relaxed text-muted">{course.instructor.bio}</p>
                  )}
                  {course.instructor.expertise && (
                    <p className="mt-3 text-xs font-semibold text-muted">
                      <span className="font-extrabold text-ink">Expertise:</span> {course.instructor.expertise}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* REVIEWS */}
          <ReviewSection
            courseId={course.id}
            courseSlug={course.slug}
            initialReviews={reviews}
            user={user}
            enrolled={Boolean(enrollment)}
            canReply={canReply}
          />

          {/* QA teaser */}
          <section className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-grape/12 text-grape">
                <MessageCircle className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-lg font-bold">Questions? Ask in the course Q&amp;A.</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  Enrolled students can ask questions on any lesson and get answers from the instructor.
                </p>
              </div>
            </div>
            <Link
              href={enrollment ? `/learn/${course.slug}?tab=qa` : `/checkout/${course.slug}`}
              className="btn btn-outline shrink-0"
            >
              {enrollment ? "Open Q&A" : "Join to ask"} <ArrowRight className="h-4 w-4" />
            </Link>
          </section>
        </div>
      </div>

      {/* RELATED */}
      {related.length > 0 && (
        <section className="container-page mt-8 pb-6">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow mb-2">Keep the momentum</p>
              <h2 className="section-heading">Students also explore</h2>
            </div>
            <Link href="/courses" className="btn btn-outline btn-sm">
              All courses <ArrowUpRightIcon />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ArrowUpRightIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}
