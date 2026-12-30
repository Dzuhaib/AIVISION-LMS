import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  Plus,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { requireRole } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { formatDate } from "@/lib/constants";
import { Avatar } from "@/components/avatar";
import { KycForm } from "@/components/kyc-form";

export const metadata: Metadata = {
  title: "Instructor verification",
  description: "Complete KYC verification to unlock course publishing and payouts.",
};

type ProfileRow = {
  user_id: string;
  status: string;
  headline: string | null;
  expertise: string | null;
  bio: string | null;
  cnic_url: string | null;
  degree_url: string | null;
  portfolio_url: string | null;
  rejection_reason: string | null;
  submitted_at: string | null;
  verified_at: string | null;
};

const PERKS = [
  {
    icon: BadgeCheck,
    title: "Verified badge",
    body: "A trust badge on your profile and every course you publish.",
  },
  {
    icon: ShieldCheck,
    title: "Submit courses",
    body: "Send completed courses for review so learners can discover them.",
  },
  {
    icon: Wallet,
    title: "Withdraw earnings",
    body: "Request payouts to JazzCash, EasyPaisa, or your bank account.",
  },
];

const STEPS = [
  { n: "01", title: "Share your story", body: "Add a clear headline, your expertise, and a short bio." },
  { n: "02", title: "Upload CNIC & degree", body: "A clear CNIC/ID photo is required; degree is optional." },
  { n: "03", title: "We review", body: "The Smart Vision team checks your application, usually quickly." },
  { n: "04", title: "Start earning", body: "Submit courses, get approved, and request payouts." },
];

