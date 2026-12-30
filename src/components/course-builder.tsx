"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  FileText,
  Layers,
  ListChecks,
  Loader2,
  Save,
  Send,
  Ticket,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { CourseDetail } from "@/lib/types";
import { BuilderBasics } from "@/components/builder-basics";
import { BuilderCurriculum } from "@/components/builder-curriculum";
import { BuilderQuizzes } from "@/components/builder-quizzes";
import { BuilderCoupons } from "@/components/builder-coupons";
import {
  expiryToIso,
  initBasics,
  initCoupons,
  initQuizzes,
  initSections,
  linesToList,
} from "@/components/builder-types";
import type {
  BasicsState,
  BuilderCoupon,
  BuilderTab,
  LocalCoupon,
  LocalQuiz,
  LocalSection,
} from "@/components/builder-types";

type BusyAction = "save" | "submit" | "unpublish" | null;

interface ValidationIssue {
  message: string;
  tab: BuilderTab;
}

const STATUS_LABEL: Record<string, string> = {
  published: "Published",
  pending: "In review",
  draft: "Draft",
  rejected: "Changes requested",
  archived: "Archived",
};

const STATUS_CLASS: Record<string, string> = {
  published: "bg-brand/20 text-[#5f8a00]",
  pending: "bg-amber/20 text-[#8a6a00]",
  draft: "border border-line bg-surface text-muted",
  rejected: "bg-coral/15 text-coral",
  archived: "bg-surface text-muted",
};

