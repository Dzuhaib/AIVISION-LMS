"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Hls from "hls.js";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Download,
  FileText,
  Loader2,
  MessageCircle,
  Play,
  PlayCircle,
  RotateCcw,
  Send,
  Sparkles,
  StickyNote,
  Trash2,
  X,
} from "lucide-react";
import type { LectureResource, Note, QAQuestion } from "@/lib/types";
import { formatClock, formatDuration, getCategory, timeAgo } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Avatar } from "./avatar";
import { ProgressRing } from "./progress-ring";
import { QuizPlayer, type QuizData, type QuizResult } from "./quiz-player";

interface PlayerLecture {
  id: string;
  sectionId: string;
  title: string;
  description: string;
  videoUrl: string;
  durationSeconds: number;
  resources: LectureResource[];
}

interface PlayerSection {
  id: string;
  title: string;
  lectures: PlayerLecture[];
}

interface PlayerCourse {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  whatYouWillLearn: string[];
  instructorName: string;
  instructorVerified: boolean;
}

type Tab = "overview" | "notes" | "qa";

export function CoursePlayer({
  course,
  sections,
  quizzes,
  initialPassedQuizIds,
  initialCertificate,
  initialLectureId,
  initialTab,
  initialProgress,
  initialNotes,
  initialQuestions,
  canAnswer,
  userName,
}: {
  course: PlayerCourse;
  sections: PlayerSection[];
  quizzes: QuizData[];
  initialPassedQuizIds: string[];
  initialCertificate: string | null;
  initialLectureId: string;
  initialTab: Tab;
  initialProgress: { lectureId: string; completed: boolean; positionSeconds: number }[];
  initialNotes: Note[];
  initialQuestions: QAQuestion[];
  canAnswer: boolean;
  userName: string;
}) {
  const flatLectures = sections.flatMap((s) => s.lectures);
  const lectureMap = new Map(flatLectures.map((l) => [l.id, l]));
  const cat = getCategory(course.category);

  const [activeLectureId, setActiveLectureId] = useState(initialLectureId);
  const [tab, setTab] = useState<Tab>(initialTab);
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(initialProgress.map((p) => [p.lectureId, p.completed]))
  );
  const [currentTime, setCurrentTime] = useState(0);
  const [videoLoading, setVideoLoading] = useState(true);
  const [videoError, setVideoError] = useState(false);
  const [videoNonce, setVideoNonce] = useState(0);
  const [completing, setCompleting] = useState(false);

  const [notes, setNotes] = useState<Note[]>(initialNotes);
  const [noteText, setNoteText] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [deletingNoteId, setDeletingNoteId] = useState<string | null>(null);
  const [noteError, setNoteError] = useState<string | null>(null);

  const [questions, setQuestions] = useState<QAQuestion[]>(initialQuestions);
  const [questionText, setQuestionText] = useState("");
  const [asking, setAsking] = useState(false);
  const [questionError, setQuestionError] = useState<string | null>(null);
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({});
  const [answerBusyId, setAnswerBusyId] = useState<string | null>(null);
  const [answerError, setAnswerError] = useState<{ id: string; message: string } | null>(null);

  const [passedQuizIds, setPassedQuizIds] = useState<string[]>(initialPassedQuizIds);
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);
  const [certificate, setCertificate] = useState<string | null>(initialCertificate);
  const [celebrate, setCelebrate] = useState(false);
  const [pendingCelebration, setPendingCelebration] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});

  const videoRef = useRef<HTMLVideoElement>(null);
  const currentTimeRef = useRef(0);
  const lastTickRef = useRef(0);
  const lastSavedRef = useRef(0);
  const autoPlayRef = useRef(false);
  const pendingSeekRef = useRef<{ lectureId: string; seconds: number } | null>(null);
  const completingRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);
  const positionsRef = useRef<Record<string, number>>(
    Object.fromEntries(initialProgress.map((p) => [p.lectureId, p.positionSeconds]))
  );

  const activeLecture = lectureMap.get(activeLectureId) ?? flatLectures[0];
  const activeSection = sections.find((s) => s.lectures.some((l) => l.id === activeLectureId));
  const activeIndex = flatLectures.findIndex((l) => l.id === activeLectureId);
  const nextLecture = activeIndex >= 0 ? flatLectures[activeIndex + 1] : undefined;
  const prevLecture = activeIndex > 0 ? flatLectures[activeIndex - 1] : undefined;
  const completedCount = flatLectures.filter((l) => completedMap[l.id]).length;
  const progressPercent = flatLectures.length ? Math.round((completedCount / flatLectures.length) * 100) : 0;
  const passedCount = quizzes.filter((q) => passedQuizIds.includes(q.id)).length;
  const isCompleted = Boolean(completedMap[activeLecture?.id ?? ""]);
  const activeQuiz = quizzes.find((q) => q.id === activeQuizId) ?? null;

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  function showToast(message: string) {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }

  const updateUrl = useCallback(
    (lectureId: string, nextTab: Tab) => {
      const params = new URLSearchParams();
      params.set("lecture", lectureId);
      if (nextTab !== "overview") params.set("tab", nextTab);
      window.history.replaceState(null, "", `/learn/${course.slug}?${params.toString()}`);
    },
    [course.slug]
  );

  function selectTab(nextTab: Tab) {
    setTab(nextTab);
    updateUrl(activeLectureId, nextTab);
  }

  function persistPosition(lectureId: string, seconds: number) {
    if (!lectureId || seconds < 1) return;
    positionsRef.current[lectureId] = seconds;
    void fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lectureId, positionSeconds: Math.round(seconds) }),
      keepalive: true,
    }).catch(() => {});
  }

  function seekVideo(seconds: number) {
    const video = videoRef.current;
    if (!video) return;
    try {
      video.currentTime = seconds;
    } catch {
      return;
    }
    setCurrentTime(Math.floor(seconds));
    currentTimeRef.current = seconds;
    void video.play().catch(() => {});
  }

  function goToLecture(id: string, seekSeconds?: number, nextTab: Tab = tab) {
    if (!id) return;
    if (id === activeLectureId) {
      if (seekSeconds !== undefined) seekVideo(seekSeconds);
      return;
    }
    if (currentTimeRef.current > 1) persistPosition(activeLectureId, currentTimeRef.current);
    if (seekSeconds !== undefined) pendingSeekRef.current = { lectureId: id, seconds: seekSeconds };
    autoPlayRef.current = true;
    setActiveLectureId(id);
    currentTimeRef.current = 0;
    lastTickRef.current = 0;
    lastSavedRef.current = 0;
    setCurrentTime(0);
    setVideoError(false);
    setVideoLoading(true);
    updateUrl(id, nextTab);
  }

  // Attach the current lecture video (HLS or MP4) and restore save position.
  useEffect(() => {
    const video = videoRef.current;
    const lecture = lectureMap.get(activeLectureId);
    if (!video || !lecture) return;

    setVideoError(false);
    setVideoLoading(true);

    const pending = pendingSeekRef.current && pendingSeekRef.current.lectureId === lecture.id ? pendingSeekRef.current : null;
    pendingSeekRef.current = null;
    const startAt = pending ? pending.seconds : (positionsRef.current[lecture.id] ?? 0);
    const url = lecture.videoUrl;
    let hls: Hls | null = null;

    function handleMetadata() {
      if (!video) return;
      if (startAt > 1) {
        try {
          video.currentTime = startAt;
        } catch {
          // ignore seek errors before media is seekable
        }
      }
      if (autoPlayRef.current) {
        autoPlayRef.current = false;
        void video.play().catch(() => {});
      }
    }

    function handleVideoError() {
      setVideoError(true);
      setVideoLoading(false);
    }

    video.addEventListener("loadedmetadata", handleMetadata);
    video.addEventListener("error", handleVideoError);

    if (!url) {
      setVideoError(true);
      setVideoLoading(false);
    } else if (url.includes(".m3u8")) {
      if (Hls.isSupported()) {
        hls = new Hls({ maxBufferLength: 30, enableWorker: true });
        hls.loadSource(url);
        hls.attachMedia(video);
        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (data.fatal) {
            setVideoError(true);
            setVideoLoading(false);
          }
        });
      } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = url;
      } else {
        setVideoError(true);
        setVideoLoading(false);
      }
    } else {
      video.src = url;
    }

    return () => {
      video.removeEventListener("loadedmetadata", handleMetadata);
      video.removeEventListener("error", handleVideoError);
      if (hls) hls.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLectureId, videoNonce]);

  async function markComplete(lectureId: string) {
    if (!lectureId || completingRef.current || completedMap[lectureId]) return;
    completingRef.current = true;
    setCompleting(true);
    try {
      const body: Record<string, unknown> = { lectureId, completed: true };
      if (lectureId === activeLectureId) body.positionSeconds = Math.round(currentTimeRef.current);
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Could not save your progress.");
      setCompletedMap((prev) => ({ ...prev, [lectureId]: true }));
      if (data.certificate?.code) setCertificate(data.certificate.code);
      showToast(data.xpGained > 0 ? `Lesson complete · +${data.xpGained} XP` : "Lesson completed");
      if (data.certificateEarned && data.certificate?.code) setCelebrate(true);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save your progress.");
    } finally {
      completingRef.current = false;
      setCompleting(false);
    }
  }

  function handleTimeUpdate(e: React.SyntheticEvent<HTMLVideoElement>) {
    const t = e.currentTarget.currentTime;
    currentTimeRef.current = t;
    const floored = Math.floor(t);
    if (floored !== lastTickRef.current) {
      lastTickRef.current = floored;
      setCurrentTime(floored);
    }
    if (t - lastSavedRef.current >= 15) {
      lastSavedRef.current = t;
      persistPosition(activeLectureId, t);
    }
  }

  function handlePause(e: React.SyntheticEvent<HTMLVideoElement>) {
    setVideoLoading(false);
    const t = e.currentTarget.currentTime;
    if (t > 1) persistPosition(activeLectureId, t);
  }

  function handleEnded() {
    if (activeLectureId && !completedMap[activeLectureId]) void markComplete(activeLectureId);
  }

  // Notes
  async function addNote(e: React.FormEvent) {
    e.preventDefault();
    if (savingNote) return;
    const content = noteText.trim();
    if (!content) {
      setNoteError("Write a note first.");
      return;
    }
    setNoteError(null);
    const timestampSeconds = Math.floor(currentTimeRef.current);
    setSavingNote(true);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lectureId: activeLectureId, timestampSeconds, content }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Could not save your note.");
      setNotes((prev) => [data.note as Note, ...prev]);
      setNoteText("");
      showToast(`Note saved at ${formatClock(timestampSeconds)}`);
    } catch (err) {
      setNoteError(err instanceof Error ? err.message : "Could not save your note.");
    } finally {
      setSavingNote(false);
    }
  }

  async function deleteNote(id: string) {
    if (deletingNoteId) return;
    setDeletingNoteId(id);
    try {
      const res = await fetch(`/api/notes/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Could not delete that note.");
      setNotes((prev) => prev.filter((n) => n.id !== id));
      showToast("Note deleted");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not delete that note.");
    } finally {
      setDeletingNoteId(null);
    }
  }

  function seekToNote(note: Note) {
    setTab("overview");
    if (note.lectureId === activeLectureId) {
      updateUrl(activeLectureId, "overview");
      seekVideo(note.timestampSeconds);
    } else {
      goToLecture(note.lectureId, note.timestampSeconds, "overview");
    }
    document.getElementById("lesson-player")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  // Q&A
  async function askQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (asking) return;
    const content = questionText.trim();
    if (content.length < 5) {
      setQuestionError("Add a little more detail to your question (at least 5 characters).");
      return;
    }
    setQuestionError(null);
    setAsking(true);
    try {
      const res = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId: course.id, lectureId: activeLectureId, content }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Could not post your question.");
      const newQuestion = { ...(data.question as QAQuestion), lectureTitle: activeLecture?.title ?? null };
      setQuestions((prev) => [newQuestion, ...prev]);
      setQuestionText("");
      showToast("Question posted");
    } catch (err) {
      setQuestionError(err instanceof Error ? err.message : "Could not post your question.");
    } finally {
      setAsking(false);
    }
  }

  async function submitAnswer(e: React.FormEvent, questionId: string) {
    e.preventDefault();
    if (answerBusyId) return;
    const content = (answerDrafts[questionId] ?? "").trim();
    if (content.length < 2) {
      setAnswerError({ id: questionId, message: "Write an answer first." });
      return;
    }
    setAnswerError(null);
    setAnswerBusyId(questionId);
    try {
      const res = await fetch(`/api/questions/${questionId}/answers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Could not post your answer.");
      setQuestions((prev) =>
        prev.map((q) => (q.id === questionId ? { ...q, answers: [...q.answers, data.answer] } : q))
      );
      setAnswerDrafts((prev) => ({ ...prev, [questionId]: "" }));
      showToast("Answer posted");
    } catch (err) {
      setAnswerError({ id: questionId, message: err instanceof Error ? err.message : "Could not post your answer." });
    } finally {
      setAnswerBusyId(null);
    }
  }

  // Quiz
  function handleQuizResult(quizId: string, result: QuizResult) {
    if (result.passed) {
      setPassedQuizIds((prev) => (prev.includes(quizId) ? prev : [...prev, quizId]));
    }
    if (result.certificate?.code) setCertificate(result.certificate.code);
    if (result.certificateEarned) setPendingCelebration(true);
  }

  function closeQuiz() {
    setActiveQuizId(null);
    if (pendingCelebration) {
      setPendingCelebration(false);
      setCelebrate(true);
    }
  }

  if (!activeLecture) {
    return (
      <section className="container-x py-14">
        <div className="card p-8 text-center">
          <p className="font-display text-2xl font-bold">This course has no lessons yet.</p>
          <Link href={`/courses/${course.slug}`} className="btn btn-primary mt-4">
           Back to course
          </Link>
        </div>
      </section>
    );
  }

  const tabs: { id: Tab; label: string; icon: typeof BookOpen }[] = [
    { id: "overview", label: "Overview", icon: BookOpen },
    { id: "notes", label: `Notes (${notes.length})`, icon: StickyNote },
    { id: "qa", label: `Q&A (${questions.length})`, icon: MessageCircle },
  ];

  const resources = activeLecture.resources ?? [];

  return (
    <section className="bg-bg py-5 sm:py-8">
      <div className="container-x">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> My learning
          </Link>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 text-[10px] font-extrabold tracking-wide text-muted uppercase">
              {cat.emoji} {cat.name}
            </span>
            <span className="hidden text-xs font-bold text-muted sm:inline">{progressPercent}% complete</span>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="eyebrow">Now learning</p>
            <h1 className="mt-1.5 font-display text-3xl leading-[0.95] font-bold tracking-tight text-balance sm:text-4xl">
              {course.title}
            </h1>
          </div>
          {certificate && (
            <Link href={`/verify/${certificate}`} className="btn btn-primary btn-sm">
              <Award className="h-4 w-4" /> Certificate ready
            </Link>
          )}
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          {/* MAIN */}
          <div className="min-w-0 space-y-4">
            {/* Video */}
            <div
              id="lesson-player"
              className="relative overflow-hidden rounded-[1.75rem] border border-line bg-black shadow-[0_30px_80px_-40px_rgba(12,18,14,0.6)]"
            >
              <div className="relative aspect-video w-full bg-black">
                <video
                  key={`${activeLecture.id}-${videoNonce}`}
                  ref={videoRef}
                  className="h-full w-full bg-black"
                  controls
                  playsInline
                  preload="metadata"
                  onLoadedData={() => setVideoLoading(false)}
                  onCanPlay={() => setVideoLoading(false)}
                  onPlaying={() => setVideoLoading(false)}
                  onWaiting={() => setVideoLoading(true)}
                  onTimeUpdate={handleTimeUpdate}
                  onPause={handlePause}
                  onEnded={handleEnded}
                />

                {!videoError && (
                  <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 text-[9px] font-bold tracking-wide text-white/75 backdrop-blur">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand" /> Smart Vision · {userName}
                  </div>
                )}

                {videoLoading && !videoError && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/40">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur">
                      <Loader2 className="h-5 w-5 animate-spin" />
                    </span>
                  </div>
                )}

                {videoError && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#07100a] p-6 text-center text-white">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10">
                      <PlayCircle className="h-6 w-6 text-white/60" />
                    </span>
                    <div>
                      <p className="font-display text-lg font-bold">This video couldn&apos;t load.</p>
                      <p className="mt-1 max-w-sm text-xs leading-relaxed text-white/55">
                        Check your connection or try again. You can also open the lesson video in a new tab.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          autoPlayRef.current = true;
                          setVideoNonce((n) => n + 1);
                        }}
                        className="btn btn-primary btn-sm"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Try again
                      </button>
                      {activeLecture.videoUrl && (
                        <a
                          href={activeLecture.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm border border-white/15 bg-transparent text-white hover:bg-white/10"
                        >
                          Open video
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Lecture header / actions */}
            <div className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold tracking-[0.14em] text-muted uppercase">
                    {activeSection?.title} · Lesson {activeIndex + 1} of {flatLectures.length}
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl leading-[1.02] font-bold tracking-tight text-balance sm:text-3xl">
                    {activeLecture.title}
                  </h2>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => prevLecture && goToLecture(prevLecture.id)}
                    disabled={!prevLecture}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink transition-colors hover:bg-surface disabled:opacity-35"
                    aria-label="Previous lesson"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => nextLecture && goToLecture(nextLecture.id)}
                    disabled={!nextLecture}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink transition-colors hover:bg-surface disabled:opacity-35"
                    aria-label="Next lesson"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-muted">
                {activeLecture.description || course.description}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-line pt-4">
                {isCompleted ? (
                  <span className="inline-flex h-10 items-center gap-1.5 rounded-full border border-brand/40 bg-brand/15 px-4 text-xs font-extrabold text-[#5f8a00]">
                    <CheckCircle2 className="h-4 w-4" /> Completed
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => void markComplete(activeLecture.id)}
                    disabled={completing}
                    className="btn btn-primary"
                  >
                    {completing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Saving…
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4" /> Mark as complete
                      </>
                    )}
                  </button>
                )}
                {nextLecture ? (
                  <button
                    type="button"
                    onClick={() => goToLecture(nextLecture.id)}
                    className="btn btn-dark"
                  >
                    Next lesson <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  quizzes.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveQuizId(quizzes.find((q) => !passedQuizIds.includes(q.id))?.id ?? quizzes[0].id)}
                      className="btn btn-dark"
                    >
                      <Award className="h-4 w-4" /> Take the quiz
                    </button>
                  )
                )}
                {activeIndex >= 0 && (
                  <span className="ml-auto hidden items-center gap-1.5 text-[11px] font-semibold text-muted sm:flex">
                    <Clock3 className="h-3.5 w-3.5" /> {formatDuration(activeLecture.durationSeconds)} ·{" "}
                    {formatClock(currentTime)} watched
                  </span>
                )}
              </div>
            </div>

            {/* Tabs */}
            <div className="card overflow-hidden">
              <div className="flex items-center gap-1 overflow-x-auto border-b border-line px-3 pt-3 no-scrollbar sm:px-5">
                {tabs.map((t) => {
                  const Icon = t.icon;
                  const active = tab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => selectTab(t.id)}
                      className={cn(
                        "relative inline-flex shrink-0 items-center gap-1.5 rounded-t-xl px-3.5 py-2.5 text-xs font-extrabold transition-colors",
                        active ? "text-ink" : "text-muted hover:text-ink"
                      )}
                      aria-current={active ? "page" : undefined}
                    >
                      <Icon className="h-3.5 w-3.5" /> {t.label}
                      {active && <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-brand" />}
                    </button>
                  );
                })}
              </div>

              <div className="p-5 sm:p-6">
                {tab === "overview" && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-display text-lg leading-tight font-bold">About this lesson</h3>
                      <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-muted">
                        {activeLecture.description || course.description}
                      </p>
                    </div>

                    {resources.length > 0 && (
                      <div>
                        <h3 className="font-display text-lg leading-tight font-bold">Lesson resources</h3>
                        <div className="mt-3 grid gap-2 sm:grid-cols-2">
                          {resources.map((r, i) => (
                            <a
                              key={`${r.url}-${i}`}
                              href={r.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 transition-colors hover:border-ink/25"
                            >
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-card text-ink">
                                <FileText className="h-4 w-4" />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-xs font-extrabold">{r.title}</span>
                                <span className="mt-0.5 block text-[10px] font-bold tracking-wide text-muted uppercase">
                                  {r.type ?? "Resource"}
                                </span>
                              </span>
                              <Download className="h-4 w-4 shrink-0 text-muted transition-colors group-hover:text-ink" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {course.whatYouWillLearn.length > 0 && (
                      <div>
                        <h3 className="font-display text-lg leading-tight font-bold">
                          What you&apos;ll learn in this course
                        </h3>
                        <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                          {course.whatYouWillLearn.map((item) => (
                            <li key={item} className="flex items-start gap-2 text-sm leading-snug font-medium text-ink/85">
                              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand/30 text-[#5f8a00]">
                                <Check className="h-2.5 w-2.5 stroke-[3]" />
                              </span>
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3.5">
                      <p className="text-xs font-semibold text-muted">
                        {isCompleted
                          ? "Nice work — this lesson is marked complete."
                          : "Finished this lesson? Mark it complete to grow your progress."}
                      </p>
                      {!isCompleted && (
                        <button
                          type="button"
                          onClick={() => void markComplete(activeLecture.id)}
                          disabled={completing}
                          className="btn btn-primary btn-sm"
                        >
                          {completing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                          Complete lesson
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {tab === "notes" && (
                  <div className="space-y-5">
                    <form onSubmit={addNote} className="rounded-2xl border border-line bg-surface p-4">
                      <div className="flex items-center justify-between gap-2">
                        <label htmlFor="note-input" className="text-xs font-extrabold text-ink">
                          New note
                        </label>
                        <span className="inline-flex items-center gap-1 rounded-full bg-card px-2.5 py-1 text-[10px] font-extrabold text-muted">
                          <Clock3 className="h-3 w-3" /> at {formatClock(currentTime)}
                        </span>
                      </div>
                      <textarea
                        id="note-input"
                        value={noteText}
                        onChange={(e) => {
                          setNoteText(e.target.value);
                          setNoteError(null);
                        }}
                        rows={3}
                        maxLength={1200}
                        placeholder="Write down a key idea, question, or timestamped reminder…"
                        className="input mt-2.5 resize-y"
                        disabled={savingNote}
                      />
                      {noteError && <p className="mt-2 text-xs font-semibold text-coral">{noteError}</p>}
                      <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-[11px] leading-relaxed font-medium text-muted">
                          Notes save with the current video time. Click a timestamp to jump back.
                        </p>
                        <button
                          type="submit"
                          disabled={savingNote || !noteText.trim()}
                          className="btn btn-primary btn-sm shrink-0"
                        >
                          {savingNote ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <StickyNote className="h-3.5 w-3.5" />}
                          Add note at {formatClock(currentTime)}
                        </button>
                      </div>
                    </form>

                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-lg leading-tight font-bold">Your notes</h3>
                        <span className="text-xs font-bold text-muted">{notes.length} total</span>
                      </div>
                      {notes.length === 0 ? (
                        <div className="mt-3 rounded-2xl border border-dashed border-line p-6 text-center">
                          <StickyNote className="mx-auto h-6 w-6 text-muted/60" />
                          <p className="mt-2 text-sm font-bold">No notes yet</p>
                          <p className="mt-1 text-xs leading-relaxed text-muted">
                            Jot down key ideas as you watch — they&apos;ll be saved here for revision.
                          </p>
                        </div>
                      ) : (
                        <div className="mt-3 space-y-2.5">
                          {notes.map((note) => (
                            <div
                              key={note.id}
                              className={cn(
                                "rounded-2xl border p-3.5",
                                note.lectureId === activeLectureId ? "border-line bg-card" : "border-line bg-surface/60"
                              )}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => seekToNote(note)}
                                  className="inline-flex items-center gap-1.5 rounded-full bg-ink px-2.5 py-1 text-[10px] font-extrabold text-bg transition-colors hover:bg-brand hover:text-[#0c120e]"
                                  title="Jump to this moment"
                                >
                                  <Play className="h-2.5 w-2.5 fill-current" /> {formatClock(note.timestampSeconds)}
                                </button>
                                <div className="flex min-w-0 items-center gap-1.5">
                                  <span className="max-w-[160px] truncate text-[10px] font-bold text-muted">
                                    {lectureMap.get(note.lectureId)?.title ?? "Lesson"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => void deleteNote(note.id)}
                                    disabled={deletingNoteId === note.id}
                                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-coral disabled:opacity-50"
                                    aria-label="Delete note"
                                  >
                                    {deletingNoteId === note.id ? (
                                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    ) : (
                                      <Trash2 className="h-3.5 w-3.5" />
                                    )}
                                  </button>
                                </div>
                              </div>
                              <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-ink/85">{note.content}</p>
                              <p className="mt-2 text-[10px] font-semibold text-muted">{timeAgo(note.createdAt)}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {tab === "qa" && (
                  <div className="space-y-5">
                    <form onSubmit={askQuestion} className="rounded-2xl border border-line bg-surface p-4">
                      <label htmlFor="question-input" className="text-xs font-extrabold text-ink">
                        Ask a question about this lesson
                      </label>
                      <textarea
                        id="question-input"
                        value={questionText}
                        onChange={(e) => {
                          setQuestionText(e.target.value);
                          setQuestionError(null);
                        }}
                        rows={3}
                        maxLength={1500}
                        placeholder="What's not clicking? Be specific so your instructor can help fast…"
                        className="input mt-2.5 resize-y"
                        disabled={asking}
                      />
                      {questionError && <p className="mt-2 text-xs font-semibold text-coral">{questionError}</p>}
                      <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-[11px] font-medium text-muted">
                          Posting to <span className="font-bold text-ink">{activeLecture.title}</span>
                        </p>
                        <button
                          type="submit"
                          disabled={asking || questionText.trim().length < 5}
                          className="btn btn-primary btn-sm shrink-0"
                        >
                          {asking ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                          Post question
                        </button>
                      </div>
                    </form>

                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-lg leading-tight font-bold">Course questions</h3>
                        <span className="text-xs font-bold text-muted">{questions.length} total</span>
                      </div>
                      {questions.length === 0 ? (
                        <div className="mt-3 rounded-2xl border border-dashed border-line p-6 text-center">
                          <MessageCircle className="mx-auto h-6 w-6 text-muted/60" />
                          <p className="mt-2 text-sm font-bold">No questions yet</p>
                          <p className="mt-1 text-xs leading-relaxed text-muted">
                            Stuck on something? Ask above — your instructor gets notified.
                          </p>
                        </div>
                      ) : (
                        <div className="mt-3 space-y-3">
                          {questions.map((q) => (
                            <div key={q.id} className="rounded-2xl border border-line p-4">
                              <div className="flex items-start gap-2.5">
                                <Avatar name={q.userName ?? "Student"} color={q.userAvatarColor} size="sm" />
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                    <span className="text-xs font-extrabold">{q.userName ?? "Student"}</span>
                                    <span className="text-[10px] font-semibold text-muted">{timeAgo(q.createdAt)}</span>
                                    {q.lectureTitle && (
                                      <span className="rounded-full bg-surface px-2 py-0.5 text-[9px] font-bold text-muted">
                                        {q.lectureTitle}
                                      </span>
                                    )}
                                  </div>
                                  <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-wrap">{q.content}</p>
                                </div>
                              </div>

                              {q.answers.length > 0 && (
                                <div className="mt-3 space-y-2.5 border-l-2 border-brand/50 pl-3.5 sm:ml-4">
                                  {q.answers.map((a) => (
                                    <div key={a.id}>
                                      <div className="flex flex-wrap items-center gap-2">
                                        <Avatar name={a.userName ?? "Smart Vision"} color={a.userAvatarColor} size="xs" />
                                        <span className="text-xs font-extrabold">{a.userName ?? "Smart Vision"}</span>
                                        {(a.userRole === "instructor" || a.userRole === "admin") && (
                                          <span className="inline-flex items-center gap-0.5 rounded-full bg-brand/20 px-2 py-0.5 text-[9px] font-extrabold text-[#5f8a00]">
                                            <BadgeCheck className="h-2.5 w-2.5" /> Instructor
                                          </span>
                                        )}
                                        <span className="text-[10px] font-semibold text-muted">{timeAgo(a.createdAt)}</span>
                                      </div>
                                      <p className="mt-1 text-xs leading-relaxed whitespace-pre-wrap text-muted">{a.content}</p>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {canAnswer && (
                                <form onSubmit={(e) => void submitAnswer(e, q.id)} className="mt-3 sm:ml-4">
                                  <textarea
                                    value={answerDrafts[q.id] ?? ""}
                                    onChange={(e) => {
                                      setAnswerDrafts((prev) => ({ ...prev, [q.id]: e.target.value }));
                                      setAnswerError(null);
                                    }}
                                    rows={2}
                                    maxLength={2000}
                                    placeholder="Write an answer as the instructor…"
                                    className="input text-sm"
                                    disabled={answerBusyId === q.id}
                                  />
                                  {answerError?.id === q.id && (
                                    <p className="mt-1.5 text-xs font-semibold text-coral">{answerError.message}</p>
                                  )}
                                  <div className="mt-2 flex justify-end">
                                    <button
                                      type="submit"
                                      disabled={answerBusyId === q.id || !(answerDrafts[q.id] ?? "").trim()}
                                      className="btn btn-dark btn-sm"
                                    >
                                      {answerBusyId === q.id ? (
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                      ) : (
                                        <Send className="h-3.5 w-3.5" />
                                      )}
                                      Post answer
                                    </button>
                                  </div>
                                </form>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* SIDEBAR */}
          <aside className="space-y-4 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto lg:pr-1 no-scrollbar">
            <div className="card p-5">
              <div className="flex items-center gap-4">
                <ProgressRing value={progressPercent} size={64} stroke={7}>
                  <span className="text-xs font-extrabold">{progressPercent}%</span>
                </ProgressRing>
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold tracking-[0.14em] text-muted uppercase">Course progress</p>
                  <p className="mt-0.5 font-display text-xl leading-none font-bold">
                    {completedCount}/{flatLectures.length} <span className="text-xs font-bold text-muted">lessons</span>
                  </p>
                  <p className="mt-1.5 text-[11px] font-semibold text-muted">
                    {passedCount}/{quizzes.length} quizzes passed
                  </p>
                </div>
              </div>

              <div className="mt-4">
                {certificate ? (
                  <Link href={`/verify/${certificate}`} className="btn btn-primary w-full">
                    <Award className="h-4 w-4" /> View certificate
                  </Link>
                ) : (
                  <p className="flex items-start gap-2 rounded-xl bg-surface px-3 py-2.5 text-[11px] leading-relaxed font-semibold text-muted">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink" />
                    Complete every lesson and pass all quizzes to unlock your certificate.
                  </p>
                )}
              </div>
            </div>

            {quizzes.length > 0 && (
              <div className="card p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="eyebrow">Quizzes</p>
                  <span className="text-[11px] font-bold text-muted">
                    {passedCount}/{quizzes.length} passed
                  </span>
                </div>
                <div className="mt-3 space-y-2">
                  {quizzes.map((q) => {
                    const passed = passedQuizIds.includes(q.id);
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setActiveQuizId(q.id)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-colors",
                          passed
                            ? "border-brand/35 bg-brand/8 hover:border-brand/60"
                            : "border-line bg-surface/60 hover:border-ink/25"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
                            passed ? "bg-brand text-[#0c120e]" : "bg-card text-muted"
                          )}
                        >
                          {passed ? <CheckCircle2 className="h-4 w-4" /> : <Award className="h-4 w-4" />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-extrabold">{q.title}</span>
                          <span className="mt-0.5 block text-[10px] font-semibold text-muted">
                            {q.questions.length} questions · Pass {q.passScore}%
                          </span>
                        </span>
                        <span className="shrink-0 text-[10px] font-extrabold text-ink underline decoration-brand decoration-2 underline-offset-2">
                          {passed ? "Retake" : "Start"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="card overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-4 py-3.5">
                <div>
                  <p className="eyebrow">Course content</p>
                  <p className="mt-0.5 text-xs font-extrabold">
                    {sections.length} sections · {flatLectures.length} lessons
                  </p>
                </div>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-surface text-muted">
                  <PlayCircle className="h-4 w-4" />
                </span>
              </div>

              <div className="border-t border-line">
                {sections.map((section, si) => {
                  const collapsed = Boolean(collapsedSections[section.id]);
                  const sectionDone =
                    section.lectures.length > 0 && section.lectures.every((l) => completedMap[l.id]);
                  return (
                    <div key={section.id} className="border-b border-line last:border-b-0">
                      <button
                        type="button"
                        onClick={() =>
                          setCollapsedSections((prev) => ({ ...prev, [section.id]: !prev[section.id] }))
                        }
                        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-surface/70"
                        aria-expanded={!collapsed}
                      >
                        <span className="min-w-0">
                          <span className="block text-[9px] font-extrabold tracking-[0.14em] text-muted uppercase">
                            Section {si + 1}
                          </span>
                          <span className="mt-0.5 block text-xs leading-snug font-extrabold">{section.title}</span>
                        </span>
                        <span className="flex shrink-0 items-center gap-1.5">
                          {sectionDone && <CheckCircle2 className="h-3.5 w-3.5 text-[#5f8a00]" />}
                          <ChevronDown
                            className={cn("h-4 w-4 text-muted transition-transform", collapsed && "-rotate-90")}
                          />
                        </span>
                      </button>

                      {!collapsed && (
                        <div className="pb-2">
                          {section.lectures.map((lecture) => {
                            const active = lecture.id === activeLectureId;
                            const done = Boolean(completedMap[lecture.id]);
                            const idx = flatLectures.findIndex((l) => l.id === lecture.id) + 1;
                            return (
                              <button
                                key={lecture.id}
                                type="button"
                                onClick={() => goToLecture(lecture.id)}
                                className={cn(
                                  "flex w-full items-center gap-2.5 px-4 py-2.5 text-left transition-colors",
                                  active ? "bg-brand/12" : "hover:bg-surface"
                                )}
                                aria-current={active ? "true" : undefined}
                              >
                                <span
                                  className={cn(
                                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold",
                                    done
                                      ? "bg-brand text-[#0c120e]"
                                      : active
                                        ? "bg-ink text-bg"
                                        : "bg-surface text-muted"
                                  )}
                                >
                                  {done ? (
                                    <Check className="h-3 w-3 stroke-[3]" />
                                  ) : active ? (
                                    <Play className="ml-0.5 h-2.5 w-2.5 fill-current" />
                                  ) : (
                                    idx
                                  )}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span
                                    className={cn(
                                      "line-clamp-2 block text-xs leading-snug font-bold",
                                      active ? "text-ink" : "text-ink/80"
                                    )}
                                  >
                                    {lecture.title}
                                  </span>
                                  <span className="mt-0.5 block text-[10px] font-semibold text-muted">
                                    {formatDuration(lecture.durationSeconds)}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="pointer-events-none fixed bottom-24 left-1/2 z-[75] -translate-x-1/2 rounded-full bg-ink px-4 py-2.5 text-xs font-extrabold text-bg shadow-xl md:bottom-8">
          {toast}
        </div>
      )}

      {/* Quiz modal */}
      {activeQuiz && (
        <QuizPlayer
          quiz={activeQuiz}
          alreadyPassed={passedQuizIds.includes(activeQuiz.id)}
          onClose={closeQuiz}
          onResult={handleQuizResult}
        />
      )}

      {/* Certificate celebration */}
      {celebrate && certificate && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#07100a]/85 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
          <div className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-white/10 bg-[#0b110d] p-7 text-center text-white shadow-[0_40px_120px_-30px_rgba(0,0,0,0.8)]">
            <div
              className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full opacity-35 blur-3xl"
              style={{ background: "radial-gradient(circle, #b6ff3b 0%, transparent 70%)" }}
            />
            <button
              type="button"
              onClick={() => setCelebrate(false)}
              className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative">
              <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand text-[#0c120e] shadow-[0_15px_50px_-10px_rgba(182,255,59,0.7)]">
                <Award className="h-10 w-10" />
              </span>
              <p className="mt-5 inline-flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.2em] text-brand uppercase">
                <Sparkles className="h-3.5 w-3.5" /> Course complete
              </p>
              <h2 className="mt-2 font-display text-3xl leading-[0.95] font-bold tracking-tight text-balance">
                You earned your certificate!
              </h2>
              <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-white/60">
                Congratulations — you finished <span className="font-bold text-white">{course.title}</span> and passed
                every quiz.
              </p>

              <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
                <p className="text-[10px] font-extrabold tracking-[0.16em] text-white/45 uppercase">Certificate code</p>
                <p className="mt-1 font-mono text-xl font-bold tracking-wide text-brand">{certificate}</p>
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                <Link href={`/verify/${certificate}`} className="btn btn-primary btn-lg w-full">
                  View &amp; download certificate <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setCelebrate(false)}
                  className="btn w-full border border-white/15 bg-transparent text-white hover:bg-white/10"
                >
                  Keep learning
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
