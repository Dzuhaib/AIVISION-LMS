import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import QRCode from "qrcode";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  Download,
  GraduationCap,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  User,
} from "lucide-react";
import { getCertificateByCode, getCourseCardById } from "@/lib/data";
import { formatDate } from "@/lib/constants";
import { VerifyForm } from "@/components/verify-form";

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  const cert = getCertificateByCode(code);
  if (!cert) return { title: "Certificate not found" };
  return {
    title: `${cert.code} — Certificate verified`,
    description: `${cert.studentName} earned a certificate for ${cert.courseTitle} from Smart Vision Learning.`,
  };
}

export default async function VerifyCertificatePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const cert = getCertificateByCode(code);

  if (!cert) {
    return (
      <section className="container-x flex min-h-[70vh] max-w-2xl flex-col items-center justify-center py-14 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-coral/12 text-coral">
          <ShieldAlert className="h-8 w-8" />
        </span>
        <p className="mt-5 text-[11px] font-extrabold tracking-[0.18em] text-muted uppercase">Verification failed</p>
        <h1 className="mt-2 font-display text-4xl leading-[0.95] font-bold tracking-tight text-balance">
          We couldn&apos;t verify that code.
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
          The code <span className="rounded bg-surface px-1.5 py-0.5 font-bold tracking-wide text-ink">{code}</span>{" "}
          doesn&apos;t match any certificate in our records. Double-check for typos, or paste the full code from the
          certificate.
        </p>
        <div className="mt-6 w-full rounded-[1.5rem] border border-line bg-card p-4 sm:p-5">
          <VerifyForm initialCode="" compact autoFocus />
          <p className="mt-2.5 text-[11px] font-semibold text-muted">
            Demo codes:{" "}
            <Link href="/verify/SV-7K2M9Q" className="font-bold text-ink underline decoration-brand decoration-2 underline-offset-2">
              SV-7K2M9Q
            </Link>{" "}
            or{" "}
            <Link href="/verify/SV-4X8N2P" className="font-bold text-ink underline decoration-brand decoration-2 underline-offset-2">
              SV-4X8N2P
            </Link>
          </p>
        </div>
        <Link href="/verify" className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-muted hover:text-ink">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to certificate verification
        </Link>
      </section>
    );
  }

  const course = getCourseCardById(cert.courseId);
  const headerStore = await headers();
  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host");
  const proto = headerStore.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
  const verifyUrl = host ? `${proto}://${host}/verify/${cert.code}` : `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/verify/${cert.code}`;

  let qrDataUrl: string | null = null;
  try {
    qrDataUrl = await QRCode.toDataURL(verifyUrl, {
      margin: 1,
      width: 280,
      color: { dark: "#0c120e", light: "#f6f1e3" },
    });
  } catch {
    qrDataUrl = null;
  }

  const details = [
    { icon: User, label: "Awarded to", value: cert.studentName },
    { icon: BookOpen, label: "Course completed", value: cert.courseTitle },
    { icon: GraduationCap, label: "Instructor", value: cert.instructorName },
    { icon: CalendarDays, label: "Date issued", value: formatDate(cert.issuedAt) },
  ];

  return (
    <section className="relative overflow-hidden bg-bg py-8 sm:py-12">
      <div
        className="pointer-events-none absolute -top-32 left-1/3 h-96 w-96 rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, #b6ff3b 0%, transparent 70%)" }}
      />
      <div className="container-x relative max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/verify" className="inline-flex items-center gap-1.5 text-xs font-bold text-muted transition-colors hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> Verify another certificate
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/20 px-3 py-1.5 text-[11px] font-extrabold text-[#5f8a00]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#5f8a00] opacity-50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#5f8a00]" />
            </span>
            Verified against live records
          </span>
        </div>

        <div className="mt-5 text-center">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-brand text-[#0c120e] shadow-[0_10px_30px_-8px_rgba(182,255,59,0.7)]">
            <BadgeCheck className="h-8 w-8" />
          </span>
          <h1 className="mt-3 font-display text-3xl leading-[0.95] font-bold tracking-tight text-balance sm:text-4xl">
            This certificate is authentic.
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Smart Vision Learning confirms that{" "}
            <span className="font-bold text-ink">{cert.studentName}</span> successfully completed{" "}
            <span className="font-bold text-ink">{cert.courseTitle}</span>.
          </p>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          {/* Certificate */}
          <div className="relative overflow-hidden rounded-[1.75rem] border-[6px] border-[#0c120e] bg-[#f6f1e3] p-6 text-[#0c120e] shadow-[0_30px_80px_-35px_rgba(12,18,14,0.55)] sm:p-9">
            <div className="pointer-events-none absolute inset-3 rounded-[1.1rem] border border-[#0c120e]/15" />
            <div className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full border-[28px] border-[#0c120e]/5" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-brand/20 blur-2xl" />

            <div className="relative flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-[#0c120e] font-display text-xs font-extrabold text-brand">
                  sv
                </span>
                <span className="font-display text-sm leading-none font-bold sm:text-base">
                  smart vision
                  <span className="mt-0.5 block text-[8px] font-extrabold tracking-[0.24em] text-[#0c120e]/50 uppercase">
                    learning
                  </span>
                </span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#0c120e] px-2.5 py-1 text-[9px] font-extrabold tracking-[0.12em] text-brand uppercase sm:text-[10px]">
                <ShieldCheck className="h-3 w-3" /> Verified certificate
              </span>
            </div>

            <div className="relative mt-8 text-center">
              <p className="text-[10px] font-extrabold tracking-[0.3em] text-[#0c120e]/50 uppercase">
                Certificate of Completion
              </p>
              <p className="mt-5 text-xs font-semibold text-[#0c120e]/60">This certifies that</p>
              <p className="mt-1.5 font-display text-3xl leading-[0.95] font-bold tracking-tight text-balance sm:text-5xl">
                {cert.studentName}
              </p>
              <div className="mx-auto mt-4 h-0.5 w-20 rounded-full bg-brand" />
              <p className="mt-4 text-xs font-semibold text-[#0c120e]/60">has successfully completed</p>
              <p className="mx-auto mt-1.5 max-w-xl font-display text-xl leading-[1.05] font-bold text-balance sm:text-2xl">
                {cert.courseTitle}
              </p>
            </div>

            <div className="relative mt-8 flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="font-display text-lg italic">{cert.instructorName}</p>
                <div className="mt-1 h-px w-32 bg-[#0c120e]/25" />
                <p className="mt-1 text-[9px] font-extrabold tracking-[0.14em] text-[#0c120e]/50 uppercase">
                  Instructor
                </p>
              </div>

              {qrDataUrl ? (
                <div className="flex flex-col items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qrDataUrl}
                    alt={`QR code to verify certificate ${cert.code}`}
                    className="h-20 w-20 rounded-lg border border-[#0c120e]/10 bg-[#f6f1e3] p-0.5"
                  />
                  <p className="mt-1 text-[8px] font-extrabold tracking-[0.12em] text-[#0c120e]/45 uppercase">
                    Scan to verify
                  </p>
                </div>
              ) : (
                <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-[#0c120e]/25 text-[#0c120e]/40">
                  <QrCode className="h-7 w-7" />
                </span>
              )}

              <div className="text-left sm:text-right">
                <p className="text-[10px] font-extrabold tracking-[0.14em] text-[#0c120e]/45 uppercase">Issued</p>
                <p className="font-display text-sm font-bold">{formatDate(cert.issuedAt)}</p>
                <p className="mt-1.5 font-mono text-[11px] font-bold tracking-wide">{cert.code}</p>
              </div>
            </div>
          </div>

          {/* Details sidebar */}
          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-[1.75rem] border border-line bg-card p-5 sm:p-6">
              <p className="flex items-center gap-2 text-[11px] font-extrabold tracking-[0.16em] text-muted uppercase">
                <BadgeCheck className="h-3.5 w-3.5 text-brand" /> Verification details
              </p>
              <dl className="mt-4 space-y-4">
                {details.map((d) => {
                  const Icon = d.icon;
                  return (
                    <div key={d.label} className="flex gap-3">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-surface text-muted">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <dt className="text-[10px] font-extrabold tracking-wide text-muted uppercase">{d.label}</dt>
                        <dd className="mt-0.5 text-sm leading-snug font-bold text-ink">{d.value}</dd>
                      </div>
                    </div>
                  );
                })}
                <div className="flex gap-3 border-t border-line pt-4">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand/20 text-[#5f8a00]">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-[10px] font-extrabold tracking-wide text-muted uppercase">Status</dt>
                    <dd className="mt-0.5 text-sm font-bold text-[#5f8a00]">Valid &amp; verified</dd>
                  </div>
                </div>
              </dl>

              <div className="mt-5 space-y-2.5">
                <a
                  href={`/api/certificates/${encodeURIComponent(cert.code)}/pdf`}
                  className="btn btn-primary btn-lg w-full"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Download className="h-4 w-4" /> Download PDF
                </a>
                {course && (
                  <Link href={`/courses/${course.slug}`} className="btn btn-outline w-full">
                    View course <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
              <p className="mt-3 text-center text-[11px] leading-relaxed font-medium text-muted">
                Certificate code <span className="font-mono font-bold text-ink">{cert.code}</span>
              </p>
            </div>

            <div className="rounded-[1.75rem] border border-line bg-card p-5">
              <p className="text-[11px] font-extrabold tracking-[0.16em] text-muted uppercase">Check another</p>
              <div className="mt-3">
                <VerifyForm compact />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
