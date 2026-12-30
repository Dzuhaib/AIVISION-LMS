import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { notify } from "@/lib/data";
import { ApiError, handleApiError, nowIso, parseJson, requireApiUser } from "@/lib/http";

const schema = z.object({
  action: z.enum(["approve", "reject", "feature", "unfeature", "unpublish"]),
  reason: z.string().trim().max(500).optional(),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireApiUser("admin");
    const { id } = await params;
    const data = schema.parse(await parseJson(req));
    const db = getDb();
    const course = db
      .prepare(
        `SELECT c.id, c.title, c.slug, c.status, c.instructor_id, u.name AS instructor_name
         FROM courses c JOIN users u ON u.id = c.instructor_id WHERE c.id = ?`
      )
      .get(id) as
      | { id: string; title: string; slug: string; status: string; instructor_id: string; instructor_name: string }
      | undefined;
    if (!course) throw new ApiError("Course not found.", 404);
    const now = nowIso();

    if (data.action === "approve") {
      db.prepare("UPDATE courses SET status = 'published', rejection_reason = NULL, updated_at = ? WHERE id = ?").run(
        now,
        id
      );
      notify(course.instructor_id, {
        title: "Your course is live! 🚀",
        body: `"${course.title}" was approved and is now published on the marketplace.`,
        link: `/courses/${course.slug}`,
        icon: "book",
      });
      return NextResponse.json({ ok: true, status: "published" });
    }

    if (data.action === "reject") {
      const reason = data.reason?.trim();
      if (!reason || reason.length < 3) throw new ApiError("Add a short reason for rejecting the course.", 400);
      db.prepare("UPDATE courses SET status = 'rejected', rejection_reason = ?, updated_at = ? WHERE id = ?").run(
        reason,
        now,
        id
      );
      notify(course.instructor_id, {
        title: "Course changes requested",
        body: `"${course.title}" needs changes before publishing: ${reason}`,
        link: `/instructor/courses/${id}`,
        icon: "book",
      });
      return NextResponse.json({ ok: true, status: "rejected" });
    }

    if (data.action === "unpublish") {
      db.prepare("UPDATE courses SET status = 'draft', updated_at = ? WHERE id = ?").run(now, id);
      notify(course.instructor_id, {
        title: "Course unpublished by admin",
        body: `"${course.title}" was moved back to drafts. Contact support if you have questions.`,
        link: `/instructor/courses/${id}`,
        icon: "book",
      });
      return NextResponse.json({ ok: true, status: "draft" });
    }

    if (data.action === "feature" || data.action === "unfeature") {
      if (course.status !== "published") throw new ApiError("Only published courses can be featured.", 400);
      db.prepare("UPDATE courses SET featured = ?, updated_at = ? WHERE id = ?").run(
        data.action === "feature" ? 1 : 0,
        now,
        id
      );
      return NextResponse.json({ ok: true, featured: data.action === "feature" });
    }

    throw new ApiError("Unsupported action.", 400);
  } catch (error) {
    return handleApiError(error);
  }
}
