import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { getCourseCardById, getEnrollment, getCommissionPercent, notify, touchStreakAndXp } from "@/lib/data";
import { evaluateCoupon } from "@/lib/coupons";
import { requireApiUser, handleApiError, newId, nowIso, parseJson, ApiError } from "@/lib/http";

const schema = z.object({
  courseId: z.string().min(1),
  method: z.enum(["free", "jazzcash", "easypaisa", "card"]),
  couponCode: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  accountName: z.string().optional().nullable(),
  cardNumber: z.string().optional().nullable(),
  expiry: z.string().optional().nullable(),
  cvc: z.string().optional().nullable(),
});

export async function POST(req: Request) {
  try {
    const user = await requireApiUser();
    const data = schema.parse(await parseJson(req));
    const db = getDb();
    const course = getCourseCardById(data.courseId);
    if (!course || course.status !== "published") throw new ApiError("This course isn't available right now.", 404);

    const existing = getEnrollment(user.id, course.id);
    if (existing) {
      return NextResponse.json({ ok: true, alreadyEnrolled: true, redirect: `/learn/${course.slug}` });
    }

    const coupon = evaluateCoupon(course.id, course.price, data.couponCode);
    if (data.couponCode?.trim() && !coupon.valid) throw new ApiError(coupon.message, 400);
    const amount = coupon.valid ? coupon.amount : course.price;
    const discount = coupon.valid ? coupon.discount : 0;

    let paymentMethod = data.method;
    if (course.price === 0 || amount === 0) {
      paymentMethod = "free";
    } else {
      if (paymentMethod === "free") throw new ApiError("Choose a payment method to complete your purchase.", 400);
      if (paymentMethod === "card") {
        const digits = (data.cardNumber ?? "").replace(/\D/g, "");
        if (digits.length < 13 || digits.length > 19) throw new ApiError("Enter a valid card number.", 400);
        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(data.expiry ?? "")) throw new ApiError("Enter expiry as MM/YY.", 400);
        if (!/^\d{3,4}$/.test(data.cvc ?? "")) throw new ApiError("Enter a valid CVC.", 400);
        if ((data.accountName ?? "").trim().length < 2) throw new ApiError("Enter the name on the card.", 400);
      } else {
        if (!/^03\d{9}$/.test((data.phone ?? "").replace(/\D/g, ""))) {
          throw new ApiError("Enter a valid Pakistani mobile number (03XXXXXXXXX).", 400);
        }
        if ((data.accountName ?? "").trim().length < 2) throw new ApiError("Enter the account holder name.", 400);
      }
    }

    const commission = getCommissionPercent();
    const platformFee = Math.round((amount * commission) / 100);
    const instructorShare = amount - platformFee;
    const orderId = newId("ord");
    const enrollmentId = newId("enr");
    const now = nowIso();
    const txnRef = amount === 0 ? null : `SV-${paymentMethod.toUpperCase()}-${Date.now().toString().slice(-8)}`;

    db.transaction(() => {
      db.prepare(
        `INSERT INTO orders (id, user_id, course_id, instructor_id, amount, discount, coupon_code, payment_method, payment_status, platform_fee, instructor_share, txn_ref, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'paid', ?, ?, ?, ?)`
      ).run(
        orderId,
        user.id,
        course.id,
        course.instructorId,
        amount,
        discount,
        coupon.valid ? coupon.code : null,
        paymentMethod,
        platformFee,
        instructorShare,
        txnRef,
        now
      );
      db.prepare(
        `INSERT INTO enrollments (id, user_id, course_id, order_id, enrolled_at) VALUES (?, ?, ?, ?, ?)`
      ).run(enrollmentId, user.id, course.id, orderId, now);
      if (coupon.valid && coupon.code) {
        db.prepare("UPDATE coupons SET used_count = used_count + 1 WHERE course_id = ? AND UPPER(code) = ?").run(
          course.id,
          coupon.code
        );
      }
    })();

    touchStreakAndXp(user.id, 10);
    notify(user.id, {
      title: amount === 0 ? "You're in! Course unlocked" : "Enrollment confirmed",
      body: `You now have full access to ${course.title}. Start with the first lesson whenever you're ready.`,
      link: `/learn/${course.slug}`,
      icon: "book",
    });
    notify(course.instructorId, {
      title: "New student enrolled",
      body: `${user.name} enrolled in ${course.title}.`,
      link: "/instructor",
      icon: "users",
    });

    return NextResponse.json({
      ok: true,
      orderId,
      amount,
      discount,
      redirect: `/learn/${course.slug}`,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
