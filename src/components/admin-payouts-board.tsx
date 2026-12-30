"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  RefreshCw,
  Search,
  Wallet,
  X,
} from "lucide-react";
import type { Payout } from "@/lib/types";
import { formatDate, formatPKR, timeAgo } from "@/lib/constants";
import { cn } from "@/lib/utils";

type Filter = "open" | "paid" | "rejected" | "all";
type Action = "processing" | "paid" | "reject";

const STATUS_META: Record<string, { label: string; className: string; tone: string }> = {
  pending: { label: "Pending", className: "bg-amber/25 text-[#8a6a00]", tone: "bg-amber/25 text-[#8a6a00]" },
  processing: { label: "Processing", className: "bg-sky/15 text-sky", tone: "bg-sky/15 text-sky" },
  paid: { label: "Paid", className: "bg-brand/20 text-[#5f8a00]", tone: "bg-brand/20 text-[#5f8a00]" },
  rejected: { label: "Rejected", className: "bg-coral/15 text-coral", tone: "bg-coral/15 text-coral" },
};

function StatusIcon({ status, className }: { status: string; className?: string }) {
  if (status === "paid") return <CheckCircle2 className={className} />;
  if (status === "rejected") return <AlertTriangle className={className} />;
  if (status === "processing") return <RefreshCw className={className} />;
  return <Clock className={className} />;
}

