import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { CATEGORIES, DIFFICULTIES, LANGUAGES } from "@/lib/constants";
import { handleApiError, newId, nowIso, parseJson, requireApiUser } from "@/lib/http";

const schema = z.object({
  title: z.string().trim().min(3, "Course title must be at least 3 characters.").max(120),
  category: z.enum(CATEGORIES.map((c) => c.slug) as [string, ...string[]]).default("web-development"),
  difficulty: z.enum(DIFFICULTIES).default("Beginner"),
  language: z.enum(LANGUAGES).default("English"),
});

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

export async function POST(req: Request) {
  try {
    const user = await requireApiUser("instructor");
    const data = schema.parse(await parseJson(req));
    const db = getDb();
    const base = slugify(data.title) || "course";
    let slug = base;
    let n = 2;
    while (db.prepare("SELECT 1 FROM courses WHERE slug = ?").get(slug)) {
      slug = `${base}-${n}`;
      n += 1;
    }
    const id = newId("c");
    const now = nowIso();
    db.prepare(
      `INSERT INTO courses (id, slug, title, subtitle, description, category, difficulty, language, price, original_price, thumbnail, promo_video_url, promo_reel_url, career_tags, skill_tags, what_you_will_learn, requirements, status, featured, instructor_id, created_at, updated_at)
       VALUES (?, ?, ?, '', '', ?, ?, ?, 0, NULL, NULL, NULL, NULL, '[]', '[]', '[]', '[]', 'draft', 0, ?, ?, ?)`
    ).run(id, slug, data.title, data.category, data.difficulty, data.language, user.id, now, now);
    return NextResponse.json({ ok: true, id, slug });
  } catch (error) {
    return handleApiError(error);
  }
}
