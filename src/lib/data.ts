import { getDb } from "./db";
import type {
  Answer,
  Certificate,
  CourseCardData,
  CourseDetail,
  Enrollment,
  EnrolledCourse,
  InstructorProfile,
  Lecture,
  Note,
  NotificationItem,
  Order,
  Payout,
  QAQuestion,
  Quiz,
  QuizQuestion,
  Review,
  ReviewReply,
  Section,
  User,
} from "./types";

type Row = Record<string, any>;

function parseJson<T>(value: unknown, fallback: T): T {
  if (typeof value !== "string") return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function mapUser(row: Row): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    avatarColor: row.avatar_color,
    headline: row.headline ?? null,
    bio: row.bio ?? null,
    xp: row.xp ?? 0,
    streak: row.streak ?? 0,
    lastActive: row.last_active ?? null,
    createdAt: row.created_at,
  };
}

export function mapProfile(row: Row): InstructorProfile {
  return {
    userId: row.user_id,
    status: row.status,
    headline: row.headline ?? null,
    expertise: row.expertise ?? null,
    bio: row.bio ?? null,
    cnicUrl: row.cnic_url ?? null,
    degreeUrl: row.degree_url ?? null,
    portfolioUrl: row.portfolio_url ?? null,
    rejectionReason: row.rejection_reason ?? null,
    submittedAt: row.submitted_at ?? null,
    verifiedAt: row.verified_at ?? null,
  };
}

const COURSE_CARD_SELECT = `
  SELECT c.*,
    u.name AS instructor_name,
    COALESCE(u.avatar_color, '#7c5cff') AS instructor_avatar_color,
    CASE WHEN ip.status = 'verified' THEN 1 ELSE 0 END AS instructor_verified,
    COALESCE((SELECT AVG(r.rating) FROM reviews r WHERE r.course_id = c.id AND r.hidden = 0), 0) AS rating,
    (SELECT COUNT(*) FROM reviews r WHERE r.course_id = c.id AND r.hidden = 0) AS review_count,
    (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS student_count,
    (SELECT COUNT(*) FROM lectures l WHERE l.course_id = c.id) AS lecture_count,
    COALESCE((SELECT SUM(l.duration_seconds) FROM lectures l WHERE l.course_id = c.id), 0) AS duration_seconds,
    (SELECT COUNT(*) FROM quizzes q WHERE q.course_id = c.id) AS quiz_count
  FROM courses c
  JOIN users u ON u.id = c.instructor_id
  LEFT JOIN instructor_profiles ip ON ip.user_id = c.instructor_id
`;

function mapCourseCard(row: Row): CourseCardData {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    description: row.description,
    category: row.category,
    difficulty: row.difficulty,
    language: row.language,
    price: row.price,
    originalPrice: row.original_price ?? null,
    thumbnail: row.thumbnail ?? null,
    promoVideoUrl: row.promo_video_url ?? null,
    promoReelUrl: row.promo_reel_url ?? null,
    careerTags: parseJson<string[]>(row.career_tags, []),
    skillTags: parseJson<string[]>(row.skill_tags, []),
    whatYouWillLearn: parseJson<string[]>(row.what_you_will_learn, []),
    requirements: parseJson<string[]>(row.requirements, []),
    status: row.status,
    rejectionReason: row.rejection_reason ?? null,
    featured: Boolean(row.featured),
    instructorId: row.instructor_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    instructorName: row.instructor_name,
    instructorVerified: Boolean(row.instructor_verified),
    rating: Number(row.rating ?? 0),
    reviewCount: Number(row.review_count ?? 0),
    studentCount: Number(row.student_count ?? 0),
    lectureCount: Number(row.lecture_count ?? 0),
    durationSeconds: Number(row.duration_seconds ?? 0),
    quizCount: Number(row.quiz_count ?? 0),
  };
}

export interface CourseFilters {
  category?: string;
  difficulty?: string;
  language?: string;
  price?: "free" | "paid" | "";
  career?: string;
  search?: string;
  minRating?: number;
  featured?: boolean;
  sort?: "popular" | "newest" | "rating" | "price-low" | "price-high" | "";
  status?: string;
  instructorId?: string;
}

