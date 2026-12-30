import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  Building2,
  Check,
  GraduationCap,
  QrCode,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { VerifyForm } from "@/components/verify-form";

export const metadata: Metadata = {
  title: "Verify a certificate",
  description:
    "Verify the authenticity of any Smart Vision Learning certificate instantly with its unique code or QR scan.",
};

const DEMO_CODES = ["SV-7K2M9Q", "SV-4X8N2P"];

export default function VerifyPage() {
  return (
    <section className="relative overflow-hidden bg-bg py-10 sm:py-16">
      <div
        className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, #b6ff3b 0%, transparent 70%)" }}
      />
      <div className="container-x relative">
        <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div>
            <p className="eyebrow inline-flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5" /> Trust & verification
            </p>
            <h1 className="mt-4 font-display text-4xl leading-[0.92] font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Real skills.
              <br />
              <span className="text-muted">Verifiable proof.</span>
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
              Every Smart Vision certificate has a unique code and QR. Employers, universities, and clients can confirm
              the holder&apos;s achievement in seconds — no login required.
            </p>

            <div className="mt-7 max-w-xl rounded-[1.75rem] border border-line bg-card p-4 shadow-[0_20px_60px_-40px_rgba(12,18,14,0.4)] sm:p-5">
              <VerifyForm />
              <div className="mt-3.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-muted">
                <span>Try a demo certificate:</span>
                {DEMO_CODES.map((code) => (
                  <Link
                    key={code}
                    href={`/verify/${code}`}
                    className="rounded-full border border-line bg-surface px-2.5 py-1 font-extrabold tracking-wide text-ink transition-colors hover:border-ink/30"
                  >
                    {code}
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                {
                  icon: QrCode,
                  title: "Scan the QR",
                  body: "Point any phone camera at the certificate QR to open its live verification page.",
                },
                {
                  icon: BadgeCheck,
                  title: "Instant confirmation",
                  body: "See the student, course, instructor, and issue date straight from our records.",
                },
                {
                  icon: ShieldCheck,
                  title: "Tamper-evident",
                  body: "Each code is unique and issued only after 100% completion and passing all quizzes.",
                },
              ].map((f) => {
                const Icon = f.icon;
                return (
                  <div key={f.title}>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/20 text-[#5f8a00]">
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <p className="mt-2.5 text-sm font-extrabold">{f.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{f.body}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Certificate specimen */}
          <div className="relative mx-auto w-full max-w-[520px]">
            <div
              className="absolute -inset-4 -z-10 rounded-[2.5rem] opacity-25 blur-2xl"
              style={{ background: "linear-gradient(135deg, #b6ff3b, #7c5cff)" }}
            />
            <div className="relative overflow-hidden rounded-[1.75rem] border-[6px] border-[#0c120e] bg-[#f6f1e3] p-6 text-[#0c120e] shadow-[0_30px_80px_-30px_rgba(12,18,14,0.55)] sm:p-8">
              <div className="pointer-events-none absolute inset-3 rounded-[1.1rem] border border-[#0c120e]/15" />
              <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full border-[26px] border-[#0c120e]/5" />

              <div className="relative flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#0c120e] font-display text-[11px] font-extrabold text-brand">
                    sv
                  </span>
                  <span className="font-display text-sm leading-none font-bold">
                    smart vision
                    <span className="mt-0.5 block text-[8px] font-extrabold tracking-[0.24em] text-[#0c120e]/50 uppercase">
                      learning
                    </span>
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#0c120e] px-2.5 py-1 text-[9px] font-extrabold tracking-[0.12em] text-brand uppercase">
                  <BadgeCheck className="h-3 w-3" /> Verified
                </span>
              </div>

              <div className="relative mt-7 text-center">
                <p className="text-[10px] font-extrabold tracking-[0.3em] text-[#0c120e]/50 uppercase">
                  Certificate of Completion
                </p>
                <p className="mt-4 text-xs font-semibold text-[#0c120e]/60">This certifies that</p>
                <p className="mt-1.5 font-display text-3xl leading-none font-bold tracking-tight text-balance sm:text-4xl">
                  Ayesha Khan
                </p>
                <div className="mx-auto mt-3 h-0.5 w-16 rounded-full bg-brand" />
                <p className="mt-3 text-xs font-semibold text-[#0c120e]/60">has successfully completed</p>
                <p className="mt-1 font-display text-xl leading-tight font-bold text-balance">
                  Full-Stack Web Development with React &amp; Node.js
                </p>
              </div>

              <div className="relative mt-7 flex items-end justify-between gap-4">
                <div className="text-left">
                  <p className="font-display text-lg italic">Bilal Ahmed</p>
                  <div className="mt-1 h-px w-28 bg-[#0c120e]/25" />
                  <p className="mt-1 text-[9px] font-extrabold tracking-[0.14em] text-[#0c120e]/50 uppercase">
                    Instructor · Verified
                  </p>
                </div>
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-[#0c120e]/30 text-[#0c120e]/45">
                  <QrCode className="h-8 w-8" />
                </div>
                <div className="text-right">
                  <p className="font-display text-sm font-bold">SV-7K2M9Q</p>
                  <p className="mt-1 text-[9px] font-extrabold tracking-[0.14em] text-[#0c120e]/50 uppercase">
                    Certificate ID
                  </p>
                </div>
              </div>
            </div>
            <span className="absolute -top-3 -left-3 inline-flex rotate-[-6deg] items-center gap-1 rounded-full bg-grape px-3 py-1.5 text-[10px] font-extrabold text-white shadow-lg">
              <Sparkles className="h-3 w-3" /> Sample
            </span>
          </div>
        </div>

        {/* For employers */}
        <div className="mt-14 grid gap-4 rounded-[1.75rem] border border-line bg-card p-6 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-6 sm:p-8">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-bg">
            <Building2 className="h-5 w-5" />
          </span>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-display text-xl leading-tight font-bold">Hiring or admitting students?</p>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
                Ask for the certificate code or scan the QR on their PDF. The verification page confirms the exact
                course, instructor, and issue date in our database — nothing to install.
              </p>
            </div>
            <Link href="/courses" className="btn btn-outline shrink-0">
              <GraduationCap className="h-4 w-4" /> Explore courses
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] font-semibold text-muted">
          <span className="flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5 text-ink" /> No login needed to verify
          </span>
          <span className="flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5 text-ink" /> Works on mobile &amp; desktop
          </span>
          <span className="flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5 text-ink" /> PDF download available
          </span>
        </div>
      </div>
    </section>
  );
}