export default async function InstructorOnboardingPage() {
  const user = await requireRole("instructor", "/instructor/onboarding");
  const profile = getDb().prepare("SELECT * FROM instructor_profiles WHERE user_id = ?").get(user.id) as
    | ProfileRow
    | undefined;
  const status = profile?.status ?? "not_started";

  if (status === "verified") {
    return (
      <section className="py-7 sm:py-10">
        <div className="container-x">
          <div className="mx-auto max-w-3xl">
            <div className="relative overflow-hidden rounded-[2rem] border border-brand/35 bg-brand/10 p-6 sm:p-9">
              <div
                className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full opacity-25 blur-3xl"
                style={{ background: "radial-gradient(circle, #b6ff3b 0%, transparent 70%)" }}
              />
              <div className="relative flex flex-wrap items-start justify-between gap-5">
                <div className="flex items-center gap-4">
                  <Avatar name={user.name} color={user.avatarColor} size="lg" />
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0b110d] px-3 py-1 text-[10px] font-extrabold tracking-[0.14em] text-brand uppercase">
                      <BadgeCheck className="h-3.5 w-3.5" /> Verified instructor
                    </span>
                    <h1 className="mt-2 font-display text-4xl leading-[0.95] font-bold tracking-tight">
                      You&apos;re verified, {user.name.split(" ")[0]}.
                    </h1>
                  </div>
                </div>
              </div>

              <p className="relative mt-5 max-w-xl text-sm leading-relaxed text-muted">
                Your identity is confirmed. You can now submit courses for review and request payouts from your
                instructor studio.
                {profile?.verified_at && (
                  <span className="mt-1 block text-xs font-semibold">
                    Verified on {formatDate(profile.verified_at)}
                  </span>
                )}
              </p>

              <div className="relative mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-line bg-card p-4">
                  <p className="text-[10px] font-extrabold tracking-[0.14em] text-muted uppercase">Headline</p>
                  <p className="mt-1.5 text-sm font-extrabold">{profile?.headline || "—"}</p>
                  <p className="mt-4 text-[10px] font-extrabold tracking-[0.14em] text-muted uppercase">Expertise</p>
                  <p className="mt-1.5 text-sm font-semibold text-ink/80">{profile?.expertise || "—"}</p>
                </div>
                <div className="rounded-2xl border border-line bg-card p-4">
                  <p className="text-[10px] font-extrabold tracking-[0.14em] text-muted uppercase">About you</p>
                  <p className="mt-1.5 text-xs leading-relaxed font-medium text-ink/80">{profile?.bio || "—"}</p>
                  {profile?.portfolio_url && (
                    <a
                      href={profile.portfolio_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-extrabold text-ink underline decoration-brand decoration-2 underline-offset-2"
                    >
                      View portfolio <ArrowRight className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>

              <div className="relative mt-6 flex flex-wrap gap-2.5">
                <Link href="/instructor" className="btn btn-primary">
                  Go to your studio <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/instructor/courses/new" className="btn btn-outline">
                  <Plus className="h-4 w-4" />Create a course
                </Link>
                <Link href="/instructor/payouts" className="btn btn-outline">
                  <Wallet className="h-4 w-4" />Payouts
                </Link>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {PERKS.map((p) => (
                <div key={p.title} className="card p-5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand/20 text-[#5f8a00]">
                    <p.icon className="h-4.5 w-4.5" />
                  </span>
                  <p className="mt-3 text-sm font-extrabold">{p.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{p.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  const formStatus = status === "pending" || status === "rejected" ? status : "not_started";

  return (
    <section className="py-7 sm:py-10">
      <div className="container-x">
        <div className="grid gap-8 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.1fr)] xl:items-start xl:gap-10">
          {/* Left: trust + steps */}
          <div className="xl:sticky xl:top-24">
            <p className="eyebrow">Instructor verification</p>
            <h1 className="mt-2.5 font-display text-4xl leading-[0.92] font-bold tracking-tight text-balance sm:text-5xl">
              Get verified. <span className="text-muted">Start teaching.</span>
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
              Smart Vision verifies every instructor before courses go live. It keeps the marketplace trusted, protects
              learners, and unlocks everything you need to earn.
            </p>

            <div className="mt-6 space-y-2.5">
              {PERKS.map((p) => (
                <div key={p.title} className="flex items-start gap-3.5 rounded-2xl border border-line bg-card p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand/20 text-[#5f8a00]">
                    <p.icon className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <p className="text-sm font-extrabold">{p.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted">{p.body}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-7">
              <p className="eyebrow">How it works</p>
              <ol className="mt-3 space-y-0">
                {STEPS.map((s, i) => (
                  <li key={s.n} className="relative flex gap-4 pb-5 last:pb-0">
                    {i < STEPS.length - 1 && (
                      <span className="absolute top-8 left-[15px] h-[calc(100%-28px)] w-px bg-line" aria-hidden="true" />
                    )}
                    <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-card font-display text-[10px] font-bold">
                      {s.n}
                    </span>
                    <div className="pt-0.5">
                      <p className="text-xs font-extrabold">{s.title}</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{s.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-2xl bg-surface p-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-card text-ink">
                {status === "pending" ? (
                  <Clock className="h-4 w-4" />
                ) : status === "rejected" ? (
                  <FileText className="h-4 w-4" />
                ) : (
                  <Users className="h-4 w-4" />
                )}
              </span>
              <p className="text-[11px] leading-relaxed font-medium text-muted">
                <span className="font-extrabold text-ink">Already applied?</span> You can update your details and
                resubmit any time before approval — your draft information is saved below.
              </p>
            </div>
          </div>

          {/* Right: form */}
          <div>
            <KycForm
              status={formStatus}
              rejectionReason={profile?.rejection_reason ?? null}
              initial={{
                headline: profile?.headline ?? "",
                expertise: profile?.expertise ?? "",
                bio: profile?.bio ?? "",
                cnicUrl: profile?.cnic_url ?? "",
                degreeUrl: profile?.degree_url ?? "",
                portfolioUrl: profile?.portfolio_url ?? "",
              }}
            />

            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] font-semibold text-muted">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#5f8a00]" /> No paperwork or notary needed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5 text-[#5f8a00]" /> Degree document optional
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#5f8a00]" /> Encrypted &amp; private
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