export function listCourses(filters: CourseFilters = {}): CourseCardData[] {
  const db = getDb();
  const where: string[] = [];
  const params: unknown[] = [];

  if (filters.status) {
    where.push("c.status = ?");
    params.push(filters.status);
  }
  if (filters.instructorId) {
    where.push("c.instructor_id = ?");
    params.push(filters.instructorId);
  }
  if (filters.category) {
    where.push("c.category = ?");
    params.push(filters.category);
  }
  if (filters.difficulty) {
    where.push("c.difficulty = ?");
    params.push(filters.difficulty);
  }
  if (filters.language) {
    where.push("c.language = ?");
    params.push(filters.language);
  }
  if (filters.price === "free") where.push("c.price = 0");
  if (filters.price === "paid") where.push("c.price > 0");
  if (filters.career) {
    where.push("c.career_tags LIKE ?");
    params.push(`%"${filters.career}"%`);
  }
  if (filters.featured) where.push("c.featured = 1");
  if (filters.search?.trim()) {
    const q = `%${filters.search.trim()}%`;
    where.push(
      "(c.title LIKE ? OR c.subtitle LIKE ? OR c.description LIKE ? OR c.skill_tags LIKE ? OR c.career_tags LIKE ? OR u.name LIKE ?)"
    );
    params.push(q, q, q, q, q, q);
  }
  if (filters.minRating && filters.minRating > 0) {
    where.push(
      "COALESCE((SELECT AVG(r.rating) FROM reviews r WHERE r.course_id = c.id AND r.hidden = 0), 0) >= ?"
    );
    params.push(filters.minRating);
  }

  const sortMap: Record<string, string> = {
    popular: "student_count DESC, rating DESC",
    newest: "c.created_at DESC",
    rating: "rating DESC, review_count DESC",
    "price-low": "c.price ASC",
    "price-high": "c.price DESC",
  };
  const order = sortMap[filters.sort ?? ""] ?? "c.featured DESC, student_count DESC, c.created_at DESC";
  const sql = `${COURSE_CARD_SELECT} ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY ${order}`;
  const rows = db.prepare(sql).all(...params) as Row[];
  return rows.map(mapCourseCard);
}

export function getCourseCardById(id: string): CourseCardData | null {
  const row = getDb().prepare(`${COURSE_CARD_SELECT} WHERE c.id = ?`).get(id) as Row | undefined;
  return row ? mapCourseCard(row) : null;
}

export function getCourseCardBySlug(slug: string): CourseCardData | null {
  const row = getDb().prepare(`${COURSE_CARD_SELECT} WHERE c.slug = ?`).get(slug) as Row | undefined;
  return row ? mapCourseCard(row) : null;
}

function mapLecture(row: Row): Lecture {
  return {
    id: row.id,
    sectionId: row.section_id,
    courseId: row.course_id,
    title: row.title,
    description: row.description ?? "",
    videoUrl: row.video_url ?? "",
    durationSeconds: row.duration_seconds ?? 0,
    position: row.position ?? 0,
    isPreview: Boolean(row.is_preview),
    resources: parseJson(row.resources, []),
  };
}

export function getSections(courseId: string): Section[] {
  const db = getDb();
  const sections = db
    .prepare("SELECT * FROM sections WHERE course_id = ? ORDER BY position ASC")
    .all(courseId) as Row[];
  const lectures = db
    .prepare("SELECT * FROM lectures WHERE course_id = ? ORDER BY position ASC")
    .all(courseId) as Row[];
  return sections.map((s) => ({
    id: s.id,
    courseId: s.course_id,
    title: s.title,
    position: s.position,
    lectures: lectures.filter((l) => l.section_id === s.id).map(mapLecture),
  }));
}

function mapQuestion(row: Row): QuizQuestion {
  return {
    id: row.id,
    quizId: row.quiz_id,
    question: row.question,
    options: parseJson<string[]>(row.options, []),
    correctIndex: row.correct_index,
    explanation: row.explanation ?? "",
    position: row.position ?? 0,
  };
}

export function getQuizzes(courseId: string): Quiz[] {
  const db = getDb();
  const quizzes = db.prepare("SELECT * FROM quizzes WHERE course_id = ? ORDER BY position ASC").all(courseId) as Row[];
  const questions = db
    .prepare(
      "SELECT qq.* FROM quiz_questions qq JOIN quizzes q ON q.id = qq.quiz_id WHERE q.course_id = ? ORDER BY qq.position ASC"
    )
    .all(courseId) as Row[];
  return quizzes.map((q) => ({
    id: q.id,
    courseId: q.course_id,
    title: q.title,
    passScore: q.pass_score,
    position: q.position,
    questions: questions.filter((qq) => qq.quiz_id === q.id).map(mapQuestion),
  }));
}

