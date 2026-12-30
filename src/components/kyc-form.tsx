"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface KycInitial {
  headline: string;
  expertise: string;
  bio: string;
  cnicUrl: string;
  degreeUrl: string;
  portfolioUrl: string;
}

function isImageUrl(url: string) {
  return url.startsWith("data:image/") || /\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(url);
}

function isPdfUrl(url: string) {
  return url.startsWith("data:application/pdf") || /\.pdf(\?|$)/i.test(url);
}

function readFileAsDataUrl(file: File): Promise<string> {
  if (file.size > 2.5 * 1024 * 1024) {
    return Promise.reject(new Error(`${file.name} is larger than 2.5 MB. Please upload a smaller file.`));
  }
  const allowed = ["image/png", "image/jpeg", "image/webp", "image/gif", "application/pdf"];
  if (file.type && !allowed.includes(file.type)) {
    return Promise.reject(new Error("Please upload a PNG, JPG, WebP, GIF, or PDF file."));
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Could not read that file. Please try another."));
    reader.readAsDataURL(file);
  });
}

function DocumentPreview({ url, label }: { url: string; label: string }) {
  if (!url) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface/60 px-4 py-6 text-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-card text-muted">
          <Upload className="h-4.5 w-4.5" />
        </span>
        <p className="mt-2 text-xs font-bold text-muted">{label}</p>
        <p className="mt-0.5 text-[10px] font-medium text-muted/70">PNG, JPG, or PDF · up to 2.5 MB</p>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-brand/35 bg-brand/8 p-3">
      {isImageUrl(url) ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={label} className="h-16 w-20 shrink-0 rounded-xl border border-line object-cover" />
      ) : (
        <span className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl border border-line bg-card text-ink">
          <FileText className="h-6 w-6" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-xs font-extrabold">{label}</p>
        <p className="mt-0.5 text-[11px] font-semibold text-[#5f8a00]">
          {isPdfUrl(url) ? "PDF document attached" : "Image attached"}
        </p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-block text-[11px] font-bold text-ink underline decoration-brand decoration-2 underline-offset-2"
        >
          Preview document
        </a>
      </div>
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-[#0c120e]">
        <CheckCircle2 className="h-3.5 w-3.5" />
      </span>
    </div>
  );
}

export function KycForm({
  status,
  rejectionReason,
  initial,
}: {
  status: "not_started" | "pending" | "rejected";
  rejectionReason?: string | null;
  initial: KycInitial;
}) {
  const router = useRouter();
  const [headline, setHeadline] = useState(initial.headline);
  const [expertise, setExpertise] = useState(initial.expertise);
  const [bio, setBio] = useState(initial.bio);
  const [portfolioUrl, setPortfolioUrl] = useState(initial.portfolioUrl);
  const [cnicUrl, setCnicUrl] = useState(initial.cnicUrl);
  const [degreeUrl, setDegreeUrl] = useState(initial.degreeUrl);
  const [fileError, setFileError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [reading, setReading] = useState<"cnic" | "degree" | null>(null);

  async function handleFile(kind: "cnic" | "degree", file: File | undefined) {
    if (!file) return;
    setFileError(null);
    setError(null);
    setReading(kind);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      if (kind === "cnic") setCnicUrl(dataUrl);
      else setDegreeUrl(dataUrl);
    } catch (err) {
      setFileError(err instanceof Error ? err.message : "Could not read that file.");
    } finally {
      setReading(null);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setSuccess(null);
    setFileError(null);

    if (headline.trim().length < 3) return setError("Add a short professional headline (at least 3 characters).");
    if (expertise.trim().length < 2) return setError("Add your areas of expertise.");
    if (bio.trim().length < 20) return setError("Tell students about yourself — at least 20 characters.");
    if (!cnicUrl) return setError("Upload your CNIC / ID document to verify your identity.");

    setLoading(true);
    try {
      const res = await fetch("/api/instructor/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          headline: headline.trim(),
          expertise: expertise.trim(),
          bio: bio.trim(),
          cnicUrl,
          degreeUrl: degreeUrl || null,
          portfolioUrl: portfolioUrl.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Could not submit your KYC application. Please try again.");
      setSuccess("Application submitted! Our team will review your documents and notify you.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card p-5 sm:p-7" noValidate>
      {status === "pending" && (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber/35 bg-amber/12 px-4 py-3.5 text-[#6b5200]">
          <Clock className="mt-0.5 h-4 w-4 shrink-0" />
          <p className="text-xs leading-relaxed font-semibold">
            Your KYC is currently under review. You can keep improving your details below and resubmit, but you
            can&apos;t submit courses for approval until you&apos;re verified.
          </p>
        </div>
      )}

      {status === "rejected" && (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-coral/30 bg-coral/10 px-4 py-3.5 text-coral">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="text-xs leading-relaxed font-semibold">
            <p className="font-extrabold">Your previous application needs changes.</p>
            <p className="mt-0.5">{rejectionReason || "Please review your details and documents, then resubmit."}</p>
          </div>
        </div>
      )}

      {success && (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-brand/40 bg-brand/12 px-4 py-3.5 text-[#4f7400]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <p className="text-xs leading-relaxed font-bold">{success}</p>
        </div>
      )}

      <p className="eyebrow">Instructor profile</p>
      <h2 className="mt-1.5 font-display text-2xl leading-none font-bold">Tell students who you are</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        This appears on your courses and public instructor profile. Keep it clear, specific, and human.
      </p>

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="kyc-headline" className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase">
            Professional headline
          </label>
          <input
            id="kyc-headline"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            maxLength={120}
            placeholder="e.g. Senior Frontend Engineer & React Instructor"
            className="input"
            disabled={loading}
          />
        </div>

        <div>
          <label htmlFor="kyc-expertise" className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase">
            Areas of expertise
          </label>
          <input
            id="kyc-expertise"
            value={expertise}
            onChange={(e) => setExpertise(e.target.value)}
            maxLength={160}
            placeholder="e.g. React, Node.js, UI engineering, freelance consulting"
            className="input"
            disabled={loading}
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="kyc-bio" className="text-xs font-extrabold tracking-wide text-ink uppercase">
              Short bio
            </label>
            <span className={cn("text-[10px] font-bold", bio.trim().length < 20 ? "text-muted" : "text-[#5f8a00]")}>
              {bio.trim().length}/1500 {bio.trim().length < 20 ? "· min 20" : "· looks good"}
            </span>
          </div>
          <textarea
            id="kyc-bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={5}
            maxLength={1500}
            placeholder="Share your experience, what you've built, and how you'll help students get results…"
            className="input resize-y"
            disabled={loading}
          />
        </div>

        <div>
          <label htmlFor="kyc-portfolio" className="mb-1.5 block text-xs font-extrabold tracking-wide text-ink uppercase">
            Portfolio or LinkedIn <span className="font-semibold text-muted normal-case">(optional)</span>
          </label>
          <input
            id="kyc-portfolio"
            value={portfolioUrl}
            onChange={(e) => setPortfolioUrl(e.target.value)}
            maxLength={500}
            placeholder="https://linkedin.com/in/your-name"
            className="input"
            disabled={loading}
          />
        </div>
      </div>

      <div className="mt-7 border-t border-line pt-6">
        <p className="eyebrow">Identity verification</p>
        <h3 className="mt-1.5 font-display text-2xl leading-none font-bold">Upload your documents</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Used only to verify your identity and enable payouts. Make sure your CNIC / ID is clear and readable.
        </p>

        {fileError && (
          <p role="alert" className="mt-3 rounded-xl border border-coral/30 bg-coral/10 px-3.5 py-2.5 text-xs font-semibold text-coral">
            {fileError}
          </p>
        )}

        <div className="mt-5 grid gap-4">
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <label htmlFor="cnic-file" className="text-xs font-extrabold tracking-wide text-ink uppercase">
                CNIC / ID document <span className="text-coral">*</span>
              </label>
              <label
                htmlFor="cnic-file"
                className={cn(
                  "btn btn-outline btn-sm cursor-pointer",
                  (loading || reading === "cnic") && "pointer-events-none opacity-60"
                )}
              >
                {reading === "cnic" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                {cnicUrl ? "Replace" : "Upload"}
              </label>
              <input
                id="cnic-file"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
                className="sr-only"
                onChange={(e) => {
                  void handleFile("cnic", e.target.files?.[0]);
                  e.currentTarget.value = "";
                }}
                disabled={loading || reading !== null}
              />
            </div>
            <DocumentPreview url={cnicUrl} label="CNIC / ID document" />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold tracking-wide text-ink uppercase">
                Degree / certification <span className="font-semibold text-muted normal-case">(optional)</span>
              </span>
              <div className="flex items-center gap-1.5">
                {degreeUrl && (
                  <button
                    type="button"
                    onClick={() => setDegreeUrl("")}
                    className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-extrabold text-coral transition-colors hover:bg-coral/10"
                    disabled={loading}
                  >
                    <X className="h-3 w-3" /> Remove
                  </button>
                )}
                <label
                  htmlFor="degree-file"
                  className={cn(
                    "btn btn-outline btn-sm cursor-pointer",
                    (loading || reading === "degree") && "pointer-events-none opacity-60"
                  )}
                >
                  {reading === "degree" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                  {degreeUrl ? "Replace" : "Upload"}
                </label>
                <input
                  id="degree-file"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
                  className="sr-only"
                  onChange={(e) => {
                    void handleFile("degree", e.target.files?.[0]);
                    e.currentTarget.value = "";
                  }}
                  disabled={loading || reading !== null}
                />
              </div>
            </div>
            <DocumentPreview url={degreeUrl} label="Degree or certification" />
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-surface px-3.5 py-3 text-[11px] leading-relaxed font-medium text-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
          Your documents are used only for verification. In this demo, uploads are stored locally and never sent to a
          third party.
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-coral/30 bg-coral/10 px-3.5 py-2.5 text-sm font-semibold text-coral">
          {error}
        </p>
      )}

      <button type="submit" disabled={loading || reading !== null} className="btn btn-primary btn-lg mt-5 w-full">
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Submitting for review…
          </>
        ) : status === "not_started" ? (
          <>
            <ShieldCheck className="h-4 w-4" /> Submit for verification
          </>
        ) : (
          <>
            <ShieldCheck className="h-4 w-4" /> Update &amp; resubmit
          </>
        )}
      </button>
      <p className="mt-3 text-center text-[11px] font-medium text-muted">
        Most applications are reviewed quickly. You&apos;ll get a notification as soon as there&apos;s an update.
      </p>
    </form>
  );
}
