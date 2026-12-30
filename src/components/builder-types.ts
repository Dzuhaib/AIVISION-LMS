import type { CourseDetail } from "@/lib/types";

export interface BuilderCoupon {
  id: string;
  code: string;
  discountType: "percent" | "fixed";
  value: number;
  maxUses: number;
  usedCount: number;
  active: boolean;
  expiresAt: string | null;
}

export interface BasicsState {
  title: string;
  subtitle: string;
  description: string;
  category: string;
  difficulty: string;
  language: string;
  price: string;
  originalPrice: string;
  thumbnail: string | null;
  promoVideoUrl: string;
  promoReelUrl: string;
  careerTags: string[];
  skillTags: string[];
  whatYouWillLearn: string;
  requirements: string;
}

export interface LocalResource {
  key: string;
  title: string;
  url: string;
  type?: string;
}

export interface LocalLecture {
  key: string;
  id: string | null;
  title: string;
  description: string;
  videoUrl: string;
  durationSeconds: number;
  isPreview: boolean;
  resources: LocalResource[];
}

export interface LocalSection {
  key: string;
  id: string | null;
  title: string;
  lectures: LocalLecture[];
}

export interface LocalQuestion {
  key: string;
  id: string | null;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LocalQuiz {
  key: string;
  id: string | null;
  title: string;
  passScore: number;
  questions: LocalQuestion[];
}

export interface LocalCoupon {
  key: string;
  id: string | null;
  code: string;
  discountType: "percent" | "fixed";
  value: string;
  maxUses: string;
  usedCount: number;
  active: boolean;
  expiresAt: string;
}

export type BuilderTab = "basics" | "curriculum" | "quizzes" | "coupons";

export const SAMPLE_VIDEO = "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8";

export function makeKey(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export function linesToList(value: string) {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function dateInputValue(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export function expiryToIso(value: string) {
  if (!value.trim()) return null;
  const d = new Date(`${value}T23:59:59.999Z`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export function initBasics(course: CourseDetail): BasicsState {
  return {
    title: course.title,
    subtitle: course.subtitle,
    description: course.description,
    category: course.category,
    difficulty: course.difficulty,
    language: course.language,
    price: String(course.price),
    originalPrice: course.originalPrice != null ? String(course.originalPrice) : "",
    thumbnail: course.thumbnail,
    promoVideoUrl: course.promoVideoUrl ?? "",
    promoReelUrl: course.promoReelUrl ?? "",
    careerTags: [...course.careerTags],
    skillTags: [...course.skillTags],
    whatYouWillLearn: course.whatYouWillLearn.join("\n"),
    requirements: course.requirements.join("\n"),
  };
}

export function initSections(course: CourseDetail): LocalSection[] {
  return course.sections.map((section) => ({
    key: section.id,
    id: section.id,
    title: section.title,
    lectures: section.lectures.map((lecture) => ({
      key: lecture.id,
      id: lecture.id,
      title: lecture.title,
      description: lecture.description,
      videoUrl: lecture.videoUrl,
      durationSeconds: lecture.durationSeconds,
      isPreview: lecture.isPreview,
      resources: lecture.resources.map((r, i) => ({
        key: `${lecture.id}-r-${i}`,
        title: r.title,
        url: r.url,
        type: r.type ?? "link",
      })),
    })),
  }));
}

export function initQuizzes(course: CourseDetail): LocalQuiz[] {
  return course.quizzes.map((quiz) => ({
    key: quiz.id,
    id: quiz.id,
    title: quiz.title,
    passScore: quiz.passScore,
    questions: quiz.questions.map((q) => ({
      key: q.id,
      id: q.id,
      question: q.question,
      options: [...q.options],
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    })),
  }));
}

export function initCoupons(coupons: BuilderCoupon[]): LocalCoupon[] {
  return coupons.map((c) => ({
    key: c.id,
    id: c.id,
    code: c.code,
    discountType: c.discountType,
    value: String(c.value),
    maxUses: String(c.maxUses),
    usedCount: c.usedCount,
    active: c.active,
    expiresAt: dateInputValue(c.expiresAt),
  }));
}