function getInstructorPublic(instructorId: string, courseIds?: string[]) {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.*, ip.status AS kyc_status, ip.headline AS kyc_headline, ip.expertise, ip.bio AS kyc_bio
       FROM users u LEFT JOIN instructor_profiles ip ON ip.user_id = u.id WHERE u.id = ?`
    )
    .get(instructorId) as Row | undefined;
  if (!row) {
    return {
      id: instructorId,
      name: "Smart Vision Instructor",
      headline: null,
      bio: null,
      avatarColor: "#7c5cff",
      verified: false,
      expertise: null,
      studentCount: 0,
      courseCount: 0,
      rating: 0,
    };
  }
  const stats = db
    .prepare(
      `SELECT
        (SELECT COUNT(DISTINCT e.user_id) FROM enrollments e JOIN courses c ON c.id = e.course_id WHERE c.instructor_id = ?) AS student_count,
        (SELECT COUNT(*) FROM courses c WHERE c.instructor_id = ? AND c.status = 'published') AS course_count,
        COALESCE((SELECT AVG(r.rating) FROM reviews r JOIN courses c ON c.id = r.course_id WHERE c.instructor_id = ? AND r.hidden = 0), 0) AS rating`
    )
    .get(instructorId, instructorId, instructorId) as Row;
  return {
    id: row.id,
    name: row.name,
    headline: row.kyc_headline ?? row.headline ?? null,
    bio: row.kyc_bio ?? row.bio ?? null,
    avatarColor: row.avatar_color ?? "#7c5cff",
    verified: row.kyc_status === "verified",
    expertise: row.expertise ?? null,
    studentCount: Number(stats.student_count ?? 0),
    courseCount: Number(stats.course_count ?? 0),
    rating: Number(stats.rating ?? 0),
  };
}

export function getCourseDetail(idOrSlug: string, by: "id" | "slug" = "slug"): CourseDetail | null {
  const db = getDb();
  const column = by === "id" ? "c.id" : "c.slug";
  const row = db.prepare(`${COURSE_CARD_SELECT} WHERE ${column} = ?`).get(idOrSlug) as Row | undefined;
  if (!row) return null;
  const card = mapCourseCard(row);
  return {
    ...card,
    sections: getSections(card.id),
    quizzes: getQuizzes(card.id),
    instructor: getInstructorPublic(card.instructorId),
  };
}

export function getCourseBySlugOrNull(slug: string): CourseDetail | null {
  return getCourseDetail(slug, "slug");
}

export function getEnrollment(userId: string, courseId: string): Enrollment | null {
  const row = getDb()
    .prepare("SELECT * FROM enrollments WHERE user_id = ? AND course_id = ?")
    .get(userId, courseId) as Row | undefined;
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    courseId: row.course_id,
    orderId: row.order_id ?? null,
    enrolledAt: row.enrolled_at,
    lastLectureId: row.last_lecture_id ?? null,
    completedAt: row.completed_at ?? null,
  };
}

export function getProgressMap(userId: string, courseId: string) {
  const rows = getDb()
    .prepare("SELECT * FROM lecture_progress WHERE user_id = ? AND course_id = ?")
    .all(userId, courseId) as Row[];
  const map = new Map<string, { completed: boolean; positionSeconds: number; updatedAt: string }>();
  for (const r of rows) {
    map.set(r.lecture_id, {
      completed: Boolean(r.completed),
      positionSeconds: r.position_seconds ?? 0,
      updatedAt: r.updated_at,
    });
  }
  return map;
}

export function hasPassedAllQuizzes(userId: string, courseId: string): boolean {
  const db = getDb();
  const quizzes = db.prepare("SELECT id FROM quizzes WHERE course_id = ?").all(courseId) as { id: string }[];
  if (quizzes.length === 0) return true;
  const passed = db
    .prepare("SELECT DISTINCT quiz_id FROM quiz_attempts WHERE user_id = ? AND course_id = ? AND passed = 1")
    .all(userId, courseId) as { quiz_id: string }[];
  const set = new Set(passed.map((p) => p.quiz_id));
  return quizzes.every((q) => set.has(q.id));
}

export function getEnrolledCourses(userId: string): EnrolledCourse[] {
  const db = getDb();
  const enrollments = db
    .prepare("SELECT * FROM enrollments WHERE user_id = ? ORDER BY enrolled_at DESC")
    .all(userId) as Row[];
  const result: EnrolledCourse[] = [];
  for (const e of enrollments) {
    const course = getCourseCardById(e.course_id);
    if (!course) continue;
    const sections = getSections(course.id);
    const lectures = sections.flatMap((s) => s.lectures);
    const progress = getProgressMap(userId, course.id);
    const completed = lectures.filter((l) => progress.get(l.id)?.completed).length;
    const total = lectures.length;
    const nextLecture = lectures.find((l) => !progress.get(l.id)?.completed) ?? lectures[lectures.length - 1] ?? null;
    const cert = db
      .prepare("SELECT id FROM certificates WHERE user_id = ? AND course_id = ?")
      .get(userId, course.id) as { id: string } | undefined;
    result.push({
      ...course,
      enrollmentId: e.id,
      enrolledAt: e.enrolled_at,
      lastLectureId: e.last_lecture_id ?? null,
      completedAt: e.completed_at ?? null,
      completedLectures: completed,
      progressPercent: total === 0 ? 0 : Math.round((completed / total) * 100),
      nextLectureId: nextLecture?.id ?? null,
      hasCertificate: Boolean(cert),
    });
  }
  return result;
}

export function getEnrollmentSummary(userId: string, courseId: string) {
  const course = getCourseCardById(courseId);
  if (!course) return null;
  const enrollment = getEnrollment(userId, courseId);
  const sections = getSections(courseId);
  const lectures = sections.flatMap((s) => s.lectures);
  const progress = getProgressMap(userId, courseId);
  const completed = lectures.filter((l) => progress.get(l.id)?.completed).length;
  const total = lectures.length;
  return {
    course,
    enrollment,
    completed,
    total,
    progressPercent: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}

export function getNotes(userId: string, courseId: string): Note[] {
  const rows = getDb()
    .prepare("SELECT * FROM notes WHERE user_id = ? AND course_id = ? ORDER BY created_at DESC")
    .all(userId, courseId) as Row[];
  return rows.map((r) => ({
    id: r.id,
    userId: r.user_id,
    courseId: r.course_id,
    lectureId: r.lecture_id,
    timestampSeconds: r.timestamp_seconds ?? 0,
    content: r.content,
    createdAt: r.created_at,
  }));
}

function mapReviewBase(r: Row): Review {
  return {
    id: r.id,
    userId: r.user_id,
    courseId: r.course_id,
    rating: r.rating,
    comment: r.comment,
    helpfulCount: r.helpful_count ?? 0,
    flagged: Boolean(r.flagged),
    flagReason: r.flag_reason ?? null,
    hidden: Boolean(r.hidden),
    createdAt: r.created_at,
    updatedAt: r.updated_at ?? r.created_at,
  };
}

export function getReviews(courseId: string, viewerId?: string | null): Review[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT r.*, u.name AS user_name, u.avatar_color AS user_avatar_color
       FROM reviews r JOIN users u ON u.id = r.user_id
       WHERE r.course_id = ? AND r.hidden = 0 ORDER BY r.helpful_count DESC, r.created_at DESC`
    )
    .all(courseId) as Row[];
  const replies = db
    .prepare(
      `SELECT rr.*, u.name AS user_name, u.role AS user_role, u.avatar_color AS user_avatar_color
       FROM review_replies rr JOIN users u ON u.id = rr.user_id
       JOIN reviews r ON r.id = rr.review_id WHERE r.course_id = ? ORDER BY rr.created_at ASC`
    )
    .all(courseId) as Row[];
  const helpful = viewerId
    ? (db.prepare("SELECT review_id FROM review_helpful WHERE user_id = ?").all(viewerId) as { review_id: string }[])
    : [];
  const helpfulSet = new Set(helpful.map((h) => h.review_id));
  return rows.map((r) => {
    const review = mapReviewBase(r);
    review.userName = r.user_name;
    review.userAvatarColor = r.user_avatar_color;
    review.helpfulByMe = helpfulSet.has(r.id);
    review.replies = replies
      .filter((rp) => rp.review_id === r.id)
      .map((rp) => ({
        id: rp.id,
        reviewId: rp.review_id,
        userId: rp.user_id,
        content: rp.content,
        createdAt: rp.created_at,
        userName: rp.user_name,
        userRole: rp.user_role,
        userAvatarColor: rp.user_avatar_color,
      }));
    return review;
  });
}

