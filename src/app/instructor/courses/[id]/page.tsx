import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getCourseDetail } from "@/lib/data";
import { CourseBuilder } from "@/components/course-builder";
import type { BuilderCoupon } from "@/components/builder-types";

export const metadata: Metadata = {
  title: "Course builder",
  description: "Edit your course details, curriculum, quizzes, and coupons.",
};

export default async function EditInstructorCoursePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireRole("instructor", `/instructor/courses/${id}`);
  const course = getCourseDetail(id, "id");
  if (!course || course.instructorId !== user.id) notFound();

  const db = getDb();
  const couponRows = db.prepare("SELECT * FROM coupons WHERE course_id = ? ORDER BY rowid ASC").all(id) as Record<
    string,
    any
  >[];
  const coupons: BuilderCoupon[] = couponRows.map((c) => ({
    id: String(c.id),
    code: String(c.code),
    discountType: c.discount_type === "fixed" ? "fixed" : "percent",
    value: Number(c.value),
    maxUses: Number(c.max_uses),
    usedCount: Number(c.used_count),
    active: Boolean(c.active),
    expiresAt: c.expires_at ? String(c.expires_at) : null,
  }));

  const profile = db.prepare("SELECT status FROM instructor_profiles WHERE user_id = ?").get(user.id) as
    | { status: string }
    | undefined;
  const kycVerified = profile?.status === "verified";

  return <CourseBuilder course={course} initialCoupons={coupons} kycVerified={kycVerified} />;
}
