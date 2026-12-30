import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="mt-20 border-t bg-paper2/60 pb-24 md:pb-10">
      <div className="container-page pt-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-muted">
              The learning marketplace for the Smart Vision AI ecosystem. Skill up for the career you were matched
              with — taught by verified instructors, built for how you actually learn.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border bg-card px-3 py-2 text-xs font-bold">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              Every certificate is QR-verified
            </div>
          </div>

          <div>
            <p className="mb-4 text-xs font-extrabold tracking-[0.16em] text-muted uppercase">Learn</p>
            <ul className="space-y-3 text-sm font-semibold">
              <li>
                <Link href="/courses" className="text-ink2 transition-colors hover:text-ink">
                  Explore courses
                </Link>
              </li>
              <li>
                <Link href="/reels" className="flex items-center gap-1 text-ink2 transition-colors hover:text-ink">
                  Course reels <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </li>
              <li>
                <Link href="/#career-paths" className="text-ink2 transition-colors hover:text-ink">
                  Career paths
                </Link>
              </li>
              <li>
                <Link href="/verify" className="text-ink2 transition-colors hover:text-ink">
                  Verify a certificate
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="mb-4 text-xs font-extrabold tracking-[0.16em] text-muted uppercase">Teach</p>
            <ul className="space-y-3 text-sm font-semibold">
              <li>
                <Link href="/teach" className="text-ink2 transition-colors hover:text-ink">
                  Become an instructor
                </Link>
              </li>
              <li>
                <Link href="/instructor" className="text-ink2 transition-colors hover:text-ink">
                  Instructor studio
                </Link>
              </li>
              <li>
                <Link href="/instructor/onboarding" className="text-ink2 transition-colors hover:text-ink">
                  Verification & KYC
                </Link>
              </li>
              <li>
                <Link href="/instructor/payouts" className="text-ink2 transition-colors hover:text-ink">
                  Earnings & payouts
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="mb-4 text-xs font-extrabold tracking-[0.16em] text-muted uppercase">Smart Vision AI</p>
            <ul className="space-y-3 text-sm font-semibold">
              <li>
                <span className="text-ink2">Career counseling</span>
              </li>
              <li>
                <span className="text-ink2">Risk & Skill Reports</span>
              </li>
              <li>
                <span className="text-ink2">Job-readiness pathways</span>
              </li>
              <li>
                <Link href="/dashboard" className="text-ink2 transition-colors hover:text-ink">
                  Student dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Smart Vision Learning. All rights reserved.</p>
          <p className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
            A product of the Smart Vision AI ecosystem
          </p>
        </div>
      </div>
    </footer>
  );
}
