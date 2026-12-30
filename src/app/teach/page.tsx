import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  Check,
  Clock,
  FileCheck,
  GraduationCap,
  LayoutDashboard,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Wallet,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { formatPKR } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Teach on Smart Vision",
  description:
    "Turn what you know into income. Build a course, get verified, and teach thousands of motivated learners across Pakistan on your own schedule.",
};

const STEPS = [
  {
    n: "01",
    icon: ShieldCheck,
    title: "Apply & verify",
    body: "Create an instructor account and submit quick KYC — CNIC and a short profile. Our team reviews applications fast.",
  },
  {
    n: "02",
    icon: LayoutDashboard,
    title: "Build your course",
    body: "Use the course studio to add lessons, quizzes, pricing, and coupons. No editing software or website needed.",
  },
  {
    n: "03",
    icon: FileCheck,
    title: "Get reviewed & published",
    body: "Submit for approval. Once our team checks quality, your course goes live to learners across the country.",
  },
  {
    n: "04",
    icon: Wallet,
    title: "Earn & withdraw",
    body: "Track sales and earnings in real time. Request payouts to JazzCash, EasyPaisa, or your bank once you cross Rs 1,000.",
  },
];

const FAQS = [
  {
    q: "How much does Smart Vision keep from each sale?",
    a: "The platform keeps a transparent commission (20% at launch) and you keep the rest of every sale. There are no listing fees, no hidden charges, and you see your exact share on every order.",
  },
  {
    q: "Do I need a degree or teaching experience?",
    a: "No. We care about real, demonstrable skill. A verified profile, clear course outline, and strong sample lessons matter far more than formal credentials. KYC is required so students know you're a real person.",
  },
  {
    q: "What can I teach?",
    a: "Practical, career-focused skills: web development, AI and data, design, digital marketing, freelancing, business, cybersecurity, and more. If learners can finish your course with a portfolio piece, it belongs here.",
  },
  {
    q: "How do I record videos?",
    a: "Upload anything you already produce — a phone recording, screen capture, or edited lesson. You'll just need a video URL per lesson and a short promo reel to show off the course.",
  },
  {
    q: "When and how do I get paid?",
    a: "Your earnings accumulate in your instructor wallet after each paid enrollment. Once your available balance reaches Rs 1,000, request a payout via JazzCash, EasyPaisa, or bank transfer. The admin team processes requests.",
  },
  {
    q: "Why do I need KYC?",
    a: "The verified badge builds trust with students and lets us pay you legitimately. We only ask for a CNIC / ID image and your profile details — never more than needed to verify identity.",
  },
];

