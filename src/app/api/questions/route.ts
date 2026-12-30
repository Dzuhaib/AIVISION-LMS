import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { getEnrollment, notify } from "@/lib/data";
import { ApiError, handleApiError, newId, nowIso, parseJson, requireApiUser } from "@/lib/http";

const schema = z.object({
  courseId: z.string().min(1),
  lectureId: z.string().optional().nullable(),
  content: z.string().trim().min(5, "Add a little more detail to your question.").max(1500, "Question is too long."),
});

export async function POST(req: Request) {
  try {
    const user = await requireApiUser();
    const data = schema.parse(await parseJson(req));
    const db = getDb();
    const course = db.prepare("SELECT id, title, slug, instructor_id FROM courses WHERE id = ?").get(data.courseId) as
      | { id: string; title: string; slug: string; instructor_id: string }
      | undefined;
    if (!course) throw new ApiError("Course not found.", 404);
    const enrollment = getEnrollment(user.id, course.id);
    if (!enrollment) throw new ApiError("Enroll in this course to ask a question.", 403);

    let lectureId: string | null = null;
    if (data.lectureId) {
      const lecture = db.prepare("SELECT id FROM lectures WHERE id = ? AND course_id = ?").get(data.lectureId, course.id);
      if (lecture) lectureId = data.lectureId;
    }

    const id = newId("qa");
    const now = nowIso();
    db.prepare(
      "INSERT INTO questions (id, user_id, course_id, lecture_id, content, created_at) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(id, user.id, course.id, lectureId, data.content, now);
    if (course.instructor_id !== user.id) {
      notify(course.instructor_id, {
        title: "New question from a student",
        body: `${user.name} asked a question in ${course.title}.`,
        link: "/instructor/questions",
        icon: "message",
      });
    }
    return NextResponse.json({
      ok: true,
      question: {
        id,
        userId: user.id,
        courseId: course.id,
        lectureId,
        content: data.content,
        createdAt: now,
        userName: user.name,
        userAvatarColor: user.avatarColor,
        answers: [],
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
