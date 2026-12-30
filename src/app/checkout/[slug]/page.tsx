import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getCourseCardBySlug, getEnrollment } from "@/lib/data";
import { CheckoutClient } from "@/components/checkout-client";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your enrollment securely and start learning today.",
};

export default async function CheckoutPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = getCourseCardBySlug(slug);
  if (!course || course.status !== "published") notFound();

  const user = await requireUser(`/checkout/${slug}`);
  const existing = getEnrollment(user.id, course.id);
  if (existing) redirect(`/learn/${course.slug}`);

  const couponRows = getDb()
    .prepare("SELECT code, discount_type, value FROM coupons WHERE course_id = ? AND active = 1 ORDER BY value DESC LIMIT 3")
    .all(course.id) as { code: string; discount_type: string; value: number }[];
  const couponHints = couponRows.map((c) => ({
    code: c.code,
    label: c.discount_type === "percent" ? `${c.value}% off` : `Rs ${c.value} off`,
  }));

  return (
    <CheckoutClient
      course={course}
      userName={user.name}
      userEmail={user.email}
      couponHints={couponHints}
    />
  );
}
