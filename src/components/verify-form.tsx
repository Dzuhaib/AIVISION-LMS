"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Search } from "lucide-react";

export function VerifyForm({
  initialCode = "",
  compact = false,
  autoFocus = false,
}: {
  initialCode?: string;
  compact?: boolean;
  autoFocus?: boolean;
}) {
  const router = useRouter();
  const [code, setCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const clean = code.trim().replace(/^\/+/, "");
    if (!clean || loading) return;
    setLoading(true);
    router.push(`/verify/${encodeURIComponent(clean.toUpperCase())}`);
  }

  return (
    <form onSubmit={onSubmit} className="w-full">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Enter certificate code (e.g. SV-7K2M9Q)"
            aria-label="Certificate code"
            autoFocus={autoFocus}
            spellCheck={false}
            autoCapitalize="characters"
            className={compact ? "input h-11 pl-11 text-sm font-bold tracking-wider uppercase" : "input h-14 pl-11 text-base font-bold tracking-wider uppercase"}
          />
        </div>
        <button type="submit" disabled={!code.trim() || loading} className="btn btn-primary btn-lg shrink-0">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          Verify <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