export function getQuestions(courseId: string): QAQuestion[] {
  const db = getDb();
  const questions = db
    .prepare(
      `SELECT q.*, u.name AS user_name, u.avatar_color AS user_avatar_color, l.title AS lecture_title
       FROM questions q JOIN users u ON u.id = q.user_id
       LEFT JOIN lectures l ON l.id = q.lecture_id
       WHERE q.course_id = ? ORDER BY q.created_at DESC`
    )
    .all(courseId) as Row[];
  const answers = db
    .prepare(
      `SELECT a.*, u.name AS user_name, u.role AS user_role, u.avatar_color AS user_avatar_color
       FROM answers a JOIN users u ON u.id = a.user_id
       JOIN questions q ON q.id = a.question_id WHERE q.course_id = ? ORDER BY a.created_at ASC`
    )
    .all(courseId) as Row[];
  return questions.map((q) => ({
    id: q.id,
    userId: q.user_id,
    courseId: q.course_id,
    lectureId: q.lecture_id ?? null,
    content: q.content,
    createdAt: q.created_at,
    userName: q.user_name,
    userAvatarColor: q.user_avatar_color,
    lectureTitle: q.lecture_title ?? null,
    answers: answers
      .filter((a) => a.question_id === q.id)
      .map(
        (a): Answer => ({
          id: a.id,
          questionId: a.question_id,
          userId: a.user_id,
          content: a.content,
          createdAt: a.created_at,
          userName: a.user_name,
          userRole: a.user_role,
          userAvatarColor: a.user_avatar_color,
        })
      ),
  }));
}

