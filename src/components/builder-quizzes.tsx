"use client";

import { ArrowDown, ArrowUp, Check, ListChecks, Plus, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { makeKey } from "@/components/builder-types";
import type { LocalQuestion, LocalQuiz } from "@/components/builder-types";

function IconBtn({
  label,
  onClick,
  disabled,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-card text-muted transition-colors hover:border-ink/30 hover:text-ink disabled:pointer-events-none disabled:opacity-35",
        danger && "hover:border-coral/40 hover:bg-coral/5 hover:text-coral"
      )}
    >
      {children}
    </button>
  );
}

export function BuilderQuizzes({
  quizzes,
  setQuizzes,
}: {
  quizzes: LocalQuiz[];
  setQuizzes: React.Dispatch<React.SetStateAction<LocalQuiz[]>>;
}) {
  function addQuiz() {
    if (quizzes.length >= 10) return;
    setQuizzes((prev) => [
      ...prev,
      {
        key: makeKey("quiz"),
        id: null,
        title: prev.length === 0 ? "Final Quiz" : `Quiz ${prev.length + 1}`,
        passScore: 70,
        questions: [],
      },
    ]);
  }

  function patchQuiz(key: string, patch: Partial<LocalQuiz>) {
    setQuizzes((prev) => prev.map((q) => (q.key === key ? { ...q, ...patch } : q)));
  }

  function removeQuiz(key: string) {
    if (!window.confirm("Remove this quiz and all of its questions? This is permanent once you save.")) return;
    setQuizzes((prev) => prev.filter((q) => q.key !== key));
  }

  function moveQuiz(index: number, dir: -1 | 1) {
    setQuizzes((prev) => {
      const target = index + dir;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function addQuestion(quizKey: string) {
    setQuizzes((prev) =>
      prev.map((q) =>
        q.key !== quizKey
          ? q
          : {
              ...q,
              questions: [
                ...q.questions,
                {
                  key: makeKey("qq"),
                  id: null,
                  question: "",
                  options: ["", "", "", ""],
                  correctIndex: 0,
                  explanation: "",
                },
              ],
            }
      )
    );
  }

  function patchQuestion(quizKey: string, questionKey: string, patch: Partial<LocalQuestion>) {
    setQuizzes((prev) =>
      prev.map((q) =>
        q.key !== quizKey
          ? q
          : { ...q, questions: q.questions.map((qq) => (qq.key === questionKey ? { ...qq, ...patch } : qq)) }
      )
    );
  }

  function removeQuestion(quizKey: string, questionKey: string) {
    setQuizzes((prev) =>
      prev.map((q) =>
        q.key !== quizKey ? q : { ...q, questions: q.questions.filter((qq) => qq.key !== questionKey) }
      )
    );
  }

  function patchOption(quizKey: string, questionKey: string, optionIndex: number, value: string) {
    setQuizzes((prev) =>
      prev.map((q) =>
        q.key !== quizKey
          ? q
          : {
              ...q,
              questions: q.questions.map((qq) =>
                qq.key !== questionKey
                  ? qq
                  : { ...qq, options: qq.options.map((o, i) => (i === optionIndex ? value : o)) }
              ),
            }
      )
    );
  }

  function addOption(quizKey: string, questionKey: string) {
    setQuizzes((prev) =>
      prev.map((q) =>
        q.key !== quizKey
          ? q
          : {
              ...q,
              questions: q.questions.map((qq) =>
                qq.key !== questionKey || qq.options.length >= 6 ? qq : { ...qq, options: [...qq.options, ""] }
              ),
            }
      )
    );
  }

  function removeOption(quizKey: string, questionKey: string, optionIndex: number) {
    setQuizzes((prev) =>
      prev.map((q) =>
        q.key !== quizKey
          ? q
          : {
              ...q,
              questions: q.questions.map((qq) => {
                if (qq.key !== questionKey || qq.options.length <= 2) return qq;
                const nextOptions = qq.options.filter((_, i) => i !== optionIndex);
                let nextCorrect = qq.correctIndex;
                if (optionIndex < qq.correctIndex) nextCorrect -= 1;
                else if (optionIndex === qq.correctIndex) nextCorrect = 0;
                nextCorrect = Math.max(0, Math.min(nextCorrect, nextOptions.length - 1));
                return { ...qq, options: nextOptions, correctIndex: nextCorrect };
              }),
            }
      )
    );
  }

  const totalQuestions = quizzes.reduce((n, q) => n + q.questions.length, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Quizzes</p>
          <h2 className="mt-1.5 font-display text-3xl leading-none font-bold">Check understanding</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            Quizzes unlock certificates when passed alongside completing all lessons. Add at least one question to each
            quiz, or remove the quiz before submitting.
          </p>
        </div>
        <button
          type="button"
          onClick={addQuiz}
          disabled={quizzes.length >= 10}
          className="btn btn-primary btn-sm shrink-0"
        >
          <Plus className="h-3.5 w-3.5" /> Add quiz
        </button>
      </div>

      {quizzes.length === 0 ? (
        <div className="card flex flex-col items-center px-6 py-12 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface text-muted">
            <ListChecks className="h-6 w-6" />
          </span>
          <h3 className="mt-4 font-display text-2xl leading-none font-bold">No quizzes yet</h3>
          <p className="mt-2 max-w-sm text-xs leading-relaxed text-muted">
            Quizzes are optional, but they make courses feel complete and power the certificate requirement.
          </p>
          <button type="button" onClick={addQuiz} className="btn btn-primary btn-sm mt-4">
            <Plus className="h-3.5 w-3.5" /> Create a quiz
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {quizzes.map((quiz, qi) => (
            <div key={quiz.key} className="card p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-ink text-brand">
                  <ListChecks className="h-4.5 w-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor={`quiz-title-${quiz.key}`}
                    className="mb-1 block text-[10px] font-extrabold tracking-wide text-muted uppercase"
                  >
                    Quiz {qi + 1} title
                  </label>
                  <input
                    id={`quiz-title-${quiz.key}`}
                    value={quiz.title}
                    onChange={(e) => patchQuiz(quiz.key, { title: e.target.value })}
                    maxLength={160}
                    placeholder="Final Quiz"
                    className="input h-10 font-extrabold"
                  />
                </div>
                <div className="flex items-end gap-2">
                  <div>
                    <label
                      htmlFor={`quiz-pass-${quiz.key}`}
                      className="mb-1 block text-[10px] font-extrabold tracking-wide text-muted uppercase"
                    >
                      Pass %
                    </label>
                    <input
                      id={`quiz-pass-${quiz.key}`}
                      type="number"
                      min={0}
                      max={100}
                      step={1}
                      value={quiz.passScore}
                      onChange={(e) => {
                        const n = Number(e.target.value);
                        patchQuiz(quiz.key, {
                          passScore: Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : 0,
                        });
                      }}
                      className="input h-10 w-20 text-center font-extrabold"
                    />
                  </div>
                  <IconBtn label="Move quiz up" onClick={() => moveQuiz(qi, -1)} disabled={qi === 0}>
                    <ArrowUp className="h-3.5 w-3.5" />
                  </IconBtn>
                  <IconBtn
                    label="Move quiz down"
                    onClick={() => moveQuiz(qi, 1)}
                    disabled={qi === quizzes.length - 1}
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </IconBtn>
                  <IconBtn label="Remove quiz" onClick={() => removeQuiz(quiz.key)} danger>
                    <Trash2 className="h-3.5 w-3.5" />
                  </IconBtn>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {quiz.questions.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-line px-4 py-6 text-center">
                    <p className="text-xs font-bold text-muted">This quiz has no questions yet.</p>
                    <p className="mt-1 text-[11px] text-muted/80">
                      Add at least one question, or remove the quiz before submitting.
                    </p>
                  </div>
                ) : (
                  quiz.questions.map((item, qqi) => (
                    <div key={item.key} className="rounded-2xl border border-line bg-surface/50 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[10px] font-extrabold tracking-wide text-muted uppercase">
                          Question {qqi + 1}
                        </p>
                        <IconBtn label="Remove question" onClick={() => removeQuestion(quiz.key, item.key)} danger>
                          <Trash2 className="h-3.5 w-3.5" />
                        </IconBtn>
                      </div>
                      <textarea
                        value={item.question}
                        onChange={(e) => patchQuestion(quiz.key, item.key, { question: e.target.value })}
                        rows={2}
                        maxLength={600}
                        placeholder="What do you want to ask?"
                        className="input mt-2 resize-y font-semibold"
                        aria-label={`Question ${qqi + 1} text`}
                      />

                      <div className="mt-3 space-y-1.5">
                        {item.options.map((option, oi) => {
                          const isCorrect = item.correctIndex === oi;
                          const letter = String.fromCharCode(65 + oi);
                          return (
                            <div key={oi} className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => patchQuestion(quiz.key, item.key, { correctIndex: oi })}
                                aria-label={`Mark option ${oi + 1} as correct`}
                                aria-pressed={isCorrect}
                                title="Mark as the correct answer"
                                className={cn(
                                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[10px] font-extrabold transition-colors",
                                  isCorrect
                                    ? "border-[#5f8a00] bg-brand text-[#0c120e]"
                                    : "border-line bg-card text-muted hover:border-ink/30 hover:text-ink"
                                )}
                              >
                                {isCorrect ? <Check className="h-3.5 w-3.5" /> : letter}
                              </button>
                              <input
                                value={option}
                                onChange={(e) => patchOption(quiz.key, item.key, oi, e.target.value)}
                                maxLength={300}
                                placeholder={`Option ${letter}`}
                                className={cn("input h-10 flex-1", isCorrect && "border-[#5f8a00]/50 bg-brand/5")}
                                aria-label={`Option ${letter}`}
                              />
                              <IconBtn
                                label="Remove option"
                                onClick={() => removeOption(quiz.key, item.key, oi)}
                                disabled={item.options.length <= 2}
                                danger
                              >
                                <X className="h-3.5 w-3.5" />
                              </IconBtn>
                            </div>
                          );
                        })}
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[10px] leading-relaxed font-medium text-muted">
                          Tap the letter circle to mark the correct answer.
                        </p>
                        <button
                          type="button"
                          onClick={() => addOption(quiz.key, item.key)}
                          disabled={item.options.length >= 6}
                          className="text-[10px] font-extrabold text-ink underline decoration-brand decoration-2 underline-offset-2 disabled:opacity-40"
                        >
                          + Add option
                        </button>
                      </div>

                      <div className="mt-3">
                        <label
                          htmlFor={`qq-expl-${item.key}`}
                          className="mb-1 block text-[10px] font-extrabold tracking-wide text-muted uppercase"
                        >
                          Explanation <span className="font-semibold normal-case">(shown after answering)</span>
                        </label>
                        <textarea
                          id={`qq-expl-${item.key}`}
                          value={item.explanation}
                          onChange={(e) => patchQuestion(quiz.key, item.key, { explanation: e.target.value })}
                          rows={2}
                          maxLength={800}
                          placeholder="Why is this the correct answer?"
                          className="input resize-y"
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>

              <button
                type="button"
                onClick={() => addQuestion(quiz.key)}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-line py-2.5 text-xs font-extrabold text-muted transition-colors hover:border-ink/30 hover:bg-surface hover:text-ink"
              >
                <Plus className="h-3.5 w-3.5" /> Add question
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-semibold text-muted">
        <span>
          {quizzes.length} quiz{quizzes.length === 1 ? "" : "zes"}
        </span>
        <span>
          {totalQuestions} question{totalQuestions === 1 ? "" : "s"}
        </span>
        <span>Max 10 quizzes · up to 6 options per question</span>
      </div>
    </div>
  );
}
