"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BadgeCheck,
  Check,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface QuizData {
  id: string;
  title: string;
  passScore: number;
  questions: { id: string; question: string; options: string[] }[];
}

export interface QuizResult {
  attemptId: string;
  score: number;
  passed: boolean;
  passScore: number;
  correctCount: number;
  totalQuestions: number;
  correctIndexes: number[];
  yourAnswers: number[];
  explanations: string[];
  certificate: { id: string; code: string } | null;
  certificateEarned: boolean;
}

export function QuizPlayer({
  quiz,
  alreadyPassed,
  onClose,
  onResult,
}: {
  quiz: QuizData;
  alreadyPassed: boolean;
  onClose: () => void;
  onResult: (quizId: string, result: QuizResult) => void;
}) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => quiz.questions.map(() => null));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<QuizResult | null>(null);

  const total = quiz.questions.length;
  const question = quiz.questions[step];
  const answeredCount = answers.filter((a) => a !== null).length;
  const allAnswered = answeredCount === total;

  function choose(optionIndex: number) {
    setAnswers((prev) => prev.map((v, i) => (i === step ? optionIndex : v)));
    setError(null);
  }

  async function submit() {
    if (!allAnswered || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/quizzes/${quiz.id}/attempt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: answers.map((a) => a ?? -1) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Could not submit your quiz. Please try again.");
      setResult(data as QuizResult);
      onResult(quiz.id, data as QuizResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function retry() {
    setResult(null);
    setStep(0);
    setAnswers(quiz.questions.map(() => null));
    setError(null);
  }

  const passed = result?.passed ?? false;

  return (
    <div
      className="fixed inset-0 z-[70] overflow-y-auto bg-[#07100a]/80 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={quiz.title}
    >
      <div className="flex min-h-full items-start justify-center sm:items-center">
        <div className="relative w-full max-w-2xl overflow-hidden rounded-[2rem] border border-line bg-card shadow-[0_40px_120px_-30px_rgba(0,0,0,0.7)]">
          {/* Result view */}
          {result ? (
            <div className="max-h-[88vh] overflow-y-auto">
              <div className="relative overflow-hidden bg-[#0b110d] px-6 pt-8 pb-7 text-center text-white sm:px-10">
                <div
                  className="pointer-events-none absolute -top-20 right-0 h-64 w-64 rounded-full opacity-30 blur-3xl"
                  style={{ background: `radial-gradient(circle, ${passed ? "#b6ff3b" : "#ff8a5b"} 0%, transparent 70%)` }}
                />
                <button
                  type="button"
                  onClick={onClose}
                  className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
                  aria-label="Close quiz"
                >
                  <X className="h-4 w-4" />
                </button>

                <span
                  className={cn(
                    "relative mx-auto flex h-16 w-16 items-center justify-center rounded-full",
                    passed ? "bg-brand text-[#0c120e]" : "bg-coral/20 text-coral"
                  )}
                >
                  {passed ? <Trophy className="h-8 w-8" /> : <RotateCcw className="h-7 w-7" />}
                </span>
                <p className="relative mt-4 text-[10px] font-extrabold tracking-[0.2em] text-white/45 uppercase">
                  {quiz.title}
                </p>
                <h2 className="relative mt-1.5 font-display text-3xl leading-[0.95] font-bold tracking-tight text-balance sm:text-4xl">
                  {passed ? "You passed. Nice work!" : "Almost there — try again."}
                </h2>
                <p className="relative mx-auto mt-2 max-w-md text-sm leading-relaxed text-white/60">
                  {passed
                    ? `You scored ${result.score}% and cleared the ${result.passScore}% pass mark.`
                    : `You scored ${result.score}%. You need ${result.passScore}% to pass — review the explanations below and give it another go.`}
                </p>

                <div className="relative mx-auto mt-5 flex max-w-sm items-stretch divide-x divide-white/10 rounded-2xl border border-white/10 bg-white/[0.04]">
                  <div className="flex-1 px-3 py-3">
                    <p className="font-display text-3xl leading-none font-bold">{result.score}%</p>
                    <p className="mt-1 text-[10px] font-bold tracking-wide text-white/45 uppercase">Your score</p>
                  </div>
                  <div className="flex-1 px-3 py-3">
                    <p className="font-display text-3xl leading-none font-bold">
                      {result.correctCount}/{result.totalQuestions}
                    </p>
                    <p className="mt-1 text-[10px] font-bold tracking-wide text-white/45 uppercase">Correct</p>
                  </div>
                  <div className="flex-1 px-3 py-3">
                    <p className="font-display text-3xl leading-none font-bold">{result.passScore}%</p>
                    <p className="mt-1 text-[10px] font-bold tracking-wide text-white/45 uppercase">To pass</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4 p-5 sm:p-7">
                {result.certificateEarned && result.certificate && (
                  <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-grape to-[#4d2fd6] p-4 text-white sm:p-5">
                    <div className="flex items-start gap-3.5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-white">
                        <Award className="h-5 w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="inline-flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.16em] text-white/70 uppercase">
                          <Sparkles className="h-3 w-3" /> Certificate unlocked
                        </p>
                        <p className="mt-1 font-display text-xl leading-tight font-bold">
                          You&apos;ve earned your certificate!
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-white/70">
                          Code <span className="font-mono font-bold text-white">{result.certificate.code}</span> — view,
                          download, and share it with employers.
                        </p>
                        <Link
                          href={`/verify/${result.certificate.code}`}
                          className="btn btn-primary btn-sm mt-3"
                        >
                          View certificate <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                )}

                {result.certificate && !result.certificateEarned && (
                  <Link
                    href={`/verify/${result.certificate.code}`}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-line bg-surface px-4 py-3 text-xs font-bold transition-colors hover:border-ink/25"
                  >
                    <span className="inline-flex items-center gap-2">
                      <BadgeCheck className="h-4 w-4 text-[#5f8a00]" /> Your certificate is ready
                    </span>
                    <span className="inline-flex items-center gap-1 text-muted">
                      View <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                )}

                <div className="flex flex-wrap gap-2.5">
                  {!passed && (
                    <button type="button" onClick={retry} className="btn btn-primary flex-1">
                      <RotateCcw className="h-4 w-4" /> Try again
                    </button>
                  )}
                  {passed && result.certificate && (
                    <Link href={`/verify/${result.certificate.code}`} className="btn btn-primary flex-1">
                      <Award className="h-4 w-4" /> View certificate
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    className={cn("btn", passed && result.certificate ? "btn-outline" : "btn-dark", "flex-1")}
                  >
                    Back to course
                  </button>
                </div>

                <div className="border-t border-line pt-5">
                  <p className="text-[11px] font-extrabold tracking-[0.14em] text-muted uppercase">Review your answers</p>
                  <div className="mt-3 space-y-3">
                    {quiz.questions.map((q, i) => {
                      const correctIndex = result.correctIndexes[i];
                      const yourIndex = result.yourAnswers[i];
                      const isCorrect = yourIndex === correctIndex;
                      return (
                        <div
                          key={q.id}
                          className={cn(
                            "rounded-2xl border p-4",
                            isCorrect ? "border-brand/40 bg-brand/8" : "border-coral/30 bg-coral/8"
                          )}
                        >
                          <div className="flex items-start gap-2.5">
                            <span
                              className={cn(
                                "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                                isCorrect ? "bg-brand text-[#0c120e]" : "bg-coral text-white"
                              )}
                            >
                              {isCorrect ? (
                                <Check className="h-3 w-3 stroke-[3]" />
                              ) : (
                                <X className="h-3 w-3 stroke-[3]" />
                              )}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm leading-snug font-bold">
                                {i + 1}. {q.question}
                              </p>
                              <p className={cn("mt-2 text-xs font-semibold", isCorrect ? "text-[#5f8a00]" : "text-coral")}>
                                Your answer:{" "}
                                <span className="font-bold">
                                  {yourIndex >= 0 && q.options[yourIndex] ? q.options[yourIndex] : "Not answered"}
                                </span>
                              </p>
                              {!isCorrect && (
                                <p className="mt-1 text-xs font-semibold text-[#5f8a00]">
                                  Correct answer: <span className="font-bold">{q.options[correctIndex]}</span>
                                </p>
                              )}
                              {result.explanations[i] && (
                                <p className="mt-2 rounded-xl bg-card/70 px-3 py-2 text-xs leading-relaxed text-muted">
                                  {result.explanations[i]}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Question view */
            <>
              <div className="border-b border-line px-5 pt-5 pb-4 sm:px-7 sm:pt-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-extrabold tracking-[0.16em] text-muted uppercase">
                      Quiz · Pass mark {quiz.passScore}%
                    </p>
                    <h2 className="mt-1 font-display text-2xl leading-[1.02] font-bold tracking-tight text-balance sm:text-3xl">
                      {quiz.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-muted transition-colors hover:bg-paper2 hover:text-ink"
                    aria-label="Close quiz"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-paper2">
                    <div
                      className="h-full rounded-full bg-brand transition-[width] duration-300"
                      style={{ width: `${((step + 1) / total) * 100}%` }}
                    />
                  </div>
                  <span className="shrink-0 text-[11px] font-extrabold text-muted">
                    {step + 1} / {total}
                  </span>
                </div>
              </div>

              <div className="px-5 py-6 sm:px-7 sm:py-7">
                <div className="flex items-center gap-2">
                  {alreadyPassed && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-brand/20 px-2.5 py-1 text-[10px] font-extrabold text-[#5f8a00]">
                      <CheckCircle2 className="h-3 w-3" /> Already passed — retaking for practice
                    </span>
                  )}
                </div>
                <h3 className="mt-2 font-display text-xl leading-[1.1] font-bold text-balance sm:text-2xl">
                  {question.question}
                </h3>

                <div className="mt-5 space-y-2.5">
                  {question.options.map((option, idx) => {
                    const selected = answers[step] === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => choose(idx)}
                        aria-pressed={selected}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left text-sm font-semibold transition-all sm:p-4",
                          selected
                            ? "border-ink bg-surface shadow-[0_0_0_1px_var(--ink)]"
                            : "border-line hover:border-ink/25 hover:bg-surface/60"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold transition-colors",
                            selected ? "bg-brand text-[#0c120e]" : "bg-surface text-muted"
                          )}
                        >
                          {selected ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : String.fromCharCode(65 + idx)}
                        </span>
                        <span className="min-w-0 flex-1 leading-snug">{option}</span>
                      </button>
                    );
                  })}
                </div>

                {error && (
                  <p role="alert" className="mt-4 rounded-xl border border-coral/30 bg-coral/10 px-3.5 py-2.5 text-sm font-semibold text-coral">
                    {error}
                  </p>
                )}

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-5">
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.max(0, s - 1))}
                    disabled={step === 0 || submitting}
                    className="btn btn-outline"
                  >
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                  {step < total - 1 ? (
                    <button
                      type="button"
                      onClick={() => setStep((s) => Math.min(total - 1, s + 1))}
                      disabled={answers[step] === null}
                      className="btn btn-dark"
                    >
                      Next <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button type="button" onClick={submit} disabled={!allAnswered || submitting} className="btn btn-primary">
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" /> Grading…
                        </>
                      ) : (
                        <>
                          Submit quiz <CheckCircle2 className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  )}
                </div>
                <p className="mt-3 text-center text-[11px] font-medium text-muted">
                  {allAnswered
                    ? "All questions answered. You can change any answer before submitting."
                    : `${answeredCount} of ${total} questions answered — answer every question to submit.`}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
