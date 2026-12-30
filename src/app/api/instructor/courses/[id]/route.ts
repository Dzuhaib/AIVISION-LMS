import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { CATEGORIES, DIFFICULTIES, LANGUAGES, type CategorySlug } from "@/lib/constants";
import { getCourseDetail } from "@/lib/data";
import { ApiError, handleApiError, newId, nowIso, parseJson, requireApiUser } from "@/lib/http";

const categoryEnum = z.enum(CATEGORIES.map((c) => c.slug) as [CategorySlug, ...CategorySlug[]]);

const resourceSchema = z.object({
  title: z.string().trim().max(160).default(""),
  url: z.string().trim().max(3000).default(""),
  type: z.string().trim().max(20).optional(),
});

const lectureSchema = z.object({
  id: z.string().optional().nullable(),
  title: z.string().trim().min(1, "Every lesson needs a title.").max(160),
  description: z.string().trim().max(2000).default(""),
  videoUrl: z.string().trim().max(3000).default(""),
  durationSeconds: z.coerce.number().min(0).max(43200).default(0),
  isPreview: z.boolean().default(false),
  resources: z.array(resourceSchema).max(20).default([]),
});

const sectionSchema = z.object({
  id: z.string().optional().nullable(),
  title: z.string().trim().min(1, "Every section needs a title.").max(160),
  lectures: z.array(lectureSchema).max(80).default([]),
});

const questionSchema = z.object({
  id: z.string().optional().nullable(),
  question: z.string().trim().min(1, "Every quiz question needs text.").max(600),
  options: z.array(z.string().trim().max(300)).min(2, "Add at least two options.").max(6).default(["", ""]),
  correctIndex: z.coerce.number().int().min(0).max(5).default(0),
  explanation: z.string().trim().max(800).default(""),
});

const quizSchema = z.object({
  id: z.string().optional().nullable(),
  title: z.string().trim().min(1).max(160).default("Final Quiz"),
  passScore: z.coerce.number().int().min(0).max(100).default(70),
  questions: z.array(questionSchema).max(60).default([]),
});

const couponSchema = z.object({
  id: z.string().optional().nullable(),
  code: z.string().trim().min(2, "Coupon code must be at least 2 characters.").max(30).transform((v) => v.toUpperCase()),
  discountType: z.enum(["percent", "fixed"]).default("percent"),
  value: z.coerce.number().int().min(1, "Coupon value must be positive.").max(1_000_000),
  maxUses: z.coerce.number().int().min(1).max(1_000_000).default(100),
  active: z.boolean().default(true),
  expiresAt: z.string().trim().max(40).nullable().optional(),
});

