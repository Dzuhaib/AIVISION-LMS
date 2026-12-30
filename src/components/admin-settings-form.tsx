"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Loader2, Percent } from "lucide-react";
import { formatPKR } from "@/lib/constants";

const EXAMPLE_PRICE = 5000;

export function AdminSettingsForm({ initialCommission }: { initialCommission: number }) {
  const router = useRouter();
  const [raw, setRaw] = useState(String(initialCommission));
  const [savedValue, setSavedValue] = useState(initialCommission);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const parsed = Number(raw);
  const valid =
    raw.trim() !== "" && Number.isFinite(parsed) && Number.isInteger(parsed) && parsed >= 0 && parsed <= 50;
  const commission = valid ? parsed : savedValue;
  const instructorShare = 100 - commission;
  const platformFee = Math.round((EXAMPLE_PRICE * commission) / 100);
  const instructorEarns = EXAMPLE_PRICE - platformFee;
  const changed = valid && commission !== savedValue;

  function update(next: string) {
    setRaw(next);
    setError("");
    setNotice("");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) {
      setError("Commission must be a whole number between 0 and 50.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commissionPercent: parsed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Couldn't save settings.");
      const nextValue = Number(data.commissionPercent ?? parsed);
      setSavedValue(nextValue);
      setRaw(String(nextValue));
      setNotice(`Saved. New paid enrollments will use a ${nextValue}% platform commission.`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="card overflow-hidden">
      <div className="flex items-start justify-between gap-3 border-b border-line p-5 sm:p-6">
        <div>
          <p className="eyebrow">Revenue share</p>
          <h2 className="mt-1.5 font-display text-2xl leading-none font-bold">Platform commission</h2>
          <p className="mt-1.5 text-[11px] font-medium text-muted">
            The percentage Smart Vision keeps from each paid course sale. Instructors keep the rest.
          </p>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand/20 text-[#5f8a00]">
          <Percent className="h-4.5 w-4.5" />
        </span>
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        <div>
          <label htmlFor="commission" className="text-[11px] font-extrabold text-ink">
            Commission percentage
          </label>
          <div className="mt-2 flex items-center gap-3">
            <div className="relative w-32">
              <input
                id="commission"
                type="number"
                inputMode="numeric"
                min={0}
                max={50}
                step={1}
                value={raw}
                onChange={(e) => update(e.target.value)}
                className="input w-full pr-8 text-[15px] font-bold"
              />
              <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-[12px] font-extrabold text-muted">
                %
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={50}
              step={1}
              value={commission}
              onChange={(e) => update(e.target.value)}
              aria-label="Commission percentage slider"
              className="h-1.5 flex-1 cursor-pointer accent-[#0b110d]"
            />
          </div>
          <div className="mt-1.5 flex justify-between text-[9px] font-bold text-muted">
            <span>0% — instructor keeps everything</span>
            <span>50% max</span>
          </div>
          {!valid && (
            <p className="mt-2 text-[11px] font-semibold text-coral">
              Enter a whole number from 0 to 50.
            </p>
          )}
        </div>

        {/* Split preview */}
        <div className="overflow-hidden rounded-2xl border border-line">
          <div className="flex h-3 w-full">
            <div className="bg-brand" style={{ width: `${instructorShare}%` }} />
            <div className="bg-ink" style={{ width: `${commission}%` }} />
          </div>
          <div className="grid gap-3 bg-surface/50 p-4 sm:grid-cols-2">
            <div>
              <p className="text-[9px] font-extrabold tracking-wide text-muted uppercase">Instructor keeps</p>
              <p className="mt-1 font-display text-3xl leading-none font-bold text-[#5f8a00]">{instructorShare}%</p>
            </div>
            <div className="sm:text-right">
              <p className="text-[9px] font-extrabold tracking-wide text-muted uppercase">Platform fee</p>
              <p className="mt-1 font-display text-3xl leading-none font-bold">{commission}%</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-surface/60 p-4">
          <p className="text-[10px] font-extrabold tracking-wide text-muted uppercase">
            Example · {formatPKR(EXAMPLE_PRICE)} course
          </p>
          <dl className="mt-3 space-y-2 text-[11px]">
            <div className="flex items-center justify-between gap-3">
              <dt className="font-semibold text-muted">Student pays</dt>
              <dd className="font-extrabold">{formatPKR(EXAMPLE_PRICE)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="font-semibold text-muted">Platform fee ({commission}%)</dt>
              <dd className="font-extrabold">{formatPKR(platformFee)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-line pt-2">
              <dt className="font-extrabold">Instructor earns ({instructorShare}%)</dt>
              <dd className="font-display text-lg leading-none font-bold text-[#5f8a00]">
                {formatPKR(instructorEarns)}
              </dd>
            </div>
          </dl>
        </div>

        {notice && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-brand/40 bg-brand/10 px-4 py-3 text-[12px] font-semibold text-ink">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5f8a00]" />
            <p>{notice}</p>
          </div>
        )}
        {error && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-coral/40 bg-coral/10 px-4 py-3 text-[12px] font-semibold text-coral">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[10px] leading-relaxed font-medium text-muted">
            Applies to new paid enrollments. Existing orders keep the rate they were purchased at.
          </p>
          <button type="submit" disabled={saving || !changed} className="btn btn-dark btn-sm disabled:opacity-50">
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {saving ? "Saving..." : changed ? "Save changes" : "Saved"}
          </button>
        </div>
      </div>
    </form>
  );
}