export function getCertificatesByUser(userId: string): Certificate[] {
  const rows = getDb()
    .prepare("SELECT * FROM certificates WHERE user_id = ? ORDER BY issued_at DESC")
    .all(userId) as Row[];
  return rows.map((r) => ({
    id: r.id,
    code: r.code,
    userId: r.user_id,
    courseId: r.course_id,
    studentName: r.student_name,
    courseTitle: r.course_title,
    instructorName: r.instructor_name,
    issuedAt: r.issued_at,
  }));
}

export function getCertificateByCode(code: string): Certificate | null {
  const r = getDb()
    .prepare("SELECT * FROM certificates WHERE UPPER(code) = UPPER(?)")
    .get(code) as Row | undefined;
  if (!r) return null;
  return {
    id: r.id,
    code: r.code,
    userId: r.user_id,
    courseId: r.course_id,
    studentName: r.student_name,
    courseTitle: r.course_title,
    instructorName: r.instructor_name,
    issuedAt: r.issued_at,
  };
}

export function getCertificateById(id: string): Certificate | null {
  const r = getDb().prepare("SELECT * FROM certificates WHERE id = ?").get(id) as Row | undefined;
  if (!r) return null;
  return {
    id: r.id,
    code: r.code,
    userId: r.user_id,
    courseId: r.course_id,
    studentName: r.student_name,
    courseTitle: r.course_title,
    instructorName: r.instructor_name,
    issuedAt: r.issued_at,
  };
}

export function getCertificateByUserAndCourse(userId: string, courseId: string): Certificate | null {
  const r = getDb()
    .prepare("SELECT * FROM certificates WHERE user_id = ? AND course_id = ?")
    .get(userId, courseId) as Row | undefined;
  if (!r) return null;
  return {
    id: r.id,
    code: r.code,
    userId: r.user_id,
    courseId: r.course_id,
    studentName: r.student_name,
    courseTitle: r.course_title,
    instructorName: r.instructor_name,
    issuedAt: r.issued_at,
  };
}

export function getNotifications(userId: string, limit = 20): NotificationItem[] {
  const rows = getDb()
    .prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT ?")
    .all(userId, limit) as Row[];
  return rows.map((r) => ({
    id: r.id,
    userId: r.user_id,
    title: r.title,
    body: r.body,
    link: r.link ?? null,
    icon: r.icon ?? null,
    read: Boolean(r.read),
    createdAt: r.created_at,
  }));
}

