export const CATEGORIES = [
  {
    slug: "web-development",
    name: "Web Development",
    icon: "Code2",
    emoji: "⚡",
    blurb: "React, Node, full-stack projects",
    gradient: "from-[#c8ff3d] via-[#6ee7b7] to-[#0ea5e9]",
    colors: ["#c8ff3d", "#6ee7b7", "#0ea5e9"],
    ink: "#0b1a0f",
  },
  {
    slug: "data-ai",
    name: "Data & AI",
    icon: "BrainCircuit",
    emoji: "🧠",
    blurb: "Python, ML, analytics, LLMs",
    gradient: "from-[#7c5cff] via-[#c084fc] to-[#f472b6]",
    colors: ["#7c5cff", "#c084fc", "#f472b6"],
    ink: "#ffffff",
  },
  {
    slug: "design",
    name: "Design & Creative",
    icon: "PenTool",
    emoji: "🎨",
    blurb: "Figma, UI/UX, content, editing",
    gradient: "from-[#ff8a5b] via-[#ffb86b] to-[#ffe66d]",
    colors: ["#ff8a5b", "#ffb86b", "#ffe66d"],
    ink: "#2a1206",
  },
  {
    slug: "marketing",
    name: "Marketing",
    icon: "Megaphone",
    emoji: "📈",
    blurb: "Paid ads, SEO, funnels, growth",
    gradient: "from-[#22d3ee] via-[#38bdf8] to-[#818cf8]",
    colors: ["#22d3ee", "#38bdf8", "#818cf8"],
    ink: "#06202a",
  },
  {
    slug: "freelancing",
    name: "Freelancing",
    icon: "Briefcase",
    emoji: "💼",
    blurb: "Clients, proposals, global income",
    gradient: "from-[#fde047] via-[#fbbf24] to-[#fb923c]",
    colors: ["#fde047", "#fbbf24", "#fb923c"],
    ink: "#2a1a00",
  },
  {
    slug: "cybersecurity",
    name: "Cybersecurity",
    icon: "ShieldCheck",
    emoji: "🛡️",
    blurb: "Defend systems, networks, people",
    gradient: "from-[#34d399] via-[#10b981] to-[#0f766e]",
    colors: ["#34d399", "#10b981", "#0f766e"],
    ink: "#022c22",
  },
  {
    slug: "mobile-dev",
    name: "Mobile Development",
    icon: "Smartphone",
    emoji: "📱",
    blurb: "Flutter, cross-platform apps",
    gradient: "from-[#60a5fa] via-[#818cf8] to-[#a78bfa]",
    colors: ["#60a5fa", "#818cf8", "#a78bfa"],
    ink: "#071233",
  },
  {
    slug: "career-skills",
    name: "Career Skills",
    icon: "Sparkles",
    emoji: "🚀",
    blurb: "Communication, interviews, growth",
    gradient: "from-[#fb7185] via-[#f472b6] to-[#c084fc]",
    colors: ["#fb7185", "#f472b6", "#c084fc"],
    ink: "#3b0718",
  },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export const CAREER_PATHS = [
  { slug: "web-developer", name: "Web Developer", emoji: "💻" },
  { slug: "data-analyst", name: "Data Analyst", emoji: "📊" },
  { slug: "ai-engineer", name: "AI Engineer", emoji: "🤖" },
  { slug: "product-designer", name: "Product Designer", emoji: "✨" },
  { slug: "digital-marketer", name: "Digital Marketer", emoji: "📣" },
  { slug: "freelancer", name: "Freelancer", emoji: "🌍" },
  { slug: "mobile-developer", name: "Mobile Developer", emoji: "📱" },
  { slug: "cybersecurity-analyst", name: "Cybersecurity Analyst", emoji: "🛡️" },
  { slug: "career-starter", name: "Career Starter", emoji: "🎯" },
] as const;

export const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"] as const;
export const LANGUAGES = ["English", "Urdu", "Urdu + English"] as const;

export const PAYMENT_METHODS = [
  { id: "jazzcash", name: "JazzCash", emoji: "📱", hint: "Mobile wallet" },
  { id: "easypaisa", name: "EasyPaisa", emoji: "💚", hint: "Mobile wallet" },
  { id: "card", name: "Debit / Credit Card", emoji: "💳", hint: "Visa · Mastercard" },
] as const;

export function getCategory(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug) ?? CATEGORIES[0];
}

export function getCareerPath(slug: string) {
  return CAREER_PATHS.find((p) => p.slug === slug);
}

export function formatPKR(amount: number) {
  return `Rs ${Math.round(amount).toLocaleString("en-PK")}`;
}

export function formatDuration(totalSeconds: number) {
  if (!totalSeconds) return "0 min";
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.round((totalSeconds % 3600) / 60);
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${Math.max(1, minutes)} min`;
}

export function formatClock(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("");
}

export function timeAgo(dateString: string) {
  const diff = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

export function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export const AVATAR_COLORS = [
  "#c8ff3d",
  "#7c5cff",
  "#ff8a5b",
  "#22d3ee",
  "#f472b6",
  "#fbbf24",
  "#34d399",
  "#818cf8",
];

export function levelFromXp(xp: number) {
  return Math.max(1, Math.floor(xp / 500) + 1);
}

export function levelProgress(xp: number) {
  return Math.round(((xp % 500) / 500) * 100);
}
