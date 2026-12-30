"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  ShieldCheck,
  X,
} from "lucide-react";
import type { InstructorProfile } from "@/lib/types";
import { formatDate, timeAgo } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/avatar";

export interface AdminKycItem extends InstructorProfile {
  userName: string;
  userEmail: string;
  userAvatarColor: string;
}

type Filter = "pending" | "rejected" | "verified" | "all";

const STATUS_META: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending review", className: "bg-amber/25 text-[#8a6a00]" },
  verified: { label: "Verified", className: "bg-brand/20 text-[#5f8a00]" },
  rejected: { label: "Rejected", className: "bg-coral/15 text-coral" },
  not_started: { label: "Not started", className: "bg-surface text-muted" },
};

const DOC_LABEL: Record<string, string> = {
  cnic: "CNIC / ID",
  degree: "Degree",
};

function DocTile({ kind, url }: { kind: "cnic" | "degree"; url: string | null }) {
  const label = DOC_LABEL[kind];
  if (!url) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-surface/40 p-3">
        <p className="text-[10px] font-extrabold tracking-wide text-muted uppercase">{label}</p>
        <p className="mt-1 text-[11px] font-semibold text-muted">Not provided</p>
      </div>
    );
  }

  const isImage = url.startsWith("data:image/") || /\.(png|jpe?g|webp|gif)(\?|$)/i.test(url);
  const isData = url.startsWith("data:");
  const ext = url.includes("pdf") ? "pdf" : isImage ? "jpg" : "file";

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface/60">
      {isImage ? (
        isData ? (
          <img src={url} alt={label} className="h-24 w-full object-cover" />
        ) : (
          <a href={url} target="_blank" rel="noopener noreferrer" title={`Open ${label}`}>
            <img src={url} alt={label} className="h-24 w-full object-cover transition hover:opacity-85" />
          </a>
        )
      ) : (
        <div className="flex h-24 flex-col items-center justify-center gap-1.5 text-muted">
          <FileText className="h-7 w-7" />
          <span className="text-[9px] font-extrabold tracking-wide uppercase">{ext.toUpperCase()} document</span>
        </div>
      )}
      <div className="flex items-center justify-between gap-2 border-t border-line px-3 py-2">
        <span className="truncate text-[10px] font-extrabold">{label}</span>
        {isData ? (
          <a href={url} download={`${kind}.${ext}`} className="shrink-0 text-[10px] font-extrabold text-sky hover:underline">
            Download
          </a>
        ) : (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 text-[10px] font-extrabold text-sky hover:underline"
          >
            Open
          </a>
        )}
      </div>
    </div>
  );
}