export function CourseBuilder({
  course,
  initialCoupons,
  kycVerified,
}: {
  course: CourseDetail;
  initialCoupons: BuilderCoupon[];
  kycVerified: boolean;
}) {
  const [activeTab, setActiveTab] = useState<BuilderTab>("basics");
  const [basics, setBasics] = useState<BasicsState>(() => initBasics(course));
  const [sections, setSections] = useState<LocalSection[]>(() => initSections(course));
  const [quizzes, setQuizzes] = useState<LocalQuiz[]>(() => initQuizzes(course));
  const [coupons, setCoupons] = useState<LocalCoupon[]>(() => initCoupons(initialCoupons));
  const [status, setStatus] = useState<CourseDetail["status"]>(course.status);
  const [busy, setBusy] = useState<BusyAction>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ tone: "success" | "error"; message: string } | null>(null);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [activeTab]);

  function patchBasics(patch: Partial<BasicsState>) {
    setBasics((prev) => ({ ...prev, ...patch }));
  }

  function flash(tone: "success" | "error", message: string) {
    setNotice({ tone, message });
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 5000);
  }

  function showError(err: unknown) {
    const message = err instanceof Error ? err.message : "Something went wrong. Please try again.";
    setError(message);
    flash("error", message);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showValidation(issue: ValidationIssue) {
    setError(null);
    setActiveTab(issue.tab);
    flash("error", issue.message);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function structureIssue(): ValidationIssue | null {
    if (basics.title.trim().length < 3) {
      return { message: "Add a course title of at least 3 characters.", tab: "basics" };
    }

    for (let si = 0; si < sections.length; si += 1) {
      const section = sections[si];
      if (!section.title.trim()) {
        return { message: `Section ${si + 1} needs a title.`, tab: "curriculum" };
      }
      for (let li = 0; li < section.lectures.length; li += 1) {
        if (!section.lectures[li].title.trim()) {
          return {
            message: `Lesson ${li + 1} in "${section.title.trim()}" needs a title.`,
            tab: "curriculum",
          };
        }
      }
    }

    for (let qi = 0; qi < quizzes.length; qi += 1) {
      const quiz = quizzes[qi];
      if (!quiz.title.trim()) {
        return { message: `Quiz ${qi + 1} needs a title.`, tab: "quizzes" };
      }
      for (let qq = 0; qq < quiz.questions.length; qq += 1) {
        const item = quiz.questions[qq];
        if (!item.question.trim()) {
          return { message: `Quiz ${qi + 1}, question ${qq + 1} needs question text.`, tab: "quizzes" };
        }
        if (item.options.some((o) => !o.trim())) {
          return {
            message: `Quiz ${qi + 1}, question ${qq + 1} has an empty option. Fill it in or remove it.`,
            tab: "quizzes",
          };
        }
        if (item.correctIndex < 0 || item.correctIndex >= item.options.length) {
          return { message: `Choose the correct answer for quiz ${qi + 1}, question ${qq + 1}.`, tab: "quizzes" };
        }
      }
    }

    const seenCodes = new Set<string>();
    for (let ci = 0; ci < coupons.length; ci += 1) {
      const coupon = coupons[ci];
      const code = coupon.code.trim().toUpperCase();
      if (code.length < 2) {
        return { message: `Coupon ${ci + 1} needs a code of at least 2 characters.`, tab: "coupons" };
      }
      if (seenCodes.has(code)) {
        return { message: `Coupon code ${code} is used more than once.`, tab: "coupons" };
      }
      seenCodes.add(code);
      const value = Number(coupon.value);
      if (!Number.isFinite(value) || value < 1 || !Number.isInteger(value)) {
        return { message: `Coupon ${code} needs a whole-number value of at least 1.`, tab: "coupons" };
      }
      if (coupon.discountType === "percent" && value > 100) {
        return { message: `Coupon ${code} percentage cannot be more than 100.`, tab: "coupons" };
      }
      const maxUses = Number(coupon.maxUses);
      if (!Number.isFinite(maxUses) || maxUses < 1 || !Number.isInteger(maxUses)) {
        return { message: `Coupon ${code} needs a whole-number usage limit of at least 1.`, tab: "coupons" };
      }
      if (coupon.expiresAt && expiryToIso(coupon.expiresAt) === null) {
        return { message: `Coupon ${code} has an invalid expiry date.`, tab: "coupons" };
      }
    }

    return null;
  }

  function submitIssue(): ValidationIssue | null {
    const base = structureIssue();
    if (base) return base;
    if (basics.subtitle.trim().length < 10) {
      return { message: "Add a subtitle of at least 10 characters before submitting.", tab: "basics" };
    }
    if (basics.description.trim().length < 30) {
      return { message: "Write a course description of at least 30 characters before submitting.", tab: "basics" };
    }
    const lessons = sections.flatMap((s) => s.lectures);
    if (sections.length === 0 || lessons.length === 0) {
      return { message: "Add at least one section with one lesson before submitting.", tab: "curriculum" };
    }
    const missingVideo = lessons.find((l) => !l.videoUrl.trim());
    if (missingVideo) {
      return {
        message: `Add a video URL for "${missingVideo.title.trim() || "Untitled lesson"}" before submitting.`,
        tab: "curriculum",
      };
    }
    const priceNumber = Number(basics.price) || 0;
    if (priceNumber > 0 && priceNumber < 100) {
      return { message: "Paid courses must cost at least Rs 100. Raise the price or make the course free.", tab: "basics" };
    }
    if (quizzes.some((q) => q.questions.length === 0)) {
      return { message: "Remove the empty quiz or add at least one question before submitting.", tab: "quizzes" };
    }
    return null;
  }

  function buildPayload() {
    return {
      title: basics.title.trim(),
      subtitle: basics.subtitle.trim(),
      description: basics.description.trim(),
      category: basics.category,
      difficulty: basics.difficulty,
      language: basics.language,
      price: Math.max(0, Math.round(Number(basics.price) || 0)),
      originalPrice:
        basics.originalPrice.trim() === "" ? null : Math.max(0, Math.round(Number(basics.originalPrice) || 0)),
      thumbnail: basics.thumbnail || null,
      promoVideoUrl: basics.promoVideoUrl.trim() || null,
      promoReelUrl: basics.promoReelUrl.trim() || null,
      careerTags: basics.careerTags.map((t) => t.trim()).filter(Boolean),
      skillTags: basics.skillTags.map((t) => t.trim()).filter(Boolean),
      whatYouWillLearn: linesToList(basics.whatYouWillLearn),
      requirements: linesToList(basics.requirements),
      sections: sections.map((s) => ({
        id: s.id,
        title: s.title.trim(),
        lectures: s.lectures.map((l) => ({
          id: l.id,
          title: l.title.trim(),
          description: l.description.trim(),
          videoUrl: l.videoUrl.trim(),
          durationSeconds: Math.max(0, Math.round(Number(l.durationSeconds) || 0)),
          isPreview: l.isPreview,
          resources: l.resources
            .filter((r) => r.title.trim() || r.url.trim())
            .map((r) => ({
              title: r.title.trim() || "Resource",
              url: r.url.trim(),
              type: r.type ?? "link",
            })),
        })),
      })),
      quizzes: quizzes.map((q) => ({
        id: q.id,
        title: q.title.trim() || "Final Quiz",
        passScore: Math.min(100, Math.max(0, Math.round(Number(q.passScore) || 0))),
        questions: q.questions.map((qq) => ({
          id: qq.id,
          question: qq.question.trim(),
          options: qq.options.map((o) => o.trim()),
          correctIndex: qq.correctIndex,
          explanation: qq.explanation.trim(),
        })),
      })),
      coupons: coupons.map((c) => ({
        id: c.id,
        code: c.code.trim().toUpperCase(),
        discountType: c.discountType,
        value: Math.max(0, Math.round(Number(c.value) || 0)),
        maxUses: Math.max(1, Math.round(Number(c.maxUses) || 1)),
        active: c.active,
        expiresAt: expiryToIso(c.expiresAt),
      })),
    };
  }

  function applySaved(data: { course: CourseDetail; coupons: BuilderCoupon[]; status: CourseDetail["status"] }) {
    const savedCourse = data.course;
    setSections((prev) =>
      prev.map((s, si) => {
        const savedSection = savedCourse.sections[si];
        return {
          ...s,
          id: savedSection?.id ?? s.id,
          lectures: s.lectures.map((l, li) => ({
            ...l,
            id: savedSection?.lectures[li]?.id ?? l.id,
          })),
        };
      })
    );
    setQuizzes((prev) =>
      prev.map((q, qi) => {
        const savedQuiz = savedCourse.quizzes[qi];
        return {
          ...q,
          id: savedQuiz?.id ?? q.id,
          questions: q.questions.map((qq, ii) => ({
            ...qq,
            id: savedQuiz?.questions[ii]?.id ?? qq.id,
          })),
        };
      })
    );
    setCoupons((prev) =>
      prev.map((c) => {
        const match = data.coupons.find((sc) => sc.code.toUpperCase() === c.code.trim().toUpperCase());
        return match ? { ...c, id: match.id, usedCount: match.usedCount } : c;
      })
    );
    if (data.status) setStatus(data.status);
    setLastSaved(new Date().toISOString());
  }

  async function persist() {
    const res = await fetch(`/api/instructor/courses/${course.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildPayload()),
    });
    const data = (await res.json().catch(() => ({}))) as Partial<{
      ok: boolean;
      course: CourseDetail;
      coupons: BuilderCoupon[];
      status: CourseDetail["status"];
      error: string;
    }>;
    if (!res.ok) {
      throw new Error(typeof data.error === "string" ? data.error : "Could not save your course. Please try again.");
    }
    if (!data.course) {
      throw new Error("Unexpected response from the server. Please refresh and try again.");
    }
    const result = {
      course: data.course,
      coupons: data.coupons ?? [],
      status: data.status ?? data.course.status,
    };
    applySaved(result);
    return result;
  }

  async function handleSave() {
    if (busy) return;
    const issue = structureIssue();
    if (issue) {
      showValidation(issue);
      return;
    }
    const previousStatus = status;
    setBusy("save");
    setError(null);
    try {
      const result = await persist();
      if (previousStatus === "pending" || previousStatus === "rejected") {
        flash("success", "Saved. Your course is back in drafts — submit again when you're ready.");
      } else if (previousStatus === "published") {
        flash("success", result.status === "published" ? "Changes saved and live." : "Course saved.");
      } else {
        flash("success", "Draft saved.");
      }
    } catch (err) {
      showError(err);
    } finally {
      setBusy(null);
    }
  }

  async function handleSubmit() {
    if (busy) return;
    if (!kycVerified) {
      setError(
        "Your instructor KYC must be approved before you can submit a course for review. Complete verification to unlock submissions."
      );
      flash("error", "KYC verification required before submitting.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const issue = submitIssue();
    if (issue) {
      showValidation(issue);
      return;
    }
    setBusy("submit");
    setError(null);
    try {
      await persist();
      const res = await fetch(`/api/instructor/courses/${course.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "submit" }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Could not submit your course for review.");
      setStatus("pending");
      flash("success", "Submitted for review! We'll notify you when the admin team approves it.");
    } catch (err) {
      showError(err);
    } finally {
      setBusy(null);
    }
  }

  async function handleUnpublish() {
    if (busy) return;
    if (!window.confirm("Unpublish this course? It will leave the catalog and move back to drafts.")) return;
    setBusy("unpublish");
    setError(null);
    try {
      const res = await fetch(`/api/instructor/courses/${course.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "unpublish" }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Could not unpublish this course.");
      setStatus("draft");
      flash("success", "Course unpublished and moved to drafts.");
    } catch (err) {
      showError(err);
    } finally {
      setBusy(null);
    }
  }

  const totalLessons = sections.reduce((n, s) => n + s.lectures.length, 0);
  const canSubmit = status === "draft" || status === "rejected";
  const tabs: { key: BuilderTab; label: string; icon: LucideIcon; count?: number }[] = [
    { key: "basics", label: "Basics", icon: FileText },
    { key: "curriculum", label: "Curriculum", icon: Layers, count: totalLessons },
    { key: "quizzes", label: "Quizzes", icon: ListChecks, count: quizzes.length },
    { key: "coupons", label: "Coupons", icon: Ticket, count: coupons.length },
  ];

  return (
    <div className="min-h-[70vh] bg-bg pb-16">
      <div className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur">
        <div className="container-x flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/instructor/courses"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-card text-muted transition-colors hover:border-ink/30 hover:text-ink"
              aria-label="Back to my courses"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate font-display text-base leading-none font-bold">
                  {basics.title.trim() || "Untitled course"}
                </p>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[9px] font-extrabold tracking-wide uppercase",
                    STATUS_CLASS[status] ?? STATUS_CLASS.draft
                  )}
                >
                  {STATUS_LABEL[status] ?? status}
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-[10px] font-semibold text-muted">
                {kycVerified && <BadgeCheck className="h-3 w-3 shrink-0 text-[#5f8a00]" />}
                {kycVerified ? "KYC verified" : "KYC not verified"}
                <span aria-hidden="true">·</span>
                <span className="truncate">
                  {lastSaved
                    ? `Saved ${new Date(lastSaved).toLocaleTimeString("en-PK", { hour: "2-digit", minute: "2-digit" })}`
                    : "Changes stay local until you save"}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {status === "published" && (
              <Link href={`/courses/${course.slug}`} target="_blank" className="btn btn-outline btn-sm">
                <Eye className="h-3.5 w-3.5" /> View live
              </Link>
            )}
            <button type="button" onClick={handleSave} disabled={busy !== null} className="btn btn-outline btn-sm">
              {busy === "save" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              {busy === "save"
                ? "Saving…"
                : status === "pending"
                  ? "Save & move to draft"
                  : status === "published"
                    ? "Save changes"
                    : "Save draft"}
            </button>
            {status === "published" && (
              <button
                type="button"
                onClick={handleUnpublish}
                disabled={busy !== null}
                className="btn btn-outline btn-sm hover:border-coral/40 hover:text-coral"
              >
                {busy === "unpublish" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <EyeOff className="h-3.5 w-3.5" />}
                {busy === "unpublish" ? "Unpublishing…" : "Unpublish"}
              </button>
            )}
            {canSubmit && (
              <button type="button" onClick={handleSubmit} disabled={busy !== null} className="btn btn-primary btn-sm">
                {busy === "submit" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                {busy === "submit" ? "Submitting…" : status === "rejected" ? "Resubmit for review" : "Submit for review"}
              </button>
            )}
          </div>
        </div>

        <div className="container-x">
          <div className="no-scrollbar flex gap-1 overflow-x-auto border-t border-line/70 py-2">
            {tabs.map((tab) => {
              const active = activeTab === tab.key;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-extrabold transition-colors",
                    active ? "bg-ink text-bg" : "text-muted hover:bg-surface hover:text-ink"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                  {typeof tab.count === "number" && (
                    <span
                      className={cn(
                        "ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-extrabold",
                        active ? "bg-brand text-[#0c120e]" : "bg-surface text-muted"
                      )}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="container-x pt-6" aria-busy={busy !== null}>
        <div className="space-y-3">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-2xl border border-coral/30 bg-coral/10 px-4 py-3.5 text-coral"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="min-w-0 flex-1 text-xs leading-relaxed font-semibold">
                <p>{error}</p>
                {!kycVerified && error.toLowerCase().includes("kyc") && (
                  <Link
                    href="/instructor/onboarding"
                    className="mt-1 inline-flex items-center gap-1 font-extrabold underline decoration-coral/40 decoration-2 underline-offset-2 hover:decoration-coral"
                  >
                    Complete or view your KYC <ChevronRight className="h-3 w-3" />
                  </Link>
                )}
              </div>
              <button
                type="button"
                onClick={() => setError(null)}
                aria-label="Dismiss error"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full hover:bg-coral/15"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {status === "pending" && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber/35 bg-amber/12 px-4 py-3.5 text-[#6b5200]">
              <Clock className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="text-xs leading-relaxed font-semibold">
                Your course is awaiting admin review. You can keep editing, but saving any changes will move it back to
                drafts so you can resubmit when it&apos;s ready.
              </p>
            </div>
          )}

          {status === "rejected" && course.rejectionReason && (
            <div className="flex items-start gap-3 rounded-2xl border border-coral/30 bg-coral/10 px-4 py-3.5 text-coral">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="text-xs leading-relaxed font-semibold">
                <p className="font-extrabold">Admin feedback</p>
                <p className="mt-0.5">{course.rejectionReason}</p>
              </div>
            </div>
          )}

          {!kycVerified && (
            <div className="flex flex-col gap-3 rounded-2xl border border-amber/35 bg-amber/12 px-4 py-3.5 text-[#6b5200] sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-start gap-2.5 text-xs leading-relaxed font-semibold">
                <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0" />
                Complete KYC verification to unlock submitting this course for review.
              </p>
              <Link href="/instructor/onboarding" className="btn btn-dark btn-sm shrink-0">
                Complete KYC <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>

        <div className={cn("mt-5", busy !== null && "pointer-events-none opacity-80 select-none")}>
          {activeTab === "basics" && <BuilderBasics value={basics} onChange={patchBasics} />}
          {activeTab === "curriculum" && <BuilderCurriculum sections={sections} setSections={setSections} />}
          {activeTab === "quizzes" && <BuilderQuizzes quizzes={quizzes} setQuizzes={setQuizzes} />}
          {activeTab === "coupons" && <BuilderCoupons coupons={coupons} setCoupons={setCoupons} />}
        </div>
      </div>

      {notice && (
        <div
          role={notice.tone === "error" ? "alert" : "status"}
          className={cn(
            "fixed bottom-5 left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-start gap-2.5 rounded-2xl px-4 py-3 text-xs font-bold shadow-2xl",
            notice.tone === "success" ? "bg-[#0b110d] text-white" : "bg-coral text-white"
          )}
        >
          {notice.tone === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <p className="leading-relaxed">{notice.message}</p>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
            className="ml-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full hover:bg-white/15"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
}
