import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="Smart Vision Learning home">
      <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-[12px] bg-ink text-brand transition-transform group-hover:-rotate-3">
        <svg viewBox="0 0 36 36" className="h-9 w-9" fill="none" aria-hidden="true">
          <path d="M6 18c3.2-5.4 7.2-8 12-8s8.8 2.6 12 8c-3.2 5.4-7.2 8-12 8s-8.8-2.6-12-8Z" fill="currentColor" opacity=".16" />
          <path d="M6 18c3.2-5.4 7.2-8 12-8s8.8 2.6 12 8c-3.2 5.4-7.2 8-12 8s-8.8-2.6-12-8Z" stroke="currentColor" strokeWidth="2" />
          <circle cx="18" cy="18" r="3.6" fill="currentColor" />
          <path d="m16.6 16.2 3.2 1.8-3.2 1.8v-3.6Z" fill="#0c120e" />
        </svg>
      </span>
      {!compact && (
        <span className="font-display text-[17px] leading-none font-bold tracking-tight">
          smart vision
          <span className="mt-1 block text-[9px] font-extrabold tracking-[0.26em] text-muted uppercase">learning</span>
        </span>
      )}
    </Link>
  );
}
