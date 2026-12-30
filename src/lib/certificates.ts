import { getDb } from "./db";
import { getCertificateByUserAndCourse, notify, touchStreakAndXp } from "./data";
import type { Certificate } from "./types";

function makeCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `SV-${out}`;
}

export function maybeIssueCertificate(userId: string, courseId: string): Certificate | null {
  const db = getDb();
  const existing = getCertificateByUserAndCourse(userId, courseId);
  if (existing) return existing;

  const enrollment = db
    .prepare("SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?")
    .get(userId, courseId) as { id: string } | undefined;
  if (!enrollment) return null;

  const courses = db
    .prepare(
      `SELECT c.title, c.instructor_id, u.name AS instructor_name, s.name AS student_name
       FROM courses c JOIN users u ON u.id = c.instructor_id
       JOIN users s ON s.id = ?
       WHERE c.id = ?`
    )
    .get(userId, courseId) as
    | { title: string; instructor_id: string; instructor_name: string; student_name: string }
    | undefined;
  if (!courses) return null;

  const lectureStats = db
    .prepare(
      `SELECT COUNT(*) AS total,
        (SELECT COUNT(*) FROM lecture_progress lp WHERE lp.user_id = ? AND lp.course_id = lectures.course_id AND lp.completed = 1) AS done
       FROM lectures WHERE course_id = ?`
    )
    .get(userId, courseId) as { total: number; done: number };
  if (lectureStats.total === 0 || lectureStats.done < lectureStats.total) return null;

  const quizzes = db.prepare("SELECT id FROM quizzes WHERE course_id = ?").all(courseId) as { id: string }[];
  for (const quiz of quizzes) {
    const passed = db
      .prepare("SELECT 1 FROM quiz_attempts WHERE user_id = ? AND quiz_id = ? AND passed = 1 LIMIT 1")
      .get(userId, quiz.id);
    if (!passed) return null;
  }

  let code = makeCode();
  let attempts = 0;
  while (db.prepare("SELECT 1 FROM certificates WHERE code = ?").get(code) && attempts < 10) {
    code = makeCode();
    attempts += 1;
  }

  const id = `cert_${crypto.randomUUID().slice(0, 12)}`;
  const issuedAt = new Date().toISOString();
  db.prepare(
    `INSERT INTO certificates (id, code, user_id, course_id, student_name, course_title, instructor_name, issued_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, code, userId, courseId, courses.student_name, courses.title, courses.instructor_name, issuedAt);

  const now = new Date().toISOString();
  db.prepare("UPDATE enrollments SET completed_at = COALESCE(completed_at, ?) WHERE user_id = ? AND course_id = ?").run(
    now,
    userId,
    courseId
  );

  touchStreakAndXp(userId, 100);
  notify(userId, {
    title: "Certificate unlocked! 🎉",
    body: `You completed ${courses.title}. Download and share your verified certificate.`,
    link: "/certificates",
    icon: "award",
  });
  notify(courses.instructor_id, {
    title: "A student earned a certificate",
    body: `${courses.student_name} completed ${courses.title} and passed the final quiz.`,
    link: "/instructor",
    icon: "award",
  });

  return {
    id,
    code,
    userId,
    courseId,
    studentName: courses.student_name,
    courseTitle: courses.title,
    instructorName: courses.instructor_name,
    issuedAt,
  };
}
