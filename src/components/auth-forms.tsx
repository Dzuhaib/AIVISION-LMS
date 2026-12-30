"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

function AuthShell({
  children,
  eyebrow,
}: {
  children: React.ReactNode;
  eyebrow: string;
}) {
  return (
    <section className="relative overflow-hidden bg-bg py-8 sm:py-12 lg:py-16">
      <div className="container-x">
        <div className="grid overflow-hidden rounded-[2rem] border border-line bg-card shadow-[0_30px_80px_-40px_rgba(12,18,14,0.35)] lg:grid-cols-[1.02fr_1fr]">
          <div className="relative hidden overflow-hidden bg-[#0b110d] p-10 text-white lg:flex lg:flex-col lg:justify-between">
            <div
              className="pointer-events-none absolute -top-28 -right-24 h-80 w-80 rounded-full opacity-30 blur-3xl"
              style={{ background: "radial-gradient(circle, #b6ff3b 0%, transparent 70%)" }}
            />
            <div
              className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full opacity-25 blur-3xl"
              style={{ background: "radial-gradient(circle, #7c5cff 0%, transparent 70%)" }}
            />
            <Link href="/" className="relative flex items-center gap-2.5" aria-label="Smart Vision Learning home">
              <span className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-brand font-display text-sm font-extrabold text-[#0c120e]">
                sv
              </span>
              <span className="font-display text-lg leading-none font-bold tracking-tight">
                smart vision
                <span className="mt-1 block text-[9px] font-extrabold tracking-[0.26em] text-white/45 uppercase">
                  learning
                </span>
              </span>
            </Link>

            <div className="relative py-10">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-[10px] font-extrabold tracking-[0.16em] text-brand uppercase">
                <Sparkles className="h-3 w-3" /> {eyebrow}
              </p>
              <h2 className="mt-5 font-display text-[2.7rem] leading-[0.92] font-bold tracking-tight text-balance xl:text-5xl">
                Skills that <span className="text-brand">pay.</span>
                <br />
                Built for here.
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">
                Practical courses from verified Pakistani creators. Learn on your phone, earn certificates, and build a
                career Smart Vision can vouch for.
              </p>

              <ul className="mt-7 space-y-3 text-sm font-semibold text-white/80">
                {[
                  "Verified instructors & real KYC",
                  "Career-first curriculum designed for Pakistan",
                  "Certificates with QR verification",
                  "Learn on any device — even slow connections",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand">
                      <BadgeCheck className="h-3.5 w-3.5" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative flex items-center gap-5 border-t border-white/10 pt-6 text-xs font-semibold text-white/55">
              <div>
                <p className="font-display text-2xl font-bold text-white">38k+</p>
                <p>Active learners</p>
              </div>
              <div className="h-9 w-px bg-white/10" />
              <div>
                <p className="font-display text-2xl font-bold text-white">4.8/5</p>
                <p className="flex items-center gap-1">
                  Average rating <Star className="h-3 w-3 fill-amber text-amber" />
                </p>
              </div>
              <div className="h-9 w-px bg-white/10" />
              <div>
                <p className="font-display text-2xl font-bold text-white">120+</p>
                <p>Career paths mapped</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">{children}</div>
        </div>
      </div>
    </section>
  );
}

function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={htmlFor} className="text-xs font-extrabold tracking-wide text-ink uppercase">
          {label}
        </label>
        {hint}
      </div>
      {children}
    </div>
  );
}

const DEMO_ACCOUNTS = [
  {
    role: "Student",
    name: "Ayesha Khan",
    email: "student@smartvision.ai",
    icon: GraduationCap,
    tone: "bg-sky/10 text-sky",
  },
  {
    role: "Instructor",
    name: "Bilal Ahmed",
    email: "instructor@smartvision.ai",
    icon: BookOpen,
    tone: "bg-brand/20 text-[#5f8a00]",
  },
  {
    role: "Admin",
    name: "Sana Malik",
    email: "admin@smartvision.ai",
    icon: ShieldCheck,
    tone: "bg-grape/10 text-grape",
  },
];

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<string | null>(null);

  async function login(emailValue: string, passwordValue: string) {
    setError(null);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: emailValue, password: passwordValue, next }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error ?? "Could not log you in. Please try again.");
    router.replace(data.redirect ?? "/dashboard");
    router.refresh();
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading || demoLoading) return;
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  async function onDemo(demoEmail: string) {
    if (loading || demoLoading) return;
    setDemoLoading(demoEmail);
    setError(null);
    setEmail(demoEmail);
    setPassword("demo1234");
    try {
      await login(demoEmail, "demo1234");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setDemoLoading(null);
    }
  }

  const busy = loading || Boolean(demoLoading);

  return (
    <AuthShell eyebrow="Welcome back">
      <div>
        <h1 className="font-display text-3xl leading-[0.98] font-bold tracking-tight text-balance sm:text-4xl">
          Log back in. <span className="text-muted">Keep going.</span>
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-muted">
          New to Smart Vision?{" "}
          <Link
            href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"}
            className="font-bold text-ink underline decoration-brand decoration-2 underline-offset-4"
          >
            Create an account
          </Link>
        </p>
      </div>

      <form onSubmit={onSubmit} className="mt-7 space-y-4" noValidate>
        <Field label="Email address" htmlFor="login-email">
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input"
            disabled={busy}
          />
        </Field>

        <Field label="Password" htmlFor="login-password">
          <div className="relative">
            <input
              id="login-password"
              type={show ? "text" : "password"}
              required
              autoComplete="current-password"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input pr-11"
              disabled={busy}
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="absolute top-1/2 right-3 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-ink"
              aria-label={show ? "Hide password" : "Show password"}
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </Field>

        {error && (
          <p role="alert" className="rounded-xl border border-coral/30 bg-coral/10 px-3.5 py-2.5 text-sm font-semibold text-coral">
            {error}
          </p>
        )}

        <button type="submit" disabled={busy} className="btn btn-primary btn-lg w-full">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Logging in…
            </>
          ) : (
            <>
              Log in <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-8">
        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-line" />
          <span className="text-[10px] font-extrabold tracking-[0.16em] text-muted uppercase">One-tap demo sign in</span>
          <span className="h-px flex-1 bg-line" />
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {DEMO_ACCOUNTS.map((acc) => {
            const Icon = acc.icon;
            const isBusy = demoLoading === acc.email;
            return (
              <button
                key={acc.email}
                type="button"
                disabled={busy}
                onClick={() => onDemo(acc.email)}
                className={cn(
                  "group flex items-center gap-2.5 rounded-2xl border border-line bg-surface p-3 text-left transition-all hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-md disabled:pointer-events-none disabled:opacity-60 sm:flex-col sm:items-start"
                )}
              >
                <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", acc.tone)}>
                  {isBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Icon className="h-4.5 w-4.5" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-extrabold text-ink">{acc.role}</span>
                  <span className="mt-0.5 block truncate text-[11px] font-semibold text-muted">{acc.name}</span>
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-muted">
          <Users className="h-3.5 w-3.5" /> Demo password for all accounts: <code className="rounded bg-surface px-1.5 py-0.5 font-bold text-ink">demo1234</code>
        </p>
      </div>
    </AuthShell>
  );
}

export function RegisterForm({ next, initialRole = "student" }: { next?: string; initialRole?: "student" | "instructor" }) {
  const router = useRouter();
  const [role, setRole] = useState<"student" | "instructor">(initialRole);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Could not create your account. Please try again.");
      const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : null;
      const destination = role === "instructor" ? "/instructor/onboarding" : (safeNext ?? data.redirect ?? "/dashboard");
      router.replace(destination);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  const loginHref = next ? `/login?next=${encodeURIComponent(next)}` : "/login";

  return (
    <AuthShell eyebrow="Join the movement">
      <div>
        <h1 className="font-display text-3xl leading-[0.98] font-bold tracking-tight text-balance sm:text-4xl">
          Start learning. <span className="text-muted">Or start teaching.</span>
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-muted">
          Already have an account?{" "}
          <Link href={loginHref} className="font-bold text-ink underline decoration-brand decoration-2 underline-offset-4">
            Log in
          </Link>
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2 rounded-2xl border border-line bg-surface p-1.5">
        <button
          type="button"
          onClick={() => setRole("student")}
          className={cn(
            "flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-extrabold transition-all",
            role === "student" ? "bg-ink text-bg shadow-sm" : "text-muted hover:text-ink"
          )}
          aria-pressed={role === "student"}
        >
          <GraduationCap className="h-4 w-4" /> I want to learn
        </button>
        <button
          type="button"
          onClick={() => setRole("instructor")}
          className={cn(
            "flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-extrabold transition-all",
            role === "instructor" ? "bg-ink text-bg shadow-sm" : "text-muted hover:text-ink"
          )}
          aria-pressed={role === "instructor"}
        >
          <BookOpen className="h-4 w-4" /> I want to teach
        </button>
      </div>

      {role === "instructor" && (
        <p className="mt-3 flex items-start gap-2 rounded-xl border border-grape/25 bg-grape/8 px-3.5 py-2.5 text-xs leading-relaxed font-semibold text-grape">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
          After signup you&apos;ll complete quick KYC verification. Once approved, you can publish courses and earn.
        </p>
      )}

      <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
        <Field label="Full name" htmlFor="register-name">
          <input
            id="register-name"
            type="text"
            required
            autoComplete="name"
            placeholder={role === "instructor" ? "e.g. Bilal Ahmed" : "e.g. Ayesha Khan"}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input"
            disabled={loading}
          />
        </Field>

        <Field label="Email address" htmlFor="register-email">
          <input
            id="register-email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input"
            disabled={loading}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" htmlFor="register-password">
            <div className="relative">
              <input
                id="register-password"
                type={show ? "text" : "password"}
                required
                autoComplete="new-password"
                placeholder="Min. 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input pr-10"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute top-1/2 right-2.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-ink"
                aria-label={show ? "Hide password" : "Show password"}
              >
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </Field>
          <Field label="Confirm password" htmlFor="register-confirm">
            <input
              id="register-confirm"
              type={show ? "text" : "password"}
              required
              autoComplete="new-password"
              placeholder="Repeat password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="input"
              disabled={loading}
            />
          </Field>
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-coral/30 bg-coral/10 px-3.5 py-2.5 text-sm font-semibold text-coral">
            {error}
          </p>
        )}

        <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Creating your account…
            </>
          ) : role === "instructor" ? (
            <>
              Start teaching <ArrowRight className="h-4 w-4" />
            </>
          ) : (
            <>
              Start learning <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
        <p className="text-center text-[11px] leading-relaxed font-medium text-muted">
          By continuing you agree to Smart Vision&apos;s terms and fair-use policy. We never sell your data.
        </p>
      </form>
    </AuthShell>
  );
}
