import Link from "next/link";
import { Compass, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <span className="chip chip-brand mb-5 text-xs uppercase">404 · Lost in the syllabus</span>
      <h1 className="font-display text-5xl font-bold tracking-tight sm:text-7xl">This page skipped class.</h1>
      <p className="mt-4 max-w-md text-muted">
        The page you&apos;re looking for doesn&apos;t exist or may have been moved. Let&apos;s get you back to
        learning.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">
          <Home className="h-4 w-4" /> Back home
        </Link>
        <Link href="/courses" className="btn btn-outline">
          <Compass className="h-4 w-4" /> Explore courses
        </Link>
      </div>
    </div>
  );
}
