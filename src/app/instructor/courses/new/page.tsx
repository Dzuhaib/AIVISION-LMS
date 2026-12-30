import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Layers,
  ListChecks,
  PlayCircle,
  Wallet,
} from "lucide-react";
import { requireRole } from "@/lib/auth";
import { NewCourseForm } from "@/components/new-course-form";

export const metadata: Metadata = {
  title: "Create a new course",
  description: "Start a new course draft in the instructor studio.",
};

const STEPS = [
  { icon: Layers, title: "Add course details", body: "Subtitle, description, price, thumbnail, and what students will learn." },
  { icon: PlayCircle, title: "Build the curriculum", body: "Organize lessons into sections. Add videos, descriptions, and resources." },
  { icon: ListChecks, title: "Add a quiz", body: "Test understanding with multiple-choice questions and explanations." },
  { icon: BadgeCheck, title: "Submit for review", body: "Once you're KYC verified, send it to the Smart Vision team for approval." },
];

export default async function NewInstructorCoursePage() {
  await requireRole("instructor", "/instructor/courses/new");

  return (
    <section className="py-7 sm:py-9">
      <div className="container-x">
        <Link
          href="/instructor/courses"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to my courses
        </Link>

        <div className="mt-4 grid gap-8 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.8fr)] xl:items-start xl:gap-10">
          <div>
            <p className="eyebrow">New course</p>
            <h1 className="mt-2.5 font-display text-4xl leading-[0.92] font-bold tracking-tight text-balance sm:text-5xl">
              Create something <span className="text-muted">worth learning.</span>
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
              Start with the essentials. Your course stays a private draft in your studio until you&apos;re ready to
              submit it for review.
            </p>
            <div className="mt-6">
              <NewCourseForm />
            </div>
          </div>

          <aside className="space-y-4 xl:sticky xl:top-24">
            <div className="card p-5 sm:p-6">
              <p className="eyebrow">What happens next</p>
              <h2 className="mt-2 font-display text-2xl leading-none font-bold">From idea to launch</h2>
              <ol className="mt-5 space-y-0">
                {STEPS.map((s, i) => (
                  <li key={s.title} className="relative flex gap-4 pb-5 last:pb-0">
                    {i < STEPS.length - 1 && (
                      <span className="absolute top-10 left-[19px] h-[calc(100%-36px)] w-px bg-line" aria-hidden="true" />
                    )}
                    <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-line bg-surface text-ink">
                      <s.icon className="h-4.5 w-4.5" />
                    </span>
                    <div className="pt-0.5">
                      <p className="text-sm font-extrabold">{s.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">{s.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-[1.5rem] border border-line bg-card p-5 sm:p-6">
              <p className="eyebrow">Smart Vision tip</p>
              <p className="mt-2 text-sm leading-relaxed font-semibold text-ink/85">
                Short, outcome-focused lessons work best. Aim for 5–12 minutes per video and finish each section with a
                quick win students can apply right away.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  { icon: Clock, label: "5–12 min lessons" },
                  { icon: CheckCircle2, label: "Clear outcomes" },
                  { icon: Wallet, label: "20% platform fee" },
                ].map((t) => (
                  <span
                    key={t.label}
                    className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1.5 text-[10px] font-extrabold text-ink/75"
                  >
                    <t.icon className="h-3 w-3" /> {t.label}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-[1.5rem] bg-[#0b110d] p-5 text-white">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand text-[#0c120e]">
                <Wallet className="h-4.5 w-4.5" />
              </span>
              <div>
                <p className="text-xs font-extrabold">You keep 80% of every sale</p>
                <p className="mt-1 text-[11px] leading-relaxed text-white/55">
                  Prices are in PKR. Payouts to JazzCash, EasyPaisa, or bank once KYC is verified.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
