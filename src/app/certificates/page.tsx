import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BadgeCheck,
  Download,
  ExternalLink,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getCertificatesByUser, getEnrolledCourses } from "@/lib/data";
import { formatDate } from "@/lib/constants";

export const metadata: Metadata = {
  title: "My certificates",
  description: "View, download, and share your Smart Vision Learning certificates.",
};

export default async function CertificatesPage() {
  const user = await requireUser("/certificates");
  const certificates = getCertificatesByUser(user.id);
  const enrolled = getEnrolledCourses(user.id);
  const certifiedCourseIds = new Set(certificates.map((c) => c.courseId));
  const nextUp = enrolled.find((c) => !certifiedCourseIds.has(c.id) && c.progressPercent < 100);

  return (
    <section className="bg-bg py-8 sm:py-12">
      <div className="container-x">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to my learning
        </Link>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Proof of skill</p>
            <h1 className="mt-2 font-display text-4xl leading-[0.92] font-bold tracking-tight text-balance sm:text-5xl">
              Your certificates.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
              Every certificate is verifiable with a unique code and QR. Share the verification link on your CV, LinkedIn,
              or portfolio — no login needed for anyone checking it.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-card px-4 py-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-grape/10 text-grape">
              <Award className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-2xl leading-none font-bold">{certificates.length}</p>
              <p className="mt-1 text-[11px] font-bold text-muted">
                certificate{certificates.length === 1 ? "" : "s"} earned
              </p>
            </div>
          </div>
        </div>

        {certificates.length === 0 ? (
          <div className="mt-8 card flex flex-col items-center px-6 py-12 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-surface text-muted">
              <GraduationCap className="h-8 w-8" />
            </span>
            <h2 className="mt-4 font-display text-2xl font-bold">Your first certificate is waiting.</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
              Complete every lesson in a course and pass all of its quizzes to unlock a verified certificate you can
              download and share.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              {nextUp ? (
                <Link
                  href={`/learn/${nextUp.slug}${nextUp.nextLectureId ? `?lecture=${nextUp.nextLectureId}` : ""}`}
                  className="btn btn-primary"
                >
                  Continue {nextUp.title} <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <Link href="/courses" className="btn btn-primary">
                  Browse courses <ArrowRight className="h-4 w-4" />
                </Link>
              )}
              <Link href="/dashboard" className="btn btn-outline">
                Go to dashboard
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {certificates.map((cert) => (
                <div key={cert.id} className="card overflow-hidden">
                  {/* Mini certificate preview */}
                  <div className="relative overflow-hidden border-b border-line bg-[#f6f1e3] p-5 text-[#0c120e] sm:p-6">
                    <div className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#0c120e]/12" />
                    <div className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full border-[20px] border-[#0c120e]/5" />
                    <div className="relative flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-[9px] bg-[#0c120e] font-display text-[10px] font-extrabold text-brand">
                          sv
                        </span>
                        <span className="font-display text-xs leading-none font-bold">
                          smart vision
                          <span className="mt-0.5 block text-[7px] font-extrabold tracking-[0.24em] text-[#0c120e]/50 uppercase">
                            learning
                          </span>
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#0c120e] px-2 py-0.5 text-[8px] font-extrabold tracking-wide text-brand uppercase">
                        <BadgeCheck className="h-2.5 w-2.5" /> Verified
                      </span>
                    </div>
                    <div className="relative mt-5">
                      <p className="text-[9px] font-extrabold tracking-[0.24em] text-[#0c120e]/50 uppercase">
                        Certificate of Completion
                      </p>
                      <p className="mt-1.5 font-display text-lg leading-none font-bold tracking-tight">
                        {cert.studentName}
                      </p>
                      <p className="mt-1.5 text-[10px] font-semibold text-[#0c120e]/60">successfully completed</p>
                      <p className="mt-0.5 line-clamp-2 font-display text-xl leading-[1.05] font-bold">{cert.courseTitle}</p>
                    </div>
                    <div className="relative mt-5 flex items-end justify-between gap-3">
                      <div>
                        <p className="font-display text-sm italic">{cert.instructorName}</p>
                        <p className="mt-0.5 text-[8px] font-extrabold tracking-[0.14em] text-[#0c120e]/50 uppercase">
                          Instructor
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-[11px] font-bold tracking-wide">{cert.code}</p>
                        <p className="mt-0.5 text-[8px] font-extrabold tracking-[0.12em] text-[#0c120e]/45 uppercase">
                          {formatDate(cert.issuedAt)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5">
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-muted">
                      <Sparkles className="h-3.5 w-3.5 text-ink" /> Issued {formatDate(cert.issuedAt)} ·{" "}
                      <span className="font-mono font-bold text-ink">{cert.code}</span>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link href={`/verify/${cert.code}`} className="btn btn-primary btn-sm flex-1">
                        <ExternalLink className="h-3.5 w-3.5" /> View &amp; verify
                      </Link>
                      <a
                        href={`/api/certificates/${encodeURIComponent(cert.code)}/pdf`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline btn-sm flex-1"
                      >
                        <Download className="h-3.5 w-3.5" /> Download PDF
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {nextUp && (
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-[1.75rem] border border-line bg-surface px-5 py-5 sm:px-7">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-ink text-brand">
                    <GraduationCap className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-display text-lg leading-tight font-bold">Earn your next certificate</p>
                    <p className="mt-0.5 text-xs font-semibold text-muted">
                      You&apos;re {nextUp.progressPercent}% through {nextUp.title}.
                    </p>
                  </div>
                </div>
                <Link
                  href={`/learn/${nextUp.slug}${nextUp.nextLectureId ? `?lecture=${nextUp.nextLectureId}` : ""}`}
                  className="btn btn-dark"
                >
                  Continue learning <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