export function notify(
  userId: string,
  input: { title: string; body: string; link?: string | null; icon?: string | null }
) {
  const id = `ntf_${crypto.randomUUID().slice(0, 12)}`;
  getDb()
    .prepare(
      `INSERT INTO notifications (id, user_id, title, body, link, icon, read, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 0, ?)`
    )
    .run(id, userId, input.title, input.body, input.link ?? null, input.icon ?? null, new Date().toISOString());
}

export function getOrderById(orderId: string): Order | null {
  const r = getDb().prepare("SELECT * FROM orders WHERE id = ?").get(orderId) as Row | undefined;
  if (!r) return null;
  return {
    id: r.id,
    userId: r.user_id,
    courseId: r.course_id,
    instructorId: r.instructor_id,
    amount: r.amount,
    discount: r.discount,
    couponCode: r.coupon_code ?? null,
    paymentMethod: r.payment_method,
    paymentStatus: r.payment_status,
    platformFee: r.platform_fee,
    instructorShare: r.instructor_share,
    txnRef: r.txn_ref ?? null,
    createdAt: r.created_at,
  };
}

export function getPayoutsByInstructor(instructorId: string): Payout[] {
  const rows = getDb()
    .prepare("SELECT * FROM payouts WHERE instructor_id = ? ORDER BY requested_at DESC")
    .all(instructorId) as Row[];
  return rows.map(mapPayout);
}

function mapPayout(r: Row): Payout {
  return {
    id: r.id,
    instructorId: r.instructor_id,
    amount: r.amount,
    method: r.method,
    accountDetails: r.account_details,
    status: r.status,
    requestedAt: r.requested_at,
    processedAt: r.processed_at ?? null,
    note: r.note ?? null,
    instructorName: r.instructor_name,
    instructorEmail: r.instructor_email ?? undefined,
  };
}

export function getInstructorBalance(instructorId: string) {
  const db = getDb();
  const earned = db
    .prepare("SELECT COALESCE(SUM(instructor_share), 0) AS total FROM orders WHERE instructor_id = ? AND payment_status = 'paid'")
    .get(instructorId) as { total: number };
  const reserved = db
    .prepare(
      "SELECT COALESCE(SUM(amount), 0) AS total FROM payouts WHERE instructor_id = ? AND status IN ('pending','processing','paid')"
    )
    .get(instructorId) as { total: number };
  const paidOut = db
    .prepare("SELECT COALESCE(SUM(amount), 0) AS total FROM payouts WHERE instructor_id = ? AND status = 'paid'")
    .get(instructorId) as { total: number };
  return {
    totalEarned: Number(earned.total),
    reserved: Number(reserved.total),
    paidOut: Number(paidOut.total),
    available: Math.max(0, Number(earned.total) - Number(reserved.total)),
  };
}

