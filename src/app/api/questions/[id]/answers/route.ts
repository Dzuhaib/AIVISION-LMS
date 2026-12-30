import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { notify } from "@/lib/data";
import { ApiError, handleApiError, newId, nowIso, parseJson, requireApiUser } from "@/lib/http";

const schema = z.object({ content: z.string().trim().min(2, "Write an answer first.").max(2000, "Answer is too long.") });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireApiUser();
    const { id } = await params;
    const data = schema.parse(await parseJson(req));
    const db = getDb();
    const question = db
      .prepare(
        `SELECT q.id, q.user_id, q.course_id, c.instructor_id, c.title AS course_title, c.slug AS course_slug
         FROM questions q JOIN courses c ON c.id = q.course_id WHERE q.id = ?`
      )
      .get(id) as
      | { id: string; user_id: string; course_id: string; instructor_id: string; course_title: string; course_slug: string }
      | undefined;
    if (!question) throw new ApiError("Question not found.", 404);
    if (user.role !== "admin" && user.id !== question.instructor_id) {
      throw new ApiError("Only the course instructor can answer this question.", 403);
    }
    const answerId = newId("ans");
    const now = nowIso();
    db.prepare("INSERT INTO answers (id, question_id, user_id, content, created_at) VALUES (?, ?, ?, ?, ?)").run(
      answerId,
      id,
      user.id,
      data.content,
      now
    );
    if (question.user_id !== user.id) {
      notify(question.user_id, {
        title: "Your question got an answer",
        body: `${user.name} answered your question in ${question.course_title}.`,
        link: `/learn/${question.course_slug}?tab=qa`,
        icon: "message",
      });
    }
    return NextResponse.json({
      ok: true,
      answer: {
        id: answerId,
        questionId: id,
        userId: user.id,
        content: data.content,
        createdAt: now,
        userName: user.name,
        userRole: user.role,
        userAvatarColor: user.avatarColor,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
