import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { getCourseDetail } from "@/lib/data";
import { ApiError, handleApiError, newId, nowIso, parseJson, requireApiUser } from "@/lib/http";

const schema = z.object({ action: z.enum(["submit", "unpublish"]) });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireApiUser("instructor");
    const { id } = await params;
    const data = schema.parse(await parseJson(req));
    const db = getDb();
    const course = getCourseDetail(id, "id");
    if (!course) throw new ApiError("Course not found.", 404);
    if (course.instructorId !== user.id) throw new ApiError("You can only manage your own courses.", 403);

    if (data.action === "submit") {
      const kyc = db.prepare("SELECT status FROM instructor_profiles WHERE user_id = ?").get(user.id) as
        | { status: string }
        | undefined;
      if (kyc?.status !== "verified") {
        throw new ApiError("Your instructor KYC must be approved before you can submit a course for review.", 403);
      }
      const lectures = course.sections.flatMap((s) => s.lectures);
      if (course.title.trim().length < 3) throw new ApiError("Add a course title before submitting.", 400);
      if (course.subtitle.trim().length < 10) throw new ApiError("Add a short subtitle (at least 10 characters).", 400);
      if (course.description.trim().length < 30) throw new ApiError("Write a course description of at least 30 characters.", 400);
      if (course.sections.length === 0 || lectures.length === 0) throw new ApiError("Add at least one section and lesson.", 400);
      if (lectures.some((l) => !l.videoUrl)) throw new ApiError("Every lesson needs a video URL before submitting.", 400);
      if (course.price > 0 && course.price < 100) throw new ApiError("Paid courses must cost at least Rs 100.", 400);
      for (const quiz of course.quizzes) {
        if (quiz.questions.length === 0) throw new ApiError("Remove the empty quiz or add at least one question.", 400);
        if (quiz.questions.some((q) => q.options.filter((o) => o.trim()).length < 2)) {
          throw new ApiError("Each quiz question needs at least two options.", 400);
        }
      }

      db.prepare("UPDATE courses SET status = 'pending', rejection_reason = NULL, updated_at = ? WHERE id = ?").run(
        nowIso(),
        id
      );
      const admins = db.prepare("SELECT id FROM users WHERE role = 'admin'").all() as { id: string }[];
      for (const admin of admins) {
        db.prepare(
          `INSERT INTO notifications (id, user_id, title, body, link, icon, read, created_at)
           VALUES (?, ?, 'Course submitted for review', ?, '/admin/courses', 'book', 0, ?)`
        ).run(newId("ntf"), admin.id, `${user.name} submitted "${course.title}" for approval.`, nowIso());
      }
      return NextResponse.json({ ok: true, status: "pending" });
    }

    if (course.status === "pending") {
      throw new ApiError("This course is awaiting admin review. You can edit it to move it back to drafts.", 400);
    }
    db.prepare("UPDATE courses SET status = 'draft', updated_at = ? WHERE id = ?").run(nowIso(), id);
    return NextResponse.json({ ok: true, status: "draft" });
  } catch (error) {
    return handleApiError(error);
  }
}