export function getInstructorDashboard(instructorId: string) {
  const db = getDb();
  const balance = getInstructorBalance(instructorId);
  const courseStats = db
    .prepare(
      `SELECT
        COUNT(*) AS total_courses,
        SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) AS published_courses,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_courses,
        SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) AS draft_courses
       FROM courses WHERE instructor_id = ?`
    )
    .get(instructorId) as Row;
  const studentStats = db
    .prepare(
      `SELECT COUNT(DISTINCT e.user_id) AS total_students,
        COALESCE(AVG(r.rating), 0) AS avg_rating,
        (SELECT COUNT(*) FROM reviews r JOIN courses c ON c.id = r.course_id WHERE c.instructor_id = ? AND r.flagged = 1 AND r.hidden = 0) AS flagged_reviews
       FROM enrollments e JOIN courses c ON c.id = e.course_id
       LEFT JOIN reviews r ON r.course_id = c.id AND r.hidden = 0
       WHERE c.instructor_id = ?`
    )
    .get(instructorId, instructorId) as Row;
  const orders30 = db
    .prepare(
      `SELECT COUNT(*) AS count, COALESCE(SUM(amount), 0) AS revenue
       FROM orders WHERE instructor_id = ? AND payment_status = 'paid' AND created_at >= ?`
    )
    .get(instructorId, new Date(Date.now() - 30 * 86_400_000).toISOString()) as Row;
  const recentOrders = db
    .prepare(
      `SELECT o.*, u.name AS student_name, c.title AS course_title, c.slug AS course_slug
       FROM orders o JOIN users u ON u.id = o.user_id JOIN courses c ON c.id = o.course_id
       WHERE o.instructor_id = ? ORDER BY o.created_at DESC LIMIT 8`
    )
    .all(instructorId) as Row[];
  const courses = listCourses({ instructorId });
  const questions = db
    .prepare(
      `SELECT q.*, u.name AS user_name, c.title AS course_title, c.slug AS course_slug,
        (SELECT COUNT(*) FROM answers a WHERE a.question_id = q.id) AS answer_count
       FROM questions q JOIN users u ON u.id = q.user_id JOIN courses c ON c.id = q.course_id
       WHERE c.instructor_id = ? ORDER BY q.created_at DESC LIMIT 12`
    )
    .all(instructorId) as Row[];
  const monthly = db
    .prepare(
      `SELECT strftime('%Y-%m', created_at) AS month, COUNT(*) AS orders, COALESCE(SUM(amount), 0) AS revenue, COALESCE(SUM(instructor_share), 0) AS share
       FROM orders WHERE instructor_id = ? AND payment_status = 'paid' AND created_at >= ?
       GROUP BY month ORDER BY month ASC`
    )
    .all(instructorId, new Date(Date.now() - 183 * 86_400_000).toISOString()) as Row[];
  return {
    balance,
    totals: {
      totalCourses: Number(courseStats.total_courses ?? 0),
      publishedCourses: Number(courseStats.published_courses ?? 0),
      pendingCourses: Number(courseStats.pending_courses ?? 0),
      draftCourses: Number(courseStats.draft_courses ?? 0),
      totalStudents: Number(studentStats.total_students ?? 0),
      avgRating: Number(studentStats.avg_rating ?? 0),
      flaggedReviews: Number(studentStats.flagged_reviews ?? 0),
      orders30d: Number(orders30.count ?? 0),
      revenue30d: Number(orders30.revenue ?? 0),
    },
    recentOrders,
    courses,
    questions,
    monthly,
  };
}

export function getAdminOverview() {
  const db = getDb();
  const totals = db
    .prepare(
      `SELECT
        (SELECT COALESCE(SUM(amount), 0) FROM orders WHERE payment_status = 'paid') AS gross_revenue,
        (SELECT COALESCE(SUM(platform_fee), 0) FROM orders WHERE payment_status = 'paid') AS platform_revenue,
        (SELECT COUNT(*) FROM users WHERE role = 'student') AS students,
        (SELECT COUNT(*) FROM users WHERE role = 'instructor') AS instructors,
        (SELECT COUNT(*) FROM courses WHERE status = 'published') AS published_courses,
        (SELECT COUNT(*) FROM courses WHERE status = 'pending') AS pending_courses,
        (SELECT COUNT(*) FROM instructor_profiles WHERE status = 'pending') AS pending_kyc,
        (SELECT COUNT(*) FROM payouts WHERE status IN ('pending','processing')) AS pending_payouts,
        (SELECT COALESCE(SUM(amount), 0) FROM payouts WHERE status IN ('pending','processing')) AS pending_payout_amount,
        (SELECT COUNT(*) FROM orders WHERE payment_status = 'paid') AS orders,
        (SELECT COUNT(*) FROM certificates) AS certificates,
        (SELECT COUNT(*) FROM reviews WHERE flagged = 1 AND hidden = 0) AS flagged_reviews`
    )
    .get() as Row;
  const monthly = db
    .prepare(
      `SELECT strftime('%Y-%m', created_at) AS month, COUNT(*) AS orders, COALESCE(SUM(amount), 0) AS revenue, COALESCE(SUM(platform_fee), 0) AS platform
       FROM orders WHERE payment_status = 'paid' AND created_at >= ?
       GROUP BY month ORDER BY month ASC`
    )
    .all(new Date(Date.now() - 190 * 86_400_000).toISOString()) as Row[];
  const topCourses = listCourses({ status: "published", sort: "popular" }).slice(0, 5);
  const recentOrders = db
    .prepare(
      `SELECT o.*, u.name AS student_name, c.title AS course_title, i.name AS instructor_name
       FROM orders o JOIN users u ON u.id = o.user_id JOIN courses c ON c.id = o.course_id
       JOIN users i ON i.id = o.instructor_id ORDER BY o.created_at DESC LIMIT 8`
    )
    .all() as Row[];
  const recentStudents = db
    .prepare("SELECT * FROM users WHERE role = 'student' ORDER BY created_at DESC LIMIT 5")
    .all() as Row[];
  return {
    totals: {
      grossRevenue: Number(totals.gross_revenue ?? 0),
      platformRevenue: Number(totals.platform_revenue ?? 0),
      students: Number(totals.students ?? 0),
      instructors: Number(totals.instructors ?? 0),
      publishedCourses: Number(totals.published_courses ?? 0),
      pendingCourses: Number(totals.pending_courses ?? 0),
      pendingKyc: Number(totals.pending_kyc ?? 0),
      pendingPayouts: Number(totals.pending_payouts ?? 0),
      pendingPayoutAmount: Number(totals.pending_payout_amount ?? 0),
      orders: Number(totals.orders ?? 0),
      certificates: Number(totals.certificates ?? 0),
      flaggedReviews: Number(totals.flagged_reviews ?? 0),
    },
    monthly,
    topCourses,
    recentOrders,
    recentStudents: recentStudents.map(mapUser),
  };
}

