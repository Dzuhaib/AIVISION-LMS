import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  Clapperboard,
  Clock3,
  Compass,
  Flame,
  GraduationCap,
  Play,
  QrCode,
  Rocket,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from "lucide-react";
import { listCourses } from "@/lib/data";
import { getDb } from "@/lib/db";
import { CAREER_PATHS, formatPKR } from "@/lib/constants";
import { CourseCard } from "@/components/course-card";
import { ReelTeaser } from "@/components/reel-teaser";
import { CourseArt } from "@/components/course-art";
import { Avatar } from "@/components/avatar";
import { ProgressRing } from "@/components/progress-ring";
import { RatingStars } from "@/components/rating-stars";

const TICKER = [
  "React",
  "Python",
  "UI/UX Design",
  "Performance Marketing",
  "Freelancing",
  "SQL",
  "Flutter",
  "Cybersecurity",
  "Content Creation",
  "Machine Learning",
  "Spoken English",
];

export default function HomePage() {
  const db = getDb();
  const all = listCourses({ status: "published" });
  const featured = all.filter((c) => c.featured);
  const trending = (featured.length >= 4 ? featured : [...featured, ...all]).slice(0, 4);
  const reelCourses = all.filter((c) => c.promoReelUrl).slice(0, 4);
  const heroCourse = trending[0] ?? all[0];

  const courseCountByCareer = new Map<string, number>();
  for (const c of all) for (const t of c.careerTags) courseCountByCareer.set(t, (courseCountByCareer.get(t) ?? 0) + 1);
  const careerPaths = CAREER_PATHS.map((p) => ({ ...p, count: courseCountByCareer.get(p.slug) ?? 0 }))
    .filter((p) => p.count > 0)
    .slice(0, 6);

  const stats = db
    .prepare(
      `SELECT COUNT(DISTINCT e.user_id) AS learners,
        (SELECT COUNT(*) FROM certificates) AS certificates,
        COALESCE((SELECT AVG(r.rating) FROM reviews r JOIN courses c ON c.id = r.course_id WHERE c.status = 'published' AND r.hidden = 0), 0) AS rating
       FROM enrollments e JOIN courses c ON c.id = e.course_id WHERE c.status = 'published'`
    )
    .get() as { learners: number; certificates: number; rating: number };

  return (
    <div className="overflow-hidden">
      {/* HERO */}
      <section className="relative">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="bg-grid absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]" />
          <div className="absolute -top-24 -left-24 h-[420px] w-[420px] rounded-full bg-brand/25 blur-[110px]" />
          <div className="absolute top-24 right-0 h-[360px] w-[360px] rounded-full bg-grape/20 blur-[110px]" />
        </div>

        <div className="container-page grid items-center gap-12 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div className="animate-fade-up">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border bg-card px-2 py-1.5 pr-3.5 text-xs font-bold shadow-sm">
              <span className="chip chip-brand !px-2.5">FOR GEN Z</span>
              <span className="text-ink2">Built for the Smart Vision AI ecosystem</span>
              <Sparkles className="h-3.5 w-3.5 text-grape" />
            </div>

            <h1 className="mt-6 font-display text-[2.65rem] leading-[0.95] font-bold tracking-[-0.045em] sm:text-6xl xl:text-[4.65rem]">
              Learn the skills your{" "}
              <span className="relative inline-block -rotate-1 rounded-2xl bg-brand px-3 pb-0.5 text-[#0c120e] shadow-[0_8px_0_rgba(12,18,14,0.9)]">
                future
              </span>{" "}
              actually needs.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              Short, career-focused courses taught by verified instructors. Preview in seconds, learn on your
              phone, earn certificates that actually verify — and get matched to the skills your career report
              says you need.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/courses" className="btn btn-primary btn-lg">
                Find your course <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/reels" className="btn btn-outline btn-lg">
                <Play className="h-4 w-4 fill-current" /> Watch course reels
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-4">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2.5">
                  {[
                    { name: "Ayesha Khan", color: "#c8ff3d" },
                    { name: "Fatima Noor", color: "#7c5cff" },
                    { name: "Ali Raza", color: "#22d3ee" },
                    { name: "Hira Iqbal", color: "#ff8a5b" },
                  ].map((p) => (
                    <Avatar key={p.name} name={p.name} color={p.color} size="sm" className="ring-2 ring-paper" />
                  ))}
                </div>
                <div className="text-xs leading-tight">
                  <p className="font-extrabold">Made for Pakistani learners</p>
                  <p className="mt-0.5 text-muted">Skills that work globally</p>
                </div>
              </div>
              <div className="h-8 w-px bg-line max-sm:hidden" />
              <div className="text-xs leading-tight">
                <div className="flex items-center gap-1.5">
                  <RatingStars rating={stats.rating || 4.8} size={13} />
                  <span className="font-extrabold">{(stats.rating || 4.8).toFixed(1)}</span>
                </div>
                <p className="mt-0.5 text-muted">From verified student reviews</p>
              </div>
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative mx-auto h-[450px] w-full max-w-[550px] sm:h-[510px]">
            <div className="absolute inset-x-10 top-10 bottom-10 rotate-3 rounded-[3.2rem] bg-gradient-to-br from-[#c8ff3d] via-[#6ee7b7] to-[#38bdf8]" />
            <div className="absolute inset-x-16 top-20 bottom-4 -rotate-6 rounded-[3rem] border-2 border-dashed border-ink/15" />

            {heroCourse && (
              <Link
                href={`/courses/${heroCourse.slug}`}
                className="card absolute top-10 left-2 z-10 w-[74%] -rotate-2 overflow-hidden shadow-[0_30px_60px_-25px_rgba(0,0,0,0.45)] transition-transform duration-300 hover:-translate-y-1 hover:rotate-0 sm:left-6"
              >
                <CourseArt
                  category={heroCourse.category}
                  title={heroCourse.title}
                  thumbnail={heroCourse.thumbnail}
                  className="aspect-[4/3] w-full"
                />
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Avatar name={heroCourse.instructorName} color="#7c5cff" size="xs" />
                      <div className="text-[11px] leading-tight">
                        <p className="font-bold">{heroCourse.instructorName}</p>
                        <p className="text-muted">Verified instructor</p>
                      </div>
                    </div>
                    <span className="font-display text-base font-bold">{formatPKR(heroCourse.price)}</span>
                  </div>
                  <div className="mt-3.5 flex items-center gap-3">
                    <ProgressRing value={68} size={38} stroke={4} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold">Keep going — you&apos;re 68% through</p>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-paper2">
                        <div className="h-full w-[68%] rounded-full bg-ink" />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            )}

            <div className="card absolute top-0 right-0 z-20 w-[44%] max-w-[190px] rotate-3 p-3.5 shadow-xl sm:right-2">
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-grape/15 text-grape">
                  <Target className="h-4 w-4" />
                </span>
                <span className="text-[10px] font-extrabold tracking-wide text-muted uppercase">Career match</span>
              </div>
              <p className="mt-2 font-display text-3xl font-bold tracking-tight">94%</p>
              <p className="text-[11px] font-semibold text-muted">Web Developer path</p>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-paper2">
                <div className="h-full w-[94%] rounded-full bg-grape" />
              </div>
            </div>

            <div className="card absolute bottom-10 left-0 z-20 w-[46%] max-w-[195px] -rotate-3 p-3.5 shadow-xl">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-coral/15 text-coral">
                  <Flame className="h-5 w-5" />
                </span>
                <div className="leading-tight">
                  <p className="font-display text-2xl font-bold">6 days</p>
                  <p className="text-[10px] font-bold text-muted">Learning streak</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-1">
                {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                  <span
                    key={i}
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-extrabold ${
                      i < 6 ? "bg-coral text-white" : "bg-paper2 text-muted"
                    }`}
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>

            <div className="card absolute right-0 bottom-0 z-20 w-[48%] max-w-[200px] rotate-2 p-3.5 shadow-xl sm:right-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
                  <QrCode className="h-5 w-5" />
                </span>
                <div className="leading-tight">
                  <p className="text-xs font-extrabold">Certificate verified</p>
                  <p className="mt-0.5 text-[10px] font-semibold text-muted">SV-7K2M9Q</p>
                </div>
                <CheckCircle2 className="ml-auto h-4 w-4 shrink-0 text-emerald-500" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TICKER */}
      <div className="relative overflow-hidden border-y border-white/10 bg-[#0c120e] py-4 text-white">
        <div className="flex w-max animate-marquee items-center gap-7">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-7" aria-hidden={dup === 1}>
              {TICKER.map((t) => (
                <span key={t} className="flex items-center gap-7">
                  <span className="font-display text-lg font-bold tracking-tight whitespace-nowrap sm:text-xl">{t}</span>
                  <span className="text-brand">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* FEATURES */}
      <section className="container-page py-14">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Clapperboard, title: "Reels-first previews", text: "Sample a course in 15 seconds before you spend a rupee.", color: "bg-grape/12 text-grape" },
            { icon: BadgeCheck, title: "Verified instructors", text: "KYC-checked experts with real industry experience.", color: "bg-sky/12 text-sky" },
            { icon: Target, title: "Career-path tagged", text: "Every course maps to roles and skills Smart Vision recommends.", color: "bg-coral/12 text-coral" },
            { icon: ShieldCheck, title: "Certificates that verify", text: "QR-verified proof of completion you can add to LinkedIn.", color: "bg-emerald-500/12 text-emerald-500" },
          ].map((f) => (
            <div key={f.title} className="card flex gap-3.5 p-4">
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${f.color}`}>
                <f.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-[15px] font-bold">{f.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-muted">{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TRENDING */}
      <section className="container-page pb-16">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-2">
              <TrendingUp className="h-3.5 w-3.5" /> Trending right now
            </p>
            <h2 className="section-heading">Courses people can&apos;t stop talking about.</h2>
          </div>
          <Link href="/courses" className="btn btn-outline btn-sm">
            View all courses <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {trending.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </section>

      {/* CAREER PATHS */}
      <section id="career-paths" className="scroll-mt-24 border-y bg-paper2/60 py-16">
        <div className="container-page">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="eyebrow mb-2">
                <Compass className="h-3.5 w-3.5" /> Smart Vision career paths
              </p>
              <h2 className="section-heading">Choose a lane. We&apos;ll map the skills.</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">
                Every course is tagged to real career paths and skill gaps — the same tags Smart Vision career
                reports use to recommend what to learn next.
              </p>
            </div>
            <Link href="/courses" className="btn btn-dark btn-sm">
              Browse by path <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {careerPaths.map((path) => (
              <Link
                key={path.slug}
                href={`/courses?career=${path.slug}`}
                className="card card-hover group flex items-center gap-4 p-4 sm:p-5"
              >
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-paper2 text-2xl transition-colors group-hover:bg-brand">
                  {path.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg font-bold tracking-tight">{path.name}</p>
                  <p className="mt-0.5 text-xs font-semibold text-muted">
                    {path.count} {path.count === 1 ? "course" : "courses"} matched
                  </p>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-muted transition-all group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* REELS */}
      <section className="container-page py-16">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-[#0c120e] text-white">
          <div className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-grape/40 blur-[90px]" />
          <div className="pointer-events-none absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-brand/25 blur-[90px]" />
          <div className="relative grid gap-10 p-6 sm:p-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-extrabold tracking-[0.14em] uppercase">
                <Clapperboard className="h-3.5 w-3.5 text-brand" /> Course reels
              </span>
              <h2 className="mt-5 font-display text-4xl leading-[1.02] font-bold tracking-tight text-balance sm:text-5xl">
                Skills in <span className="text-brand">15 seconds.</span>
              </h2>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/65">
                Scroll vertical previews from every course. Feel the teaching style, see the real projects, then
                jump straight into the full course.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/reels" className="btn btn-primary">
                  <Play className="h-4 w-4 fill-current" /> Open reels
                </Link>
                <Link href="/courses" className="btn border border-white/20 bg-white/5 text-white hover:bg-white/10">
                  Browse courses
                </Link>
              </div>
              <div className="mt-8 flex items-center gap-6 text-xs text-white/60">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-brand" /> Vertical previews
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-coral" /> Tap to enroll
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {reelCourses.map((course, i) => (
                <ReelTeaser key={course.id} course={course} priority={i < 2} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CAREER REPORT HOOK */}
      <section className="container-page pb-16">
        <div className="card overflow-hidden">
          <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="eyebrow mb-2">
                <Sparkles className="h-3.5 w-3.5" /> Your career, decoded
              </p>
              <h2 className="section-heading">From career report to job-ready.</h2>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted">
                Career counseling tells you where you stand. Smart Vision Learning helps you close the gap with
                a clear, affordable path — one skill at a time.
              </p>
              <Link href="/courses" className="btn btn-dark mt-6">
                Explore career-mapped courses <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="space-y-3">
              {[
                { n: "01", icon: Compass, title: "Your report spots the gap", text: "Smart Vision highlights the skills and roles that fit you best — and what's missing." },
                { n: "02", icon: Target, title: "Courses are tagged to match", text: "Filter by career path and skill tags like React, SQL, Figma or SEO." },
                { n: "03", icon: Award, title: "Learn, pass, get certified", text: "Finish 100% of lessons, pass the final quiz and unlock a QR-verified certificate." },
              ].map((step, i) => (
                <div key={step.n} className="relative flex gap-4 rounded-2xl border bg-paper2/50 p-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-card text-ink shadow-sm">
                    <step.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-display text-[15px] font-bold">
                      <span className="mr-2 text-xs font-extrabold text-muted">{step.n}</span>
                      {step.title}
                    </p>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted">{step.text}</p>
                  </div>
                  {i < 2 && (
                    <span className="absolute left-[38px] -bottom-3 z-10 hidden h-6 w-px bg-line sm:block" aria-hidden="true" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* GAMIFICATION */}
      <section className="border-y bg-paper2/60 py-16">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow mb-2">
              <Zap className="h-3.5 w-3.5" /> Built for momentum
            </p>
            <h2 className="section-heading">Small wins. Big momentum.</h2>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-muted">
              Learning is hard enough. Our streaks, XP and milestone badges make it feel like a game you actually
              want to win — without the cringe.
            </p>
            <ul className="mt-7 space-y-4">
              {[
                { icon: Flame, title: "Daily streaks", text: "Show up for a few minutes a day. Your streak counts the days you learn.", color: "bg-coral/15 text-coral" },
                { icon: Zap, title: "XP for every lesson", text: "Earn XP for completing lessons, passing quizzes and staying consistent.", color: "bg-amber/20 text-amber" },
                { icon: Trophy, title: "Milestone badges", text: "Unlock badges for streaks, quiz wins and finishing full courses.", color: "bg-grape/15 text-grape" },
              ].map((item) => (
                <li key={item.title} className="flex gap-3.5">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${item.color}`}>
                    <item.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-display text-[15px] font-bold">{item.title}</p>
                    <p className="mt-0.5 text-[13px] leading-relaxed text-muted">{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-lg">
            <div className="card relative z-10 overflow-hidden p-5 shadow-[var(--shadow)] sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-muted">Your learning vibe</p>
                  <p className="mt-0.5 font-display text-2xl font-bold">Level 3 · Consistent</p>
                </div>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-2xl">🔥</span>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-paper2 p-3.5">
                  <p className="text-[10px] font-extrabold tracking-wide text-muted uppercase">XP</p>
                  <p className="mt-1 font-display text-2xl font-bold">1,240</p>
                  <p className="text-[10px] font-semibold text-muted">+20 per lesson</p>
                </div>
                <div className="rounded-2xl bg-paper2 p-3.5">
                  <p className="text-[10px] font-extrabold tracking-wide text-muted uppercase">Streak</p>
                  <p className="mt-1 font-display text-2xl font-bold">6 days</p>
                  <p className="text-[10px] font-semibold text-muted">Personal best</p>
                </div>
                <div className="flex flex-col items-center justify-center rounded-2xl bg-ink p-3 text-paper">
                  <ProgressRing value={68} size={54} stroke={6} color="var(--brand)" track="rgba(255,255,255,0.14)">
                    <span className="text-[11px] font-extrabold">68%</span>
                  </ProgressRing>
                  <p className="mt-1 text-[10px] font-semibold opacity-70">Bootcamp</p>
                </div>
              </div>

              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-xs font-bold">
                  <span>This week</span>
                  <span className="text-muted">5 of 7 days</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  {[
                    { d: "Mon", done: true },
                    { d: "Tue", done: true },
                    { d: "Wed", done: true },
                    { d: "Thu", done: true },
                    { d: "Fri", done: true },
                    { d: "Sat", done: false },
                    { d: "Sun", done: false },
                  ].map((day) => (
                    <div key={day.d} className="flex flex-1 flex-col items-center gap-1.5">
                      <span
                        className={`flex h-9 w-full max-w-10 items-center justify-center rounded-xl text-[11px] font-extrabold ${
                          day.done ? "bg-brand text-[#0c120e]" : "bg-paper2 text-muted"
                        }`}
                      >
                        {day.done ? <CheckCircle2 className="h-4 w-4" /> : "·"}
                      </span>
                      <span className="text-[9px] font-bold text-muted">{day.d}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t pt-4">
                {[
                  { icon: Flame, label: "6-day streak" },
                  { icon: Award, label: "First certificate" },
                  { icon: Rocket, label: "Fast starter" },
                ].map((b) => (
                  <span key={b.label} className="inline-flex items-center gap-1.5 rounded-full bg-paper2 px-3 py-1.5 text-[11px] font-bold">
                    <b.icon className="h-3.5 w-3.5 text-coral" /> {b.label}
                  </span>
                ))}
              </div>
            </div>
            <div className="absolute -top-4 -right-3 z-20 hidden rotate-6 items-center gap-2 rounded-2xl border bg-card px-3.5 py-2.5 text-xs font-extrabold shadow-lg sm:flex">
              <Star className="h-4 w-4 fill-amber text-amber" /> +50 XP · Quiz passed
            </div>
            <div className="absolute -bottom-5 -left-3 z-20 hidden -rotate-3 items-center gap-2 rounded-2xl border bg-card px-3.5 py-2.5 text-xs font-extrabold shadow-lg sm:flex">
              <Clock3 className="h-4 w-4 text-grape" /> 12 min today
            </div>
            <div className="absolute inset-x-8 -bottom-6 -z-0 h-40 rounded-[2.5rem] bg-gradient-to-r from-brand via-emerald-300 to-sky-400 opacity-70 blur-2xl" />
          </div>
        </div>
      </section>

      {/* INSTRUCTOR CTA */}
      <section className="container-page py-16">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-brand p-7 text-[#0c120e] sm:p-12">
          <div className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full border-[36px] border-[#0c120e]/10" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full border-[30px] border-[#0c120e]/10" />
          <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#0c120e] px-3 py-1.5 text-[11px] font-extrabold tracking-[0.12em] text-brand uppercase">
                <GraduationCap className="h-3.5 w-3.5" /> For instructors
              </span>
              <h2 className="mt-5 font-display text-4xl leading-[0.98] font-bold tracking-tight text-balance sm:text-5xl">
                Know your craft? Turn it into a course.
              </h2>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#0c120e]/75">
                Upload structured recorded courses, build quizzes, run coupons and keep up to 80% of every sale.
                Get the Verified Instructor badge after a quick KYC check.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Link href="/teach" className="btn btn-dark btn-lg w-full">
                Become an instructor <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/instructor"
                className="btn btn-lg w-full border border-[#0c120e]/20 bg-transparent text-[#0c120e] hover:bg-[#0c120e]/5"
              >
                Open instructor studio
              </Link>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-bold text-[#0c120e]/75">
                <span className="inline-flex items-center gap-1.5">
                  <BadgeCheck className="h-4 w-4" /> 80% revenue share
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4" /> Course builder included
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