export function AdminPayoutsBoard({ initialPayouts }: { initialPayouts: Payout[] }) {
  const [payouts, setPayouts] = useState(initialPayouts);
  const [filter, setFilter] = useState<Filter>("open");
  const [query, setQuery] = useState("");
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [rejectNote, setRejectNote] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const counts = useMemo(
    () => ({
      open: payouts.filter((p) => p.status === "pending" || p.status === "processing").length,
      paid: payouts.filter((p) => p.status === "paid").length,
      rejected: payouts.filter((p) => p.status === "rejected").length,
      all: payouts.length,
    }),
    [payouts]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return payouts.filter((p) => {
      if (filter === "open" && p.status !== "pending" && p.status !== "processing") return false;
      if (filter === "paid" && p.status !== "paid") return false;
      if (filter === "rejected" && p.status !== "rejected") return false;
      if (!q) return true;
      return (
        (p.instructorName ?? "").toLowerCase().includes(q) ||
        (p.instructorEmail ?? "").toLowerCase().includes(q) ||
        p.method.toLowerCase().includes(q) ||
        p.accountDetails.toLowerCase().includes(q)
      );
    });
  }, [payouts, filter, query]);

  async function act(payout: Payout, action: Action, note?: string) {
    setBusy(payout.id);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/admin/payouts/${payout.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, note }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Couldn't update this payout.");

      const nextStatus: Payout["status"] = action === "reject" ? "rejected" : action;
      const trimmed = (note ?? "").trim();
      setPayouts((prev) =>
        prev.map((p) =>
          p.id === payout.id
            ? {
                ...p,
                status: nextStatus,
                processedAt: action === "processing" ? p.processedAt : new Date().toISOString(),
                note: trimmed || p.note || null,
              }
            : p
        )
      );
      if (action === "reject") {
        setRejecting(null);
        setRejectNote("");
      }
      const who = payout.instructorName ?? "The instructor";
      const messages: Record<Action, string> = {
        processing: `${formatPKR(payout.amount)} to ${who} is now being processed.`,
        paid: `${formatPKR(payout.amount)} to ${who} was marked as paid.`,
        reject: `${formatPKR(payout.amount)} request from ${who} was rejected and they were notified.`,
      };
      setNotice(messages[action]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't update this payout.");
    } finally {
      setBusy(null);
    }
  }

  function handlePaid(payout: Payout) {
    const who = payout.instructorName ?? "this instructor";
    if (
      window.confirm(
        `Mark ${formatPKR(payout.amount)} to ${who} via ${payout.method} as paid? Make sure the transfer has been sent — this notifies the instructor.`
      )
    ) {
      act(payout, "paid");
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "open", label: "Open" },
              { key: "paid", label: "Paid" },
              { key: "rejected", label: "Rejected" },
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

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search instructor, method, account..."
            aria-label="Search payouts"
            className="input w-full pl-9 text-[12px]"
          />
        </div>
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
            <Wallet className="h-6 w-6" />
          </span>
          <h3 className="mt-4 font-display text-2xl leading-none font-bold">
            {query.trim() ? "No payouts match your search" : filter === "open" ? "No open payouts" : "Nothing here yet"}
          </h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
            {query.trim()
              ? "Try a different instructor name, payment method, or account detail."
              : filter === "open"
                ? "Every payout request has been processed. New requests from instructors will show up here."
                : "Payout requests matching this filter will appear here."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((payout) => {
            const meta = STATUS_META[payout.status] ?? STATUS_META.pending;
            const isBusy = busy === payout.id;
            const isRejecting = rejecting === payout.id;
            const canProcess = payout.status === "pending" || payout.status === "processing";
            return (
              <article key={payout.id} className="card overflow-hidden">
                <div className="p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl", meta.tone)}>
                        <StatusIcon
                          status={payout.status}
                          className={cn("h-5 w-5", payout.status === "processing" && "animate-spin")}
                        />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-display text-2xl leading-none font-bold">{formatPKR(payout.amount)}</p>
                          <span className={cn("rounded-full px-2.5 py-1 text-[9px] font-extrabold tracking-wide uppercase", meta.className)}>
                            {meta.label}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[12px] font-extrabold">{payout.instructorName ?? "Instructor"}</p>
                        {payout.instructorEmail && (
                          <p className="truncate text-[10px] font-semibold text-muted">{payout.instructorEmail}</p>
                        )}
                        <p className="mt-1 text-[10px] font-semibold text-muted">
                          Requested {timeAgo(payout.requestedAt)} · {formatDate(payout.requestedAt)}
                          {payout.processedAt ? ` · Processed ${formatDate(payout.processedAt)}` : ""}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-[10px] font-extrabold whitespace-nowrap text-ink/80">
                      {payout.method}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl bg-surface/70 px-3.5 py-3">
                      <p className="text-[9px] font-extrabold tracking-wide text-muted uppercase">Payout account</p>
                      <p className="mt-1 text-[11px] leading-relaxed font-semibold break-words whitespace-pre-wrap text-ink/85">
                        {payout.accountDetails}
                      </p>
                    </div>
                    <div
                      className={cn(
                        "rounded-2xl border px-3.5 py-3",
                        payout.status === "rejected"
                          ? "border-coral/30 bg-coral/10"
                          : "border-line bg-surface/40"
                      )}
                    >
                      <p
                        className={cn(
                          "text-[9px] font-extrabold tracking-wide uppercase",
                          payout.status === "rejected" ? "text-coral" : "text-muted"
                        )}
                      >
                        {payout.status === "rejected" ? "Rejection note" : "Admin note"}
                      </p>
                      <p
                        className={cn(
                          "mt-1 text-[11px] leading-relaxed font-semibold break-words",
                          payout.status === "rejected" ? "text-coral" : "text-ink/75"
                        )}
                      >
                        {payout.note || "No note added."}
                      </p>
                    </div>
                  </div>

                  {canProcess && (
                    <div className="mt-3.5 flex flex-wrap items-center gap-2">
                      {payout.status === "pending" && (
                        <button
                          type="button"
                          onClick={() => act(payout, "processing")}
                          disabled={busy !== null}
                          className="btn btn-outline btn-sm disabled:opacity-60"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Start processing
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handlePaid(payout)}
                        disabled={busy !== null}
                        className="btn btn-primary btn-sm disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {isBusy && !isRejecting ? "Working..." : "Mark as paid"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRejecting(isRejecting ? null : payout.id);
                          setRejectNote("");
                          setError("");
                        }}
                        disabled={busy !== null}
                        className="btn btn-ghost btn-sm text-coral disabled:opacity-60"
                      >
                        <X className="h-3.5 w-3.5" /> Reject
                      </button>
                      {isBusy && <Loader2 className="h-4 w-4 animate-spin text-muted" />}
                    </div>
                  )}
                </div>

                {isRejecting && (
                  <div className="border-t border-coral/20 bg-coral/5 p-5">
                    <label htmlFor={`payout-note-${payout.id}`} className="text-[11px] font-extrabold text-ink">
                      Reason for rejecting <span className="font-semibold text-muted">(shown to the instructor)</span>
                    </label>
                    <textarea
                      id={`payout-note-${payout.id}`}
                      value={rejectNote}
                      onChange={(e) => setRejectNote(e.target.value)}
                      maxLength={400}
                      rows={3}
                      placeholder="e.g. Account title doesn't match the CNIC on file. Please update your payout details and request again."
                      className="input mt-2 min-h-20 w-full"
                    />
                    <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setRejecting(null);
                          setRejectNote("");
                        }}
                        disabled={isBusy}
                        className="btn btn-ghost btn-sm"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => act(payout, "reject", rejectNote)}
                        disabled={isBusy || rejectNote.trim().length < 3}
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
