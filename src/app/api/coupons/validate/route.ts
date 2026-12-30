import { NextResponse } from "next/server";
import { z } from "zod";
import { getCourseCardById } from "@/lib/data";
import { evaluateCoupon } from "@/lib/coupons";
import { handleApiError, parseJson } from "@/lib/http";

const schema = z.object({
  courseId: z.string().min(1),
  code: z.string().trim().min(1, "Enter a coupon code."),
});

export async function POST(req: Request) {
  try {
    const data = schema.parse(await parseJson(req));
    const course = getCourseCardById(data.courseId);
    if (!course) return NextResponse.json({ error: "Course not found." }, { status: 404 });
    const result = evaluateCoupon(course.id, course.price, data.code);
    return NextResponse.json(result, { status: result.valid ? 200 : 400 });
  } catch (error) {
    return handleApiError(error);
  }
}
