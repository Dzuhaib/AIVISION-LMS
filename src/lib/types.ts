export type Role = "student" | "instructor" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarColor: string;
  headline: string | null;
  bio: string | null;
  xp: number;
  streak: number;
  lastActive: string | null;
  createdAt: string;
}

export interface InstructorProfile {
  userId: string;
  status: "not_started" | "pending" | "verified" | "rejected";
  headline: string | null;
  expertise: string | null;
  bio: string | null;
  cnicUrl: string | null;
  degreeUrl: string | null;
  portfolioUrl: string | null;
  rejectionReason: string | null;
  submittedAt: string | null;
  verifiedAt: string | null;
}

export interface LectureResource {
  title: string;
  url: string;
  type?: string;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  difficulty: string;
  language: string;
  price: number;
  originalPrice: number | null;
  thumbnail: string | null;
  promoVideoUrl: string | null;
  promoReelUrl: string | null;
  careerTags: string[];
  skillTags: string[];
  whatYouWillLearn: string[];
  requirements: string[];
  status: "draft" | "pending" | "published" | "rejected" | "archived";
  rejectionReason: string | null;
  featured: boolean;
  instructorId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CourseCardData extends Course {
  instructorName: string;
  instructorVerified: boolean;
  rating: number;
  reviewCount: number;
  studentCount: number;
  lectureCount: number;
  durationSeconds: number;
  quizCount: number;
}

export interface Section {
  id: string;
  courseId: string;
  title: string;
  position: number;
  lectures: Lecture[];
}

export interface Lecture {
  id: string;
  sectionId: string;
  courseId: string;
  title: string;
  description: string;
  videoUrl: string;
  durationSeconds: number;
  position: number;
  isPreview: boolean;
  resources: LectureResource[];
}

export interface QuizQuestion {
  id: string;
  quizId: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  position: number;
}

export interface Quiz {
  id: string;
  courseId: string;
  title: string;
  passScore: number;
  position: number;
  questions: QuizQuestion[];
}

export interface Coupon {
  id: string;
  courseId: string;
  code: string;
  discountType: "percent" | "fixed";
  value: number;
  maxUses: number;
  usedCount: number;
  active: boolean;
  expiresAt: string | null;
}

export interface CourseDetail extends CourseCardData {
  sections: Section[];
  quizzes: Quiz[];
  instructor: {
    id: string;
    name: string;
    headline: string | null;
    bio: string | null;
    avatarColor: string;
    verified: boolean;
    expertise: string | null;
    studentCount: number;
    courseCount: number;
    rating: number;
  };
}

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  orderId: string | null;
  enrolledAt: string;
  lastLectureId: string | null;
  completedAt: string | null;
}

export interface Order {
  id: string;
  userId: string;
  courseId: string;
  instructorId: string;
  amount: number;
  discount: number;
  couponCode: string | null;
  paymentMethod: string;
  paymentStatus: string;
  platformFee: number;
  instructorShare: number;
  txnRef: string | null;
  createdAt: string;
}

export interface Review {
  id: string;
  userId: string;
  courseId: string;
  rating: number;
  comment: string;
  helpfulCount: number;
  flagged: boolean;
  flagReason: string | null;
  hidden: boolean;
  createdAt: string;
  updatedAt: string;
  userName?: string;
  userAvatarColor?: string;
  helpfulByMe?: boolean;
  replies?: ReviewReply[];
}

export interface ReviewReply {
  id: string;
  reviewId: string;
  userId: string;
  content: string;
  createdAt: string;
  userName?: string;
  userRole?: Role;
  userAvatarColor?: string;
}

export interface Answer {
  id: string;
  questionId: string;
  userId: string;
  content: string;
  createdAt: string;
  userName?: string;
  userRole?: Role;
  userAvatarColor?: string;
}

export interface QAQuestion {
  id: string;
  userId: string;
  courseId: string;
  lectureId: string | null;
  content: string;
  createdAt: string;
  userName?: string;
  userAvatarColor?: string;
  lectureTitle?: string | null;
  answers: Answer[];
}

export interface Certificate {
  id: string;
  code: string;
  userId: string;
  courseId: string;
  studentName: string;
  courseTitle: string;
  instructorName: string;
  issuedAt: string;
}

export interface Payout {
  id: string;
  instructorId: string;
  amount: number;
  method: string;
  accountDetails: string;
  status: "pending" | "processing" | "paid" | "rejected";
  requestedAt: string;
  processedAt: string | null;
  note: string | null;
  instructorName?: string;
  instructorEmail?: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  body: string;
  link: string | null;
  icon: string | null;
  read: boolean;
  createdAt: string;
}

export interface Note {
  id: string;
  userId: string;
  courseId: string;
  lectureId: string;
  timestampSeconds: number;
  content: string;
  createdAt: string;
}

export interface ProgressRow {
  lectureId: string;
  completed: boolean;
  positionSeconds: number;
  updatedAt: string;
}

export interface EnrolledCourse extends CourseCardData {
  enrollmentId: string;
  enrolledAt: string;
  lastLectureId: string | null;
  completedAt: string | null;
  completedLectures: number;
  progressPercent: number;
  nextLectureId: string | null;
  hasCertificate: boolean;
}
