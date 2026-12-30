"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  MessageCircle,
  Search,
  Send,
} from "lucide-react";
import type { Answer, QAQuestion } from "@/lib/types";
import { cn } from "@/lib/utils";
import { timeAgo } from "@/lib/constants";
import { Avatar } from "@/components/avatar";

export interface InstructorQuestion extends QAQuestion {
  courseTitle: string;
  courseSlug: string;
}

type FilterKey = "all" | "unanswered" | "answered";

const ROLE_LABEL: Record<string, string> = {
  instructor: "Instructor",
  admin: "Admin",
  student: "Student",
};

function AnswerItem({ answer }: { answer: Answer }) {
  return (
    <div className="flex items-start gap-2.5">
      <Avatar name={answer.userName ?? "Learner"} color={answer.userAvatarColor} size="xs" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-extrabold">{answer.userName ?? "Learner"}</span>
          <span
            className={cn(
              "rounded-full px-1.5 py-0.5 text-[9px] font-extrabold tracking-wide uppercase",
              answer.userRole === "instructor"
                ? "bg-brand/20 text-[#5f8a00]"
                : answer.userRole === "admin"
                  ? "bg-grape/15 text-grape"
                  : "bg-surface text-muted"
            )}
          >
            {ROLE_LABEL[answer.userRole ?? "student"] ?? "Student"}
          </span>
          <span className="text-[10px] font-medium text-muted">{timeAgo(answer.createdAt)}</span>
        </div>
        <p className="mt-1 text-xs leading-relaxed whitespace-pre-line text-ink/85">{answer.content}</p>
      </div>
    </div>
  );
}

function QuestionCard({
  question,
  onAnswer,
}: {
  question: InstructorQuestion;
  onAnswer: (questionId: string, answer: Answer) => void;
}) {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justAnswered, setJustAnswered] = useState(false);

  const answered = question.answers.length > 0;

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (loading) return;
    const cleaned = content.trim();
    if (cleaned.length < 2) {
      setError("Write an answer first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/questions/${question.id}/answers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: cleaned }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Could not post your answer. Please try again.");
      onAnswer(question.id, data.answer as Answer);
      setContent("");
      setOpen(false);
      setJustAnswered(true);
      setTimeout(() => setJustAnswered(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <article className="card p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <Avatar name={question.userName ?? "Learner"} color={question.userAvatarColor} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-xs font-extrabold">{question.userName ?? "Learner"}</span>
            <span className="text-[10px] font-medium text-muted">{timeAgo(question.createdAt)}</span>
            <span className="max-w-full truncate rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold text-muted">
              {question.courseTitle}
            </span>
            {question.lectureTitle && (
              <span className="max-w-full truncate text-[10px] font-semibold text-muted">
                · Lesson: {question.lectureTitle}
              </span>
            )}
          </div>
          <p className="mt-2 text-sm leading-relaxed font-semibold whitespace-pre-line text-ink/90">
            {question.content}
          </p>
        </div>
        <span
          className={cn(
            "hidden shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold sm:inline-flex",
            answered ? "bg-brand/20 text-[#5f8a00]" : "bg-coral/15 text-coral"
          )}
        >
          {answered ? (
            <>
              <CheckCircle2 className="h-3 w-3" /> Answered
            </>
          ) : (
            "Needs reply"
          )}
        </span>
      </div>

      {answered && (
        <div className="mt-4 space-y-3.5 border-l-2 border-brand/50 pl-3.5 sm:ml-12 sm:pl-4">
          {question.answers.map((answer) => (
            <AnswerItem key={answer.id} answer={answer} />
          ))}
          {justAnswered && (
            <p className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#5f8a00]">
              <CheckCircle2 className="h-3 w-3" /> Your answer was posted
            </p>
          )}
        </div>
      )}

      <div className="mt-4 border-t border-line pt-3.5 sm:ml-12">
        {!open ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setOpen(true);
                setError(null);
              }}
              className={cn("btn btn-sm", answered ? "btn-outline" : "btn-primary")}
            >
              <MessageCircle className="h-3.5 w-3.5" />
              {answered ? "Add another answer" : "Answer question"}
            </button>
            {justAnswered && !answered && (
              <span className="text-[10px] font-bold text-[#5f8a00]">Answer posted</span>
            )}
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <label htmlFor={`answer-${question.id}`} className="mb-1.5 block text-[11px] font-extrabold tracking-wide text-ink uppercase">
              Your answer
            </label>
            <textarea
              id={`answer-${question.id}`}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  void submit();
                }
              }}
              rows={3}
              maxLength={2000}
              placeholder="Write a helpful, clear answer…"
              className="input resize-y"
              autoFocus
              disabled={loading}
            />
            <div className="mt-1 flex items-center justify-between gap-2">
              <span className="text-[10px] font-medium text-muted">
                {content.length}/2000 · the student gets notified
              </span>
              <span className="hidden text-[10px] font-medium text-muted sm:inline">Ctrl/⌘ + Enter to post</span>
            </div>
            {error && (
              <p role="alert" className="mt-2 rounded-xl border border-coral/30 bg-coral/10 px-3 py-2 text-[11px] font-semibold text-coral">
                {error}
              </p>
            )}
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <button type="submit" disabled={loading || content.trim().length < 2} className="btn btn-primary btn-sm">
                {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                {loading ? "Posting…" : "Post answer"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setError(null);
                }}
                disabled={loading}
                className="btn btn-ghost btn-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </article>
  );
}