const schema = z.object({
  title: z.string().trim().min(3, "Course title must be at least 3 characters.").max(140),
  subtitle: z.string().trim().max(200).default(""),
  description: z.string().trim().max(6000).default(""),
  category: categoryEnum,
  difficulty: z.enum(DIFFICULTIES),
  language: z.enum(LANGUAGES),
  price: z.coerce.number().int().min(0, "Price can't be negative.").max(2_000_000),
  originalPrice: z.coerce.number().int().min(0).max(2_000_000).nullable().optional(),
  thumbnail: z.string().trim().max(4_000_000).nullable().optional(),
  promoVideoUrl: z.string().trim().max(3000).nullable().optional(),
  promoReelUrl: z.string().trim().max(3000).nullable().optional(),
  careerTags: z.array(z.string().trim().max(60)).max(20).default([]),
  skillTags: z.array(z.string().trim().max(60)).max(30).default([]),
  whatYouWillLearn: z.array(z.string().trim().max(300)).max(20).default([]),
  requirements: z.array(z.string().trim().max(300)).max(20).default([]),
  sections: z.array(sectionSchema).max(40).default([]),
  quizzes: z.array(quizSchema).max(10).default([]),
  coupons: z.array(couponSchema).max(20).default([]),
});

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireApiUser("instructor");
    const { id } = await params;
    const db = getDb();
    const course = db.prepare("SELECT id, instructor_id, status FROM courses WHERE id = ?").get(id) as
      | { id: string; instructor_id: string; status: string }
      | undefined;
    if (!course) throw new ApiError("Course not found.", 404);
    if (course.instructor_id !== user.id) throw new ApiError("You can only edit your own courses.", 403);

    const data = schema.parse(await parseJson(req));

    for (const quiz of data.quizzes) {
      for (const question of quiz.questions) {
        const cleaned = question.options.map((o) => o.trim()).filter(Boolean);
        if (cleaned.length < 2) throw new ApiError("Each quiz question needs at least two non-empty options.", 422);
        if (question.correctIndex >= question.options.length) {
          throw new ApiError("The correct answer must match one of the options.", 422);
        }
      }
    }

    const ownsSection = db.prepare("SELECT 1 FROM sections WHERE id = ? AND course_id = ?");
    const ownsLecture = db.prepare("SELECT 1 FROM lectures WHERE id = ? AND course_id = ?");
    const ownsQuiz = db.prepare("SELECT 1 FROM quizzes WHERE id = ? AND course_id = ?");
    const ownsQuestion = db.prepare(
      "SELECT 1 FROM quiz_questions qq JOIN quizzes q ON q.id = qq.quiz_id WHERE qq.id = ? AND q.course_id = ?"
    );
    const ownsCoupon = db.prepare("SELECT 1 FROM coupons WHERE id = ? AND course_id = ?");

    const insertSection = db.prepare(
      `INSERT INTO sections (id, course_id, title, position) VALUES (?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET title = excluded.title, position = excluded.position`
    );
    const insertLecture = db.prepare(
      `INSERT INTO lectures (id, section_id, course_id, title, description, video_url, duration_seconds, position, is_preview, resources)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         section_id = excluded.section_id, title = excluded.title, description = excluded.description,
         video_url = excluded.video_url, duration_seconds = excluded.duration_seconds,
         position = excluded.position, is_preview = excluded.is_preview, resources = excluded.resources`
    );
    const insertQuiz = db.prepare(
      `INSERT INTO quizzes (id, course_id, title, pass_score, position) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET title = excluded.title, pass_score = excluded.pass_score, position = excluded.position`
    );
    const insertQuestion = db.prepare(
      `INSERT INTO quiz_questions (id, quiz_id, question, options, correct_index, explanation, position)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         quiz_id = excluded.quiz_id, question = excluded.question, options = excluded.options,
         correct_index = excluded.correct_index, explanation = excluded.explanation, position = excluded.position`
    );
    const insertCoupon = db.prepare(
      `INSERT INTO coupons (id, course_id, code, discount_type, value, max_uses, active, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         code = excluded.code, discount_type = excluded.discount_type, value = excluded.value,
         max_uses = excluded.max_uses, active = excluded.active, expires_at = excluded.expires_at`
    );

    const nextStatus = course.status === "pending" || course.status === "rejected" ? "draft" : course.status;

    const run = db.transaction(() => {
      const keptSections: string[] = [];
      const keptLectures: string[] = [];

      data.sections.forEach((section, si) => {
        const sectionId = section.id && ownsSection.get(section.id, id) ? section.id : newId("sec");
        insertSection.run(sectionId, id, section.title, si);
        keptSections.push(sectionId);

        section.lectures.forEach((lecture, li) => {
          const lectureId = lecture.id && ownsLecture.get(lecture.id, id) ? lecture.id : newId("lec");
          const resources = lecture.resources
            .filter((r) => r.title.trim() || r.url.trim())
            .map((r) => ({ title: r.title.trim() || "Resource", url: r.url.trim(), type: r.type ?? "link" }));
          insertLecture.run(
            lectureId,
            sectionId,
            id,
            lecture.title,
            lecture.description,
            lecture.videoUrl,
            Math.round(lecture.durationSeconds),
            li,
            lecture.isPreview ? 1 : 0,
            JSON.stringify(resources)
          );
          keptLectures.push(lectureId);
        });
      });

      if (keptSections.length) {
        db.prepare(`DELETE FROM sections WHERE course_id = ? AND id NOT IN (${keptSections.map(() => "?").join(",")})`).run(
          id,
          ...keptSections
        );
      } else {
        db.prepare("DELETE FROM sections WHERE course_id = ?").run(id);
      }
      if (keptLectures.length) {
        db.prepare(`DELETE FROM lectures WHERE course_id = ? AND id NOT IN (${keptLectures.map(() => "?").join(",")})`).run(
          id,
          ...keptLectures
        );
      } else {
        db.prepare("DELETE FROM lectures WHERE course_id = ?").run(id);
      }

      const keptQuizzes: string[] = [];
      const keptQuestions: string[] = [];
      data.quizzes.forEach((quiz, qi) => {
        const quizId = quiz.id && ownsQuiz.get(quiz.id, id) ? quiz.id : newId("quiz");
        insertQuiz.run(quizId, id, quiz.title, quiz.passScore, qi);
        keptQuizzes.push(quizId);
        quiz.questions.forEach((question, qidx) => {
          const questionId =
            question.id && ownsQuestion.get(question.id, id) ? question.id : newId("qq");
          insertQuestion.run(
            questionId,
            quizId,
            question.question,
            JSON.stringify(question.options),
            question.correctIndex,
            question.explanation,
            qidx
          );
          keptQuestions.push(questionId);
        });
      });

      if (keptQuizzes.length) {
        db.prepare(`DELETE FROM quizzes WHERE course_id = ? AND id NOT IN (${keptQuizzes.map(() => "?").join(",")})`).run(
          id,
          ...keptQuizzes
        );
      } else {
        db.prepare("DELETE FROM quizzes WHERE course_id = ?").run(id);
      }
      if (keptQuestions.length) {
        db.prepare(
          `DELETE FROM quiz_questions WHERE quiz_id IN (SELECT id FROM quizzes WHERE course_id = ?) AND id NOT IN (${keptQuestions.map(() => "?").join(",")})`
        ).run(id, ...keptQuestions);
      } else {
        db.prepare("DELETE FROM quiz_questions WHERE quiz_id IN (SELECT id FROM quizzes WHERE course_id = ?)").run(id);
      }

      const keptCoupons: string[] = [];
      data.coupons.forEach((coupon) => {
        const couponId = coupon.id && ownsCoupon.get(coupon.id, id) ? coupon.id : newId("cp");
        insertCoupon.run(
          couponId,
          id,
          coupon.code,
          coupon.discountType,
          coupon.value,
          coupon.maxUses,
          coupon.active ? 1 : 0,
          coupon.expiresAt || null
        );
        keptCoupons.push(couponId);
      });
      if (keptCoupons.length) {
        db.prepare(`DELETE FROM coupons WHERE course_id = ? AND id NOT IN (${keptCoupons.map(() => "?").join(",")})`).run(
          id,
          ...keptCoupons
        );
      } else {
        db.prepare("DELETE FROM coupons WHERE course_id = ?").run(id);
      }

      db.prepare(
        `UPDATE courses SET
           title = ?, subtitle = ?, description = ?, category = ?, difficulty = ?, language = ?,
           price = ?, original_price = ?, thumbnail = ?, promo_video_url = ?, promo_reel_url = ?,
           career_tags = ?, skill_tags = ?, what_you_will_learn = ?, requirements = ?,
           status = ?, rejection_reason = NULL, updated_at = ?
         WHERE id = ?`
      ).run(
        data.title,
        data.subtitle,
        data.description,
        data.category,
        data.difficulty,
        data.language,
        data.price,
        data.originalPrice ?? null,
        data.thumbnail || null,
        data.promoVideoUrl || null,
        data.promoReelUrl || null,
        JSON.stringify(data.careerTags.filter(Boolean)),
        JSON.stringify(data.skillTags.filter(Boolean)),
        JSON.stringify(data.whatYouWillLearn.filter(Boolean)),
        JSON.stringify(data.requirements.filter(Boolean)),
        nextStatus,
        nowIso(),
        id
      );
    });
    run();

    const couponRows = db
      .prepare("SELECT * FROM coupons WHERE course_id = ? ORDER BY rowid ASC")
      .all(id) as Record<string, any>[];
    const coupons = couponRows.map((c) => ({
      id: c.id as string,
      code: c.code as string,
      discountType: c.discount_type as "percent" | "fixed",
      value: Number(c.value),
      maxUses: Number(c.max_uses),
      usedCount: Number(c.used_count),
      active: Boolean(c.active),
      expiresAt: (c.expires_at as string | null) ?? null,
    }));

    return NextResponse.json({ ok: true, course: getCourseDetail(id, "id"), coupons, status: nextStatus });
  } catch (error) {
    return handleApiError(error);
  }
}