export function getAdminKycList() {
  const rows = getDb()
    .prepare(
      `SELECT ip.*, u.name, u.email, u.avatar_color, u.headline AS user_headline
       FROM instructor_profiles ip JOIN users u ON u.id = ip.user_id
       WHERE ip.status != 'not_started' ORDER BY CASE ip.status WHEN 'pending' THEN 0 WHEN 'rejected' THEN 1 ELSE 2 END, ip.submitted_at DESC`
    )
    .all() as Row[];
  return rows.map((r) => ({
    ...mapProfile(r),
    userName: r.name as string,
    userEmail: r.email as string,
    userAvatarColor: r.avatar_color as string,
  }));
}

export function getAdminCourses() {
  return listCourses({}).sort((a, b) => {
    const rank: Record<string, number> = { pending: 0, published: 1, draft: 2, rejected: 3, archived: 4 };
    return (rank[a.status] ?? 9) - (rank[b.status] ?? 9);
  });
}

export function getAdminReviews() {
  const rows = getDb()
    .prepare(
      `SELECT r.*, u.name AS user_name, u.email AS user_email, u.avatar_color AS user_avatar_color,
        c.title AS course_title, c.slug AS course_slug, c.instructor_id AS instructor_id
       FROM reviews r JOIN users u ON u.id = r.user_id JOIN courses c ON c.id = r.course_id
       ORDER BY r.flagged DESC, r.hidden ASC, r.created_at DESC`
    )
    .all() as Row[];
  return rows.map((r) => ({
    ...mapReviewBase(r),
    userName: r.user_name as string,
    userEmail: r.user_email as string,
    userAvatarColor: r.user_avatar_color as string,
    courseTitle: r.course_title as string,
    courseSlug: r.course_slug as string,
  }));
}

export function getAdminPayouts(): Payout[] {
  const rows = getDb()
    .prepare(
      `SELECT p.*, u.name AS instructor_name, u.email AS instructor_email
       FROM payouts p JOIN users u ON u.id = p.instructor_id
       ORDER BY CASE p.status WHEN 'pending' THEN 0 WHEN 'processing' THEN 1 ELSE 2 END, p.requested_at DESC`
    )
    .all() as Row[];
  return rows.map(mapPayout);
}

export function getSetting(key: string, fallback = ""): string {
  const row = getDb().prepare("SELECT value FROM settings WHERE key = ?").get(key) as { value: string } | undefined;
  return row?.value ?? fallback;
}

export function getCommissionPercent(): number {
  const value = Number(getSetting("commission_percent", "20"));
  return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 20;
}

export function touchStreakAndXp(userId: string, xpDelta: number) {
  const db = getDb();
  const user = db.prepare("SELECT streak, last_active, xp FROM users WHERE id = ?").get(userId) as
    | { streak: number; last_active: string | null; xp: number }
    | undefined;
  if (!user) return;
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  let streak = user.streak;
  if (user.last_active !== today) {
    streak = user.last_active === yesterday ? user.streak + 1 : 1;
  }
  db.prepare("UPDATE users SET streak = ?, last_active = ?, xp = xp + ? WHERE id = ?").run(
    streak,
    today,
    Math.max(0, Math.round(xpDelta)),
    userId
  );
}