export function AdminKycQueue({ initialItems }: { initialItems: AdminKycItem[] }) {
  const [items, setItems] = useState(initialItems);
  const [filter, setFilter] = useState<Filter>("pending");
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const counts = useMemo(
    () => ({
      pending: items.filter((i) => i.status === "pending").length,
      rejected: items.filter((i) => i.status === "rejected").length,
      verified: items.filter((i) => i.status === "verified").length,
      all: items.length,
    }),
    [items]
  );

  const visible = useMemo(() => {
    if (filter === "all") return items;
    return items.filter((i) => i.status === filter);
  }, [items, filter]);

  async function act(userId: string, action: "approve" | "reject", note?: string) {
    setBusy(userId);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/admin/kyc/${userId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, reason: note }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Couldn't update this application.");
      const target = items.find((i) => i.userId === userId);
      setItems((prev) =>
        prev.map((it) =>
          it.userId === userId
            ? {
                ...it,
                status: action === "approve" ? "verified" : "rejected",
                rejectionReason: action === "reject" ? (note ?? "").trim() : null,
                verifiedAt: action === "approve" ? new Date().toISOString() : null,
              }
            : it
        )
      );
      setRejecting(null);
      setReason("");
      setNotice(
        action === "approve"
          ? `${target?.userName ?? "Instructor"} is now a Verified Instructor.`
          : `Application rejected. ${target?.userName ?? "The instructor"} has been notified.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't update this application.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "pending", label: "Pending" },
              { key: "rejected", label: "Rejected" },
              { key: "verified", label: "Verified" },
              { key: "all", label: "All" },
            ] as { key: Filter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setFilter(tab.key);
                setError("");
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[11px] font-extrabold transition",
                filter === tab.key
                  ? "border-ink bg-ink text-bg"
                  : "border-line bg-card text-muted hover:border-ink/30 hover:text-ink"
              )}
            >
              {tab.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[9px] leading-none font-extrabold",
                  filter === tab.key ? "bg-bg/20 text-bg" : "bg-surface text-muted"
                )}
              >
                {counts[tab.key]}
              </span>
            </button>
          ))}
        </div>
        <p className="text-[11px] font-semibold text-muted">
          {visible.length} application{visible.length === 1 ? "" : "s"} shown
        </p>
      </div>

      {notice && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-brand/40 bg-brand/10 px-4 py-3 text-[12px] font-semibold text-ink">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5f8a00]" />
          <p className="flex-1">{notice}</p>
          <button type="button" onClick={() => setNotice("")} aria-label="Dismiss" className="text-muted hover:text-ink">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {error && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-coral/40 bg-coral/10 px-4 py-3 text-[12px] font-semibold text-coral">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p className="flex-1">{error}</p>
          <button type="button" onClick={() => setError("")} aria-label="Dismiss" className="hover:opacity-70">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {visible.length === 0 ? (
        <div className="card flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface text-muted">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <h3 className="mt-4 font-display text-2xl leading-none font-bold">
            {filter === "pending" ? "No pending applications" : "Nothing here yet"}
          </h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
            {filter === "pending"
              ? "Every instructor application has been reviewed. New submissions will show up here."
              : "Applications matching this filter will appear here."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((item) => {
            const meta = STATUS_META[item.status] ?? STATUS_META.not_started;
            const isBusy = busy === item.userId;
            const isRejecting = rejecting === item.userId;
            return (
              <article key={item.userId} className="card overflow-hidden">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line p-5">
                  <div className="flex min-w-0 items-start gap-3">
                    <Avatar name={item.userName} color={item.userAvatarColor} size="lg" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-xl leading-none font-bold">{item.userName}</h2>
                        <span className={cn("rounded-full px-2.5 py-1 text-[9px] font-extrabold tracking-wide uppercase", meta.className)}>
                          {meta.label}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] font-semibold text-muted">{item.userEmail}</p>
                      {item.headline && <p className="mt-1.5 text-[12px] font-bold text-ink/85">{item.headline}</p>}
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-semibold text-muted">
                        {item.submittedAt && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" /> Submitted {timeAgo(item.submittedAt)}
                          </span>
                        )}
                        {item.expertise && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> {item.expertise}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  {item.status === "pending" && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => act(item.userId, "approve")}
                        disabled={busy !== null}
                        className="btn btn-primary btn-sm disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {isBusy && !isRejecting ? "Approving..." : "Approve"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRejecting(isRejecting ? null : item.userId);
                          setReason("");
                          setError("");
                        }}
                        disabled={busy !== null}
                        className="btn btn-outline btn-sm border-coral/40 text-coral hover:bg-coral/10 disabled:opacity-60"
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)]">
                  <div className="min-w-0">
                    <p className="eyebrow">Application</p>
                    <p className="mt-2 text-[12px] leading-relaxed text-ink/80">
                      {item.bio || "No bio was provided in this application."}
                    </p>
                    <dl className="mt-4 grid gap-2.5 text-[11px] sm:grid-cols-2">
                      <div className="rounded-2xl bg-surface/60 px-3.5 py-2.5">
                        <dt className="text-[9px] font-extrabold tracking-wide text-muted uppercase">Expertise</dt>
                        <dd className="mt-1 font-bold">{item.expertise || "—"}</dd>
                      </div>
                      <div className="rounded-2xl bg-surface/60 px-3.5 py-2.5">
                        <dt className="text-[9px] font-extrabold tracking-wide text-muted uppercase">Portfolio</dt>
                        <dd className="mt-1 truncate font-bold">
                          {item.portfolioUrl ? (
                            <a
                              href={item.portfolioUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sky hover:underline"
                            >
                              {item.portfolioUrl}
                            </a>
                          ) : (
                            "—"
                          )}
                        </dd>
                      </div>
                    </dl>

                    {item.status === "rejected" && item.rejectionReason && (
                      <div className="mt-4 flex items-start gap-2 rounded-2xl border border-coral/30 bg-coral/10 px-3.5 py-2.5 text-[11px] leading-relaxed font-semibold text-coral">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>
                          <span className="font-extrabold">Rejection reason:</span> {item.rejectionReason}
                        </span>
                      </div>
                    )}
                    {item.status === "verified" && item.verifiedAt && (
                      <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#5f8a00]">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Verified on {formatDate(item.verifiedAt)}
                      </p>
                    )}
                  </div>

                  <div>
                    <p className="eyebrow">Documents</p>
                    <div className="mt-2 grid grid-cols-2 gap-2.5">
                      <DocTile kind="cnic" url={item.cnicUrl} />
                      <DocTile kind="degree" url={item.degreeUrl} />
                    </div>
                  </div>
                </div>

                {isRejecting && (
                  <div className="border-t border-coral/20 bg-coral/5 p-5">
                    <label htmlFor={`reason-${item.userId}`} className="text-[11px] font-extrabold text-ink">
                      Reason for rejection <span className="font-semibold text-muted">(shown to the instructor)</span>
                    </label>
                    <textarea
                      id={`reason-${item.userId}`}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      maxLength={500}
                      rows={3}
                      placeholder="e.g. CNIC image is blurry — please re-upload a clear photo."
                      className="input mt-2 min-h-20 w-full"
                    />
                    <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setRejecting(null);
                          setReason("");
                        }}
                        disabled={isBusy}
                        className="btn btn-ghost btn-sm"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => act(item.userId, "reject", reason)}
                        disabled={isBusy || reason.trim().length < 3}
                        className="btn btn-danger btn-sm disabled:opacity-60"
                      >
                        {isBusy && isRejecting ? "Rejecting..." : "Confirm rejection"}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