export default async function TeachPage() {
  const user = await getSessionUser();
  const isInstructor = user?.role === "instructor";
  const ctaHref = isInstructor ? "/instructor" : "/register?role=instructor";
  const ctaLabel = isInstructor ? "Open your instructor studio" : "Start teaching today";

  return (
    <div className="bg-bg">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0b110d] pt-10 pb-16 text-white sm:pt-14 sm:pb-20">
        <div
          className="pointer-events-none absolute -top-24 -left-20 h-[28rem] w-[28rem] rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, #b6ff3b 0%, transparent 70%)" }}
        />
        <div
          className="pointer-events-none absolute -right-24 -bottom-32 h-[26rem] w-[26rem] rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, #7c5cff 0%, transparent 70%)" }}
        />

        <div className="container-x relative grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-[10px] font-extrabold tracking-[0.16em] text-brand uppercase">
              <Sparkles className="h-3 w-3" /> Teach on Smart Vision
            </p>
            <h1 className="mt-5 font-display text-[2.8rem] leading-[0.9] font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Turn what you know
              <br />
              into <span className="text-brand">income.</span>
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/65 sm:text-base">
              Share practical skills with thousands of motivated learners across Pakistan. Build your course on your
              schedule, keep the majority of every sale, and get paid to your mobile wallet.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href={ctaHref} className="btn btn-primary btn-lg">
                {ctaLabel} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="#how-it-works"
                className="btn btn-lg border border-white/15 bg-transparent text-white hover:bg-white/10"
              >
                See how it works
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-semibold text-white/60">
              <span className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-brand" /> Free to list
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-brand" /> Keep 80% of every sale
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-brand" /> Payouts to JazzCash &amp; EasyPaisa
              </span>
            </div>

            <div className="mt-8 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6">
              <div>
                <p className="font-display text-3xl leading-none font-bold">38k+</p>
                <p className="mt-1 text-[11px] font-semibold text-white/50">Learners ready to grow</p>
              </div>
              <div>
                <p className="font-display text-3xl leading-none font-bold">4.8/5</p>
                <p className="mt-1 text-[11px] font-semibold text-white/50">Average course rating</p>
              </div>
              <div>
                <p className="font-display text-3xl leading-none font-bold">Rs 1k</p>
                <p className="mt-1 text-[11px] font-semibold text-white/50">Minimum payout threshold</p>
              </div>
            </div>
          </div>

          {/* Earnings mock */}
          <div className="relative mx-auto w-full max-w-[440px]">
            <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.05] p-5 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] backdrop-blur-sm sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-extrabold tracking-[0.16em] text-white/45 uppercase">
                    Instructor earnings
                  </p>
                  <p className="mt-1.5 font-display text-4xl leading-none font-bold">{formatPKR(184500)}</p>
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brand/15 px-2 py-0.5 text-[10px] font-extrabold text-brand">
                    ↑ 18% this month
                  </p>
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand text-[#0c120e]">
                  <Banknote className="h-5 w-5" />
                </span>
              </div>

              <div className="mt-6 flex h-32 items-end gap-2.5">
                {[38, 48, 42, 64, 58, 78, 70, 92, 84, 100].map((h, i) => (
                  <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                    <div
                      className={
                        i === 9
                          ? "w-full rounded-t-md bg-brand"
                          : i >= 7
                            ? "w-full rounded-t-md bg-brand/55"
                            : "w-full rounded-t-md bg-white/15"
                      }
                      style={{ height: `${h}%` }}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between text-[9px] font-bold tracking-wide text-white/35 uppercase">
                <span>Week 1</span>
                <span>Week 10</span>
              </div>

              <div className="mt-5 space-y-2 border-t border-white/10 pt-4">
                <div className="flex items-center justify-between rounded-xl bg-white/[0.04] px-3 py-2.5">
                  <span className="flex items-center gap-2 text-xs font-bold">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#ff5a5f]/15 text-xs">
                      📱
                    </span>
                    New enrollment · Web Dev
                  </span>
                  <span className="text-xs font-extrabold text-brand">+{formatPKR(6800)}</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-white/[0.04] px-3 py-2.5">
                  <span className="flex items-center gap-2 text-xs font-bold">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand/15 text-xs">
                      💸
                    </span>
                    Payout to JazzCash
                  </span>
                  <span className="text-xs font-extrabold text-white/70">Paid</span>
                </div>
              </div>
            </div>

            <span className="absolute -top-4 -right-3 inline-flex rotate-[4deg] items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[10px] font-extrabold text-[#0c120e] shadow-xl">
              <BadgeCheck className="h-3.5 w-3.5 text-[#5f8a00]" /> Verified instructor
            </span>
            <span className="absolute -bottom-4 -left-3 inline-flex -rotate-[3deg] items-center gap-1.5 rounded-full bg-grape px-3 py-1.5 text-[10px] font-extrabold text-white shadow-xl">
              <Star className="h-3.5 w-3.5 fill-amber text-amber" /> 4.9 course rating
            </span>
          </div>
        </div>
      </section>

      {/* Why teach */}
      <section className="container-x py-14 sm:py-20">
        <div className="max-w-2xl">
          <p className="eyebrow">Why instructors choose us</p>
          <h2 className="mt-3 font-display text-3xl leading-[0.95] font-bold tracking-tight text-balance sm:text-4xl">
            Everything you need to teach. <span className="text-muted">Nothing you don&apos;t.</span>
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            We handle the storefront, payments, and trust. You focus on making lessons that change careers.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: BadgeCheck,
              title: "Verified trust",
              body: "A KYC-verified badge signals legitimacy to students and unlocks payouts.",
              tone: "bg-brand/20 text-[#5f8a00]",
            },
            {
              icon: LayoutDashboard,
              title: "Built-in studio",
              body: "Create sections, lessons, quizzes, coupons, and pricing from one simple dashboard.",
              tone: "bg-sky/10 text-sky",
            },
            {
              icon: Users,
              title: "Mobile-first learners",
              body: "Your course reaches students on the phones they already use, even on slower connections.",
              tone: "bg-grape/10 text-grape",
            },
            {
              icon: Banknote,
              title: "Fast local payouts",
              body: "Withdraw earnings to JazzCash, EasyPaisa, or a bank account after Rs 1,000.",
              tone: "bg-coral/10 text-coral",
            },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="card p-5 sm:p-6">
                <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${f.tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-xl leading-tight font-bold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-y border-line bg-surface py-14 sm:py-20">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="eyebrow">How it works</p>
              <h2 className="mt-3 font-display text-3xl leading-[0.95] font-bold tracking-tight text-balance sm:text-4xl">
                From idea to first sale in four steps.
              </h2>
            </div>
            <Link href={ctaHref} className="btn btn-dark hidden sm:inline-flex">
              {isInstructor ? "Go to studio" : "Get started"} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.n} className="relative rounded-[1.5rem] border border-line bg-card p-5 sm:p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-4xl leading-none font-bold text-muted/40">{s.n}</span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-bg">
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-lg leading-tight font-bold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 rounded-[1.5rem] border border-line bg-card p-4 sm:p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand/20 text-[#5f8a00]">
              <Clock className="h-4.5 w-4.5" />
            </span>
            <p className="min-w-0 flex-1 text-sm leading-relaxed text-muted">
              <span className="font-bold text-ink">Most instructors finish their first course in 2–3 weeks</span> working
              evenings. KYC review is usually quick — you can start building while it&apos;s pending.
            </p>
            <Link href={ctaHref} className="btn btn-primary w-full sm:w-auto">
              {ctaLabel} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* What you can teach */}
      <section className="container-x py-14 sm:py-20">
        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div>
            <p className="eyebrow">What sells on Smart Vision</p>
            <h2 className="mt-3 font-display text-3xl leading-[0.95] font-bold tracking-tight text-balance sm:text-4xl">
              If it helps someone get hired, paid, or promoted — it belongs here.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              Our learners are students, career switchers, freelancers, and small business owners. They want skills they
              can use this week, not theory for a semester away.
            </p>

            <ul className="mt-5 space-y-2.5">
              {[
                "Project-based courses with a clear, practical outcome",
                "Short lessons that work on a phone and a tight data plan",
                "Real examples from Pakistani workplaces and clients",
                "Quizzes and a final certificate that proves completion",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm font-semibold">
                  <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-brand text-[#0c120e]">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              { emoji: "💻", name: "Web & App Dev", tone: "from-[#d9f7ff] to-[#a5e9ff]" },
              { emoji: "🤖", name: "AI & Data", tone: "from-[#e7ddff] to-[#cbb8ff]" },
              { emoji: "🎨", name: "Design & UX", tone: "from-[#ffe3ec] to-[#ffbfd2]" },
              { emoji: "📈", name: "Marketing", tone: "from-[#fff1c9] to-[#ffe08a]" },
              { emoji: "💼", name: "Freelancing", tone: "from-[#d9ffe8] to-[#a6f5c9]" },
              { emoji: "🔐", name: "Cybersecurity", tone: "from-[#d9f0ff] to-[#a9dbff]" },
            ].map((c, i) => (
              <div
                key={c.name}
                className={`flex min-h-[116px] flex-col justify-between rounded-[1.25rem] bg-gradient-to-br ${c.tone} p-4 text-[#0c120e] shadow-sm ${i % 2 === 1 ? "translate-y-3" : ""}`}
              >
                <span className="text-2xl">{c.emoji}</span>
                <span className="font-display text-base leading-tight font-bold">{c.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-line bg-surface py-14 sm:py-20">
        <div className="container-x max-w-3xl">
          <div className="text-center">
            <p className="eyebrow">Questions, answered</p>
            <h2 className="mt-3 font-display text-3xl leading-[0.95] font-bold tracking-tight text-balance sm:text-4xl">
              The details before you dive in.
            </h2>
          </div>
          <div className="mt-7 space-y-3">
            {FAQS.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-line bg-card px-5 py-4 open:shadow-[0_16px_40px_-30px_rgba(12,18,14,0.45)]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-extrabold sm:text-[15px]">
                  {f.q}
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface text-muted transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="container-x py-14 sm:py-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-[#0b110d] px-6 py-10 text-white sm:px-10 sm:py-12 lg:px-14">
          <div
            className="pointer-events-none absolute -top-24 -right-16 h-80 w-80 rounded-full opacity-30 blur-3xl"
            style={{ background: "radial-gradient(circle, #b6ff3b 0%, transparent 70%)" }}
          />
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.16em] text-brand uppercase">
                <PlayCircle className="h-3.5 w-3.5" /> Your first lesson is waiting
              </p>
              <h2 className="mt-3 font-display text-3xl leading-[0.95] font-bold tracking-tight text-balance sm:text-4xl">
                Someone out there needs exactly what you know.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/60">
                Start your instructor profile today. It&apos;s free, and verification only takes a few minutes.
              </p>
            </div>
            <div className="flex w-full flex-col gap-2.5 sm:w-auto">
              <Link href={ctaHref} className="btn btn-primary btn-lg">
                {ctaLabel} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/courses" className="btn border border-white/15 bg-transparent text-white hover:bg-white/10">
                <GraduationCap className="h-4 w-4" /> See courses first
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