export function InstructorQuestions({ initialItems }: { initialItems: InstructorQuestion[] }) {
  const [items, setItems] = useState<InstructorQuestion[]>(initialItems);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const answered = items.filter((q) => q.answers.length > 0).length;
    return { all: items.length, answered, unanswered: items.length - answered };
  }, [items]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((q) => {
      if (filter === "answered" && q.answers.length === 0) return false;
      if (filter === "unanswered" && q.answers.length > 0) return false;
      if (!needle) return true;
      const haystack = [q.content, q.userName ?? "", q.courseTitle, q.lectureTitle ?? "", ...q.answers.map((a) => a.content)]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [items, filter, query]);

  function handleAnswer(questionId: string, answer: Answer) {
    setItems((prev) =>
      prev.map((q) => (q.id === questionId ? { ...q, answers: [...q.answers, answer] } : q))
    );
  }

  const filters: { key: FilterKey; label: string; count: number }[] = [
    { key: "all", label: "All questions", count: counts.all },
    { key: "unanswered", label: "Needs reply", count: counts.unanswered },
    { key: "answered", label: "Answered", count: counts.answered },
  ];

  if (items.length === 0) {
    return (
      <div className="card flex flex-col items-center px-6 py-14 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface text-muted">
          <MessageCircle className="h-6 w-6" />
        </span>
        <h2 className="mt-4 font-display text-2xl leading-none font-bold">No questions yet</h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
          When students ask something in your courses, it will show up here. Answering quickly builds trust and boosts
          completion.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {filters.map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                aria-pressed={active}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-extrabold transition-colors",
                  active ? "border-ink bg-ink text-white" : "border-line bg-card text-ink hover:border-ink/30"
                )}
              >
                {f.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-extrabold",
                    active ? "bg-white/15 text-brand" : "bg-surface text-muted"
                  )}
                >
                  {f.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions, students, courses…"
            className="input h-10 pl-9"
            aria-label="Search questions"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card flex flex-col items-center px-6 py-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-surface text-muted">
            <Search className="h-5 w-5" />
          </span>
          <h3 className="mt-3 font-display text-xl leading-none font-bold">No questions match</h3>
          <p className="mt-2 max-w-xs text-xs leading-relaxed text-muted">
            Try a different filter, or clear your search to see all student questions.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter("all");
              setQuery("");
            }}
            className="btn btn-outline btn-sm mt-4"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((q) => (
            <QuestionCard key={q.id} question={q} onAnswer={handleAnswer} />
          ))}
        </div>
      )}
    </div>
  );
}
