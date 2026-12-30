import type Database from "better-sqlite3";
import bcrypt from "bcryptjs";

type DB = Database.Database;

const DAY = 86_400_000;
const HLS_STREAM = "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8";

function iso(daysAgo = 0, hoursAgo = 0) {
  return new Date(Date.now() - daysAgo * DAY - hoursAgo * 3_600_000).toISOString();
}

function ago(days: number, hours = 0) {
  return iso(days, hours);
}

type LectureSeed = {
  title: string;
  duration: number;
  preview?: boolean;
  description?: string;
};

type ModuleSeed = {
  title: string;
  lectures: LectureSeed[];
};

type QuizSeed = {
  title?: string;
  passScore?: number;
  questions: {
    q: string;
    options: string[];
    correct: number;
    explanation: string;
  }[];
};

type CouponSeed = {
  code: string;
  type: "percent" | "fixed";
  value: number;
  maxUses?: number;
};

type CourseSeed = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  difficulty: string;
  language: string;
  price: number;
  originalPrice: number;
  instructorId: string;
  careerTags: string[];
  skillTags: string[];
  learn: string[];
  requirements: string[];
  modules: ModuleSeed[];
  quiz: QuizSeed;
  coupons?: CouponSeed[];
  featured?: boolean;
  status?: "draft" | "pending" | "published" | "rejected";
  promo: string;
  reel: string;
  createdAtDaysAgo: number;
  rejectionReason?: string;
};

const MP4 = {
  blazes: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  escapes: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  fun: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
  joyrides: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
  meltdowns: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
  bunny: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  sintel: "https://storage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
  elephants: "https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
};

const COURSES: CourseSeed[] = [
  {
    id: "c_webdev",
    slug: "full-stack-web-development-bootcamp",
    title: "Full-Stack Web Development Bootcamp",
    subtitle: "Go from zero to job-ready with React, Node.js, and PostgreSQL.",
    description:
      "A fast, project-first bootcamp that teaches you how real products are built. You'll master modern HTML, CSS, JavaScript, React and backend APIs, then ship a full-stack portfolio project that hiring managers actually care about. Every module ends with a practical build so you learn by doing, not just watching.",
    category: "web-development",
    difficulty: "Beginner",
    language: "English",
    price: 4999,
    originalPrice: 14999,
    instructorId: "u_instructor",
    careerTags: ["web-developer", "freelancer"],
    skillTags: ["html", "css", "javascript", "react", "nodejs", "postgresql"],
    learn: [
      "Build responsive interfaces with modern HTML, CSS and JavaScript",
      "Create reusable React apps with hooks, routing and real APIs",
      "Design REST APIs with Node.js, Express and authentication",
      "Model data and write queries in PostgreSQL",
      "Deploy a full-stack project and present it in interviews",
    ],
    requirements: ["A laptop with internet access", "No prior coding experience needed"],
    featured: true,
    promo: MP4.blazes,
    reel: MP4.blazes,
    createdAtDaysAgo: 150,
    modules: [
      {
        title: "Foundations That Actually Stick",
        lectures: [
          { title: "How the Web Works", duration: 620, preview: true, description: "Understand browsers, servers, DNS and HTTP in plain English." },
          { title: "HTML Semantic Structure", duration: 780, description: "Build accessible page skeletons that search engines and screen readers love." },
          { title: "CSS Layouts with Flexbox & Grid", duration: 960, preview: true, description: "Create responsive layouts without fighting your CSS." },
        ],
      },
      {
        title: "JavaScript Essentials",
        lectures: [
          { title: "Variables, Functions & Scope", duration: 820 },
          { title: "Arrays, Objects & Modern ES6+", duration: 930 },
          { title: "DOM Events & Interactivity", duration: 870 },
          { title: "Fetch & Working With APIs", duration: 1020 },
        ],
      },
      {
        title: "React From First Principles",
        lectures: [
          { title: "Components & Props", duration: 760 },
          { title: "State, Effects & Hooks", duration: 1080 },
          { title: "Building a Real Dashboard UI", duration: 1260 },
        ],
      },
      {
        title: "Backend With Node & Express",
        lectures: [
          { title: "REST APIs & Express Routing", duration: 980 },
          { title: "Auth With Sessions & JWTs", duration: 1040 },
          { title: "Connecting PostgreSQL", duration: 1120 },
        ],
      },
      {
        title: "Ship It Like a Pro",
        lectures: [
          { title: "Git, GitHub & Code Reviews", duration: 760 },
          { title: "Deploying Full-Stack Apps", duration: 890 },
          { title: "Portfolio, Interviews & First Client", duration: 920 },
        ],
      },
    ],
    quiz: {
      title: "Full-Stack Final Quiz",
      passScore: 70,
      questions: [
        {
          q: "Which HTML element best describes a self-contained piece of content?",
          options: ["<article>", "<div>", "<span>", "<br>"],
          correct: 0,
          explanation: "The <article> element represents a self-contained composition that could stand alone.",
        },
        {
          q: "What does useState return in React?",
          options: ["Only the current state value", "The state value and a setter function", "A DOM node", "A CSS class name"],
          correct: 1,
          explanation: "useState returns a pair: the current state and a function that updates it.",
        },
        {
          q: "Which HTTP method is typically used to create a new resource?",
          options: ["GET", "POST", "DELETE", "HEAD"],
          correct: 1,
          explanation: "POST sends data to the server to create a new resource.",
        },
        {
          q: "In SQL, which clause filters rows before grouping?",
          options: ["ORDER BY", "WHERE", "HAVING", "LIMIT"],
          correct: 1,
          explanation: "WHERE filters individual rows before GROUP BY runs; HAVING filters groups.",
        },
        {
          q: "What is the main purpose of a REST API?",
          options: [
            "To style web pages",
            "To store CSS variables",
            "To let clients and servers communicate over standard HTTP methods",
            "To replace the browser",
          ],
          correct: 2,
          explanation: "REST APIs expose resources that clients manipulate using standard HTTP verbs.",
        },
      ],
    },
    coupons: [
      { code: "LAUNCH20", type: "percent", value: 20, maxUses: 200 },
      { code: "SAVE1000", type: "fixed", value: 1000, maxUses: 50 },
    ],
  },
  {
    id: "c_python",
    slug: "python-for-ai-and-data-science",
    title: "Python for AI & Data Science",
    subtitle: "Analyze real data, build ML models, and launch your AI career.",
    description:
      "Start from the absolute basics of Python and progress to cleaning messy datasets, finding insights and training your first machine learning models. This course is designed for career switchers and students who want practical, portfolio-ready AI skills without a computer science degree.",
    category: "data-ai",
    difficulty: "Beginner",
    language: "English",
    price: 5999,
    originalPrice: 17999,
    instructorId: "u_zara",
    careerTags: ["data-analyst", "ai-engineer", "freelancer"],
    skillTags: ["python", "pandas", "numpy", "machine-learning", "data-analysis"],
    learn: [
      "Write clean Python for data analysis and automation",
      "Clean, merge and explore real datasets with Pandas",
      "Create visual stories with Matplotlib and Seaborn",
      "Train and evaluate your first ML models",
      "Publish a capstone project that proves your skills",
    ],
    requirements: ["A laptop with internet access", "Basic school-level math"],
    featured: true,
    promo: MP4.escapes,
    reel: MP4.escapes,
    createdAtDaysAgo: 130,
    modules: [
      {
        title: "Python Kickstart",
        lectures: [
          { title: "Setup & Your First Script", duration: 540, preview: true },
          { title: "Data Types & Control Flow", duration: 820 },
          { title: "Functions, Loops & Comprehensions", duration: 900 },
        ],
      },
      {
        title: "Working With Real Data",
        lectures: [
          { title: "NumPy Arrays", duration: 760 },
          { title: "Pandas DataFrames", duration: 1050, preview: true },
          { title: "Cleaning Messy Datasets", duration: 990 },
        ],
      },
      {
        title: "Data Stories",
        lectures: [
          { title: "Matplotlib & Seaborn", duration: 880 },
          { title: "Exploratory Data Analysis", duration: 960 },
          { title: "Dashboard Project", duration: 1180 },
        ],
      },
      {
        title: "Intro to Machine Learning",
        lectures: [
          { title: "Train/Test Split", duration: 640 },
          { title: "Regression & Classification", duration: 1120 },
          { title: "Model Evaluation", duration: 860 },
        ],
      },
      {
        title: "AI Career Launchpad",
        lectures: [
          { title: "Prompt Engineering for Data Work", duration: 720 },
          { title: "Capstone: Predict Student Outcomes", duration: 1340 },
          { title: "Portfolio & Next Steps", duration: 640 },
        ],
      },
    ],
    quiz: {
      title: "Python & Data Final Quiz",
      passScore: 70,
      questions: [
        {
          q: "Which Pandas structure is two-dimensional?",
          options: ["Series", "DataFrame", "Index", "Scalar"],
          correct: 1,
          explanation: "A DataFrame is a two-dimensional labeled data structure with rows and columns.",
        },
        {
          q: "What does len([1, 2, 3]) return?",
          options: ["2", "3", "6", "An error"],
          correct: 1,
          explanation: "len() returns the number of items in the list, which is 3.",
        },
        {
          q: "Which library is the go-to for fast numerical arrays in Python?",
          options: ["NumPy", "Requests", "BeautifulSoup", "Tkinter"],
          correct: 0,
          explanation: "NumPy provides the ndarray and vectorized operations for numerical computing.",
        },
        {
          q: "What is overfitting?",
          options: [
            "The model is too simple to learn anything",
            "The model memorizes training data and performs poorly on new data",
            "The dataset is too large",
            "The model trains too quickly",
          ],
          correct: 1,
          explanation: "Overfitting happens when a model learns noise in the training data instead of general patterns.",
        },
        {
          q: "Why do we split data into train and test sets?",
          options: [
            "To make training slower",
            "To evaluate performance on unseen data",
            "To reduce file size",
            "To avoid using Pandas",
          ],
          correct: 1,
          explanation: "A held-out test set estimates how well the model generalizes to new data.",
        },
      ],
    },
    coupons: [{ code: "AI30", type: "percent", value: 30, maxUses: 100 }],
  },
  {
    id: "c_uiux",
    slug: "ui-ux-design-with-figma",
    title: "UI/UX Design with Figma",
    subtitle: "Design products people love — and build a portfolio that gets clients.",
    description:
      "Learn the complete product design workflow in Figma: research, wireframes, design systems, high-fidelity UI and clickable prototypes. You'll redesign a real mobile app and a SaaS landing page, then package everything into a case study that wins interviews and freelance work.",
    category: "design",
    difficulty: "Beginner",
    language: "English",
    price: 3499,
    originalPrice: 9999,
    instructorId: "u_mahnoor",
    careerTags: ["product-designer", "freelancer"],
    skillTags: ["figma", "ui-design", "ux-research", "prototyping", "design-systems"],
    learn: [
      "Apply design thinking to real product problems",
      "Master Figma auto layout, components and variables",
      "Run user interviews and turn insights into wireframes",
      "Design accessible, conversion-focused interfaces",
      "Package your work into a client-winning case study",
    ],
    requirements: ["A laptop with Figma (free account is enough)", "Curiosity about how products work"],
    featured: true,
    promo: MP4.fun,
    reel: MP4.fun,
    createdAtDaysAgo: 120,
    modules: [
      {
        title: "Think Like a Designer",
        lectures: [
          { title: "Design Thinking Crash Course", duration: 580, preview: true },
          { title: "Visual Hierarchy & Typography", duration: 840 },
          { title: "Color, Contrast & Accessibility", duration: 760 },
        ],
      },
      {
        title: "Figma Zero to Fluent",
        lectures: [
          { title: "Frames, Auto Layout & Components", duration: 1120, preview: true },
          { title: "Design Systems That Scale", duration: 980 },
          { title: "Prototyping & Smart Animate", duration: 940 },
        ],
      },
      {
        title: "Research & Strategy",
        lectures: [
          { title: "User Interviews", duration: 720 },
          { title: "Journey Maps & Personas", duration: 800 },
          { title: "Information Architecture", duration: 700 },
        ],
      },
      {
        title: "Design Real Products",
        lectures: [
          { title: "Mobile App Redesign", duration: 1260 },
          { title: "SaaS Landing Page That Converts", duration: 1100 },
          { title: "Handoff to Developers", duration: 760 },
        ],
      },
      {
        title: "Build Your Design Career",
        lectures: [
          { title: "Case Study That Gets Replies", duration: 880 },
          { title: "Portfolio Review", duration: 680 },
          { title: "Freelance Pricing & Clients", duration: 820 },
        ],
      },
    ],
    quiz: {
      title: "UI/UX Final Quiz",
      passScore: 70,
      questions: [
        {
          q: "What does Figma's Auto Layout help you build?",
          options: [
            "Animations only",
            "Responsive components that adapt to content",
            "Database tables",
            "Hand-drawn illustrations",
          ],
          correct: 1,
          explanation: "Auto Layout makes frames and components grow, shrink and reflow with their content.",
        },
        {
          q: "What is the WCAG AA minimum contrast ratio for normal text?",
          options: ["1.5:1", "2:1", "3:1", "4.5:1"],
          correct: 3,
          explanation: "WCAG AA requires at least 4.5:1 contrast for normal-sized text.",
        },
        {
          q: "Which stage comes first in the design thinking process?",
          options: ["Prototype", "Empathize", "Ideate", "Test"],
          correct: 1,
          explanation: "Design thinking starts with empathizing with users to understand their real needs.",
        },
        {
          q: "What is a design system?",
          options: [
            "A single finished screen",
            "A collection of reusable components, styles and guidelines",
            "A type of user interview",
            "A paid Figma plugin",
          ],
          correct: 1,
          explanation: "Design systems keep product teams consistent and fast with shared building blocks.",
        },
        {
          q: "What should a strong UX case study include?",
          options: [
            "Only final mockups",
            "Problem, process, key decisions and outcomes",
            "A list of fonts only",
            "Your personal salary expectations",
          ],
          correct: 1,
          explanation: "Hiring managers want to see how you think, not just the final visuals.",
        },
      ],
    },
    coupons: [{ code: "DESIGN15", type: "percent", value: 15, maxUses: 100 }],
  },
  {
    id: "c_marketing",
    slug: "performance-digital-marketing-2026",
    title: "Performance Digital Marketing 2026",
    subtitle: "Run profitable ads on Meta, Google and TikTok — with real numbers.",
    description:
      "A no-fluff performance marketing course built around live campaign logic. You'll learn offer positioning, tracking, creative testing and scaling across Meta, Google and TikTok, then wrap it up with a client-ready reporting dashboard and audit framework.",
    category: "marketing",
    difficulty: "Intermediate",
    language: "English",
    price: 2999,
    originalPrice: 8999,
    instructorId: "u_usman",
    careerTags: ["digital-marketer", "freelancer"],
    skillTags: ["meta-ads", "google-ads", "seo", "analytics", "copywriting"],
    learn: [
      "Build full-funnel campaigns tied to business metrics",
      "Set up pixel, conversions API and reliable tracking",
      "Test creatives systematically and scale winners",
      "Run Google Search, YouTube and TikTok ad campaigns",
      "Report results with a client-ready dashboard",
    ],
    requirements: ["Basic familiarity with social media ads is helpful", "No prior agency experience needed"],
    featured: true,
    promo: MP4.joyrides,
    reel: MP4.joyrides,
    createdAtDaysAgo: 105,
    modules: [
      {
        title: "Marketing That Moves Numbers",
        lectures: [
          { title: "Full-Funnel Framework", duration: 660, preview: true },
          { title: "ICP & Offer Positioning", duration: 820 },
          { title: "Metrics That Matter", duration: 740 },
        ],
      },
      {
        title: "Meta Ads Mastery",
        lectures: [
          { title: "Pixel, CAPI & Tracking", duration: 960, preview: true },
          { title: "Creative Testing Engine", duration: 1020 },
          { title: "Scaling Winners", duration: 880 },
        ],
      },
      {
        title: "Google & TikTok Ads",
        lectures: [
          { title: "Search Intent Domains", duration: 900 },
          { title: "YouTube Shorts Ads", duration: 780 },
          { title: "TikTok Creative That Converts", duration: 840 },
        ],
      },
      {
        title: "Content & SEO Engine",
        lectures: [
          { title: "Keyword Clusters", duration: 720 },
          { title: "Short-Form Video Funnel", duration: 860 },
          { title: "Email & WhatsApp Automation", duration: 800 },
        ],
      },
      {
        title: "Client Work & Reporting",
        lectures: [
          { title: "Looker Studio Dashboard", duration: 940 },
          { title: "Audits & Proposals", duration: 820 },
          { title: "Final Campaign Build", duration: 1200 },
        ],
      },
    ],
    quiz: {
      title: "Performance Marketing Quiz",
      passScore: 70,
      questions: [
        {
          q: "What does CAC stand for?",
          options: ["Content Authority Cycle", "Customer Acquisition Cost", "Click Attribution Count", "Creative Ad Copy"],
          correct: 1,
          explanation: "CAC is the average cost to acquire one paying customer.",
        },
        {
          q: "Which metric best indicates that an ad's message resonates?",
          options: ["Impressions", "Reach", "Click-through rate", "Frequency"],
          correct: 2,
          explanation: "CTR shows how many people saw the ad and chose to act on it.",
        },
        {
          q: "What is retargeting?",
          options: [
            "Showing ads to people who previously interacted with your brand",
            "Targeting a brand-new country",
            "Changing the ad account currency",
            "Deleting underperforming ads",
          ],
          correct: 0,
          explanation: "Retargeting reconnects with warm audiences who already know your brand.",
        },
        {
          q: "A lookalike audience is built from what?",
          options: ["Random phone numbers", "People similar to your existing customers or visitors", "Your competitor's employees", "Only email subscribers"],
          correct: 1,
          explanation: "Lookalike audiences use signals from your best existing audiences to find similar people.",
        },
        {
          q: "What should you confirm before aggressively increasing ad budget?",
          options: [
            "That a creative is getting likes",
            "That unit economics and conversion tracking are healthy",
            "That the ad has run for one hour",
            "That your competitor increased spend",
          ],
          correct: 1,
          explanation: "Scaling only works when your tracking is accurate and the unit economics are profitable.",
        },
      ],
    },
    coupons: [{ code: "GROW25", type: "percent", value: 25, maxUses: 120 }],
  },
  {
    id: "c_freelancing",
    slug: "freelancing-on-upwork-and-fiverr",
    title: "Freelancing on Upwork & Fiverr",
    subtitle: "Land your first international client and earn your first $1,000.",
    description:
      "A practical, Pakistan-friendly guide to building a freelancing business from scratch. You'll choose a profitable niche, build profiles that rank, write proposals that get replies, deliver projects smoothly and get paid without headaches.",
    category: "freelancing",
    difficulty: "Beginner",
    language: "English",
    price: 0,
    originalPrice: 4999,
    instructorId: "u_instructor",
    careerTags: ["freelancer", "career-starter"],
    skillTags: ["freelancing", "upwork", "fiverr", "client-communication", "pricing"],
    learn: [
      "Choose a niche with real demand and good rates",
      "Create Upwork profiles and Fiverr gigs that rank",
      "Write proposals that consistently get replies",
      "Scope, deliver and get paid for projects safely",
      "Turn one-time clients into recurring retainers",
    ],
    requirements: ["A skill you can offer (or a willingness to learn one)", "A laptop and internet connection"],
    featured: true,
    promo: MP4.meltdowns,
    reel: MP4.meltdowns,
    createdAtDaysAgo: 90,
    modules: [
      {
        title: "Pick a Profitable Niche",
        lectures: [
          { title: "Skills Audit", duration: 540, preview: true },
          { title: "Demand Research", duration: 680 },
          { title: "Irresistible Offer", duration: 720 },
        ],
      },
      {
        title: "Profile That Ranks",
        lectures: [
          { title: "Upwork Profile Teardown", duration: 820, preview: true },
          { title: "Fiverr Gig That Gets Clicks", duration: 840 },
          { title: "Portfolio Without Experience", duration: 700 },
        ],
      },
      {
        title: "Winning Proposals",
        lectures: [
          { title: "Anatomy of a Winning Proposal", duration: 760 },
          { title: "Talking to Clients", duration: 690 },
          { title: "Pricing & Packages", duration: 730 },
        ],
      },
      {
        title: "Deliver Like a Pro",
        lectures: [
          { title: "Scoping Projects", duration: 640 },
          { title: "Feedback & Revisions", duration: 580 },
          { title: "Getting 5-Star Reviews", duration: 610 },
        ],
      },
      {
        title: "Scale Your Income",
        lectures: [
          { title: "Retainers & Repeats", duration: 700 },
          { title: "Raising Rates", duration: 620 },
          { title: "Getting Paid in Pakistan", duration: 780 },
        ],
      },
    ],
    quiz: {
      title: "Freelancing Launch Quiz",
      passScore: 70,
      questions: [
        {
          q: "What makes a freelance niche profitable?",
          options: [
            "It is trending on social media only",
            "Strong demand and willingness to pay for your specific skill",
            "It requires the most tools",
            "No one else offers it",
          ],
          correct: 1,
          explanation: "Profitable niches combine real buyer demand with budget and a clear problem you can solve.",
        },
        {
          q: "What should a strong proposal focus on first?",
          options: ["Your life story", "The client's problem and the outcome you can create", "Your hourly rate", "A list of every tool you know"],
          correct: 1,
          explanation: "Clients care about their problem. Lead with their goal and how you'll reach it.",
        },
        {
          q: "What is the best way to get reviews early?",
          options: [
            "Buy fake reviews",
            "Deliver excellent work and ask for feedback at the right moment",
            "Ask before starting the project",
            "Create multiple accounts",
          ],
          correct: 1,
          explanation: "Real reviews come from great delivery and a well-timed, polite request.",
        },
        {
          q: "What is a retainer?",
          options: ["A one-time discount", "A recurring paid arrangement for ongoing work", "A type of proposal", "A platform fee"],
          correct: 1,
          explanation: "Retainers create predictable monthly income through ongoing client work.",
        },
        {
          q: "What is the best way to prevent scope creep?",
          options: [
            "Ignore extra requests",
            "Agree on clear deliverables, timelines and revision limits in writing",
            "Always work for free until the client is happy",
            "Raise your price mid-project without telling anyone",
          ],
          correct: 1,
          explanation: "Written scope and revision limits protect your time and keep clients aligned.",
        },
      ],
    },
  },
  {
    id: "c_ml",
    slug: "machine-learning-with-scikit-learn",
    title: "Machine Learning with scikit-learn",
    subtitle: "Build, evaluate and explain models that solve real business problems.",
    description:
      "Move beyond theory and learn how to apply machine learning with Python's most trusted toolkit. You'll cover regression, classification, tree ensembles, clustering and model evaluation, then complete an end-to-end churn prediction project you can show employers.",
    category: "data-ai",
    difficulty: "Intermediate",
    language: "English",
    price: 7499,
    originalPrice: 19999,
    instructorId: "u_zara",
    careerTags: ["ai-engineer", "data-analyst"],
    skillTags: ["python", "scikit-learn", "machine-learning", "model-evaluation", "feature-engineering"],
    learn: [
      "Frame business problems as machine learning tasks",
      "Build regression and classification pipelines",
      "Tune tree models, random forests and gradient boosting",
      "Evaluate models with the right metrics and cross-validation",
      "Ship a clean end-to-end ML project notebook",
    ],
    requirements: ["Comfortable writing basic Python", "Familiarity with Pandas is helpful"],
    promo: MP4.bunny,
    reel: MP4.bunny,
    createdAtDaysAgo: 70,
    modules: [
      {
        title: "ML Foundations",
        lectures: [
          { title: "From Business Question to ML Task", duration: 680, preview: true },
          { title: "Features, Labels & Leakage", duration: 800 },
          { title: "Your First scikit-learn Pipeline", duration: 940 },
        ],
      },
      {
        title: "Regression in Practice",
        lectures: [
          { title: "Linear & Ridge Regression", duration: 900 },
          { title: "Feature Engineering", duration: 860 },
          { title: "Error Analysis", duration: 720 },
        ],
      },
      {
        title: "Classification & Tree Models",
        lectures: [
          { title: "Logistic Regression", duration: 820 },
          { title: "Decision Trees & Random Forests", duration: 1080 },
          { title: "Handling Imbalanced Data", duration: 880 },
        ],
      },
      {
        title: "Unsupervised Learning",
        lectures: [
          { title: "K-Means Clustering", duration: 860 },
          { title: "Customer Segmentation Project", duration: 1100 },
        ],
      },
      {
        title: "End-to-End Project",
        lectures: [
          { title: "Churn Prediction Build", duration: 1420 },
          { title: "Model Interpretation & Reporting", duration: 900 },
          { title: "Portfolio & Interview Prep", duration: 700 },
        ],
      },
    ],
    quiz: {
      title: "Machine Learning Quiz",
      passScore: 70,
      questions: [
        {
          q: "Which of these is a classification algorithm?",
          options: ["Linear Regression", "Logistic Regression", "K-Means", "PCA"],
          correct: 1,
          explanation: "Logistic Regression predicts class probabilities, despite its name.",
        },
        {
          q: "What is a decision tree split based on?",
          options: [
            "The column name alphabetically",
            "The feature that best separates the target / reduces impurity",
            "The highest row number",
            "The date the data was collected",
          ],
          correct: 1,
          explanation: "Trees choose splits that produce the purest child nodes.",
        },
        {
          q: "What does cross-validation do?",
          options: [
            "Deletes outliers",
            "Evaluates a model across multiple train/test folds",
            "Encrypts the dataset",
            "Increases the number of rows",
          ],
          correct: 1,
          explanation: "Cross-validation gives a more reliable estimate of model performance across different splits.",
        },
        {
          q: "K-Means is an example of which type of learning?",
          options: ["Supervised classification", "Unsupervised learning", "Reinforcement learning", "Transfer learning"],
          correct: 1,
          explanation: "K-Means groups unlabeled data into clusters, making it unsupervised.",
        },
        {
          q: "Which technique helps reduce overfitting in a decision tree?",
          options: ["Limiting tree depth", "Adding more noise features", "Removing validation data", "Training on one row"],
          correct: 0,
          explanation: "Limiting depth and minimum samples per leaf constrains the tree from memorizing noise.",
        },
      ],
    },
  },
  {
    id: "c_sql",
    slug: "sql-and-database-design-masterclass",
    title: "SQL & Database Design Masterclass",
    subtitle: "Query like an analyst and design databases like an engineer.",
    description:
      "SQL is the language of data, and this course makes it click. You'll write real queries on realistic datasets, master joins and aggregations, design normalized schemas and learn the patterns that show up in data analyst interviews.",
    category: "data-ai",
    difficulty: "Beginner",
    language: "English",
    price: 2499,
    originalPrice: 7999,
    instructorId: "u_instructor",
    careerTags: ["data-analyst", "web-developer"],
    skillTags: ["sql", "database-design", "postgresql", "data-analysis"],
    learn: [
      "Write confident SELECT queries with filtering and sorting",
      "Join multiple tables and aggregate real business data",
      "Design normalized, reliable database schemas",
      "Use window functions for advanced analytics",
      "Solve common SQL interview problems",
    ],
    requirements: ["No prior SQL experience required", "A laptop with internet access"],
    promo: MP4.sintel,
    reel: MP4.sintel,
    createdAtDaysAgo: 60,
    modules: [
      {
        title: "Think in Tables",
        lectures: [
          { title: "What a Relational Database Really Is", duration: 600, preview: true },
          { title: "SELECT, WHERE & ORDER BY", duration: 780 },
          { title: "NULLs, Types & Clean Data", duration: 720 },
        ],
      },
      {
        title: "SQL Core",
        lectures: [
          { title: "GROUP BY & Aggregations", duration: 860 },
          { title: "INNER & LEFT JOINs", duration: 980 },
          { title: "Subqueries & CTEs", duration: 900 },
        ],
      },
      {
        title: "Advanced Querying",
        lectures: [
          { title: "Window Functions", duration: 1020 },
          { title: "Cohort & Retention Analysis", duration: 1080 },
          { title: "Query Performance Basics", duration: 760 },
        ],
      },
      {
        title: "Database Design",
        lectures: [
          { title: "Normalization Step by Step", duration: 880 },
          { title: "Keys, Constraints & Relationships", duration: 800 },
          { title: "Schema for a Marketplace", duration: 1000 },
        ],
      },
      {
        title: "Interview Lab",
        lectures: [
          { title: "Top 10 SQL Interview Patterns", duration: 1120 },
          { title: "Mock Interview Walkthrough", duration: 960 },
        ],
      },
    ],
    quiz: {
      title: "SQL Mastery Quiz",
      passScore: 70,
      questions: [
        {
          q: "Which query retrieves unique values from a column?",
          options: ["SELECT UNIQUE", "SELECT DISTINCT", "SELECT ONLY", "SELECT SINGLE"],
          correct: 1,
          explanation: "SELECT DISTINCT removes duplicate rows from the result set.",
        },
        {
          q: "Which join returns all rows from the left table and matching rows from the right?",
          options: ["INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "CROSS JOIN"],
          correct: 1,
          explanation: "A LEFT JOIN keeps every row from the left table, filling NULLs when there is no match.",
        },
        {
          q: "Which clause filters aggregated groups?",
          options: ["WHERE", "HAVING", "ORDER BY", "LIMIT"],
          correct: 1,
          explanation: "HAVING runs after GROUP BY and filters groups based on aggregate values.",
        },
        {
          q: "Which property must a primary key satisfy?",
          options: ["It can be NULL", "It must be unique and not null", "It must be text", "It must be a date"],
          correct: 1,
          explanation: "A primary key uniquely identifies each row and cannot contain NULL values.",
        },
        {
          q: "Which aggregate function counts rows?",
          options: ["SUM()", "COUNT()", "AVG()", "MAX()"],
          correct: 1,
          explanation: "COUNT() returns the number of rows or non-null values in an expression.",
        },
      ],
    },
    coupons: [{ code: "SQL500", type: "fixed", value: 500, maxUses: 80 }],
  },
  {
    id: "c_social",
    slug: "social-media-content-creation-and-video-editing",
    title: "Social Media Content Creation & Video Editing",
    subtitle: "Shoot with your phone, edit like a pro, and grow an audience that pays.",
    description:
      "Turn your phone into a content studio. Learn hooks, storytelling, shooting, CapCut editing, posting strategy and brand deals. Perfect for creators, freelancers and business owners who want scroll-stopping short-form video.",
    category: "design",
    difficulty: "Beginner",
    language: "Urdu + English",
    price: 1999,
    originalPrice: 5999,
    instructorId: "u_mahnoor",
    careerTags: ["digital-marketer", "freelancer"],
    skillTags: ["short-form-video", "capcut", "content-strategy", "video-editing"],
    learn: [
      "Write hooks that stop the scroll in 3 seconds",
      "Shoot clean video with just your phone",
      "Edit fast in CapCut with captions, b-roll and sound design",
      "Build a repeatable content system around pillars",
      "Approach brands and price sponsored content",
    ],
    requirements: ["A smartphone", "CapCut or any editing app"],
    featured: true,
    promo: MP4.blazes,
    reel: MP4.blazes,
    createdAtDaysAgo: 50,
    modules: [
      {
        title: "Hook, Story, Retain",
        lectures: [
          { title: "Why Views Don't Pay the Bills", duration: 560, preview: true },
          { title: "Hooks That Stop the Scroll", duration: 760 },
          { title: "Story Structures for Short Video", duration: 820 },
        ],
      },
      {
        title: "Shoot With Your Phone",
        lectures: [
          { title: "Lighting on a Budget", duration: 640, preview: true },
          { title: "Framing & Camera Movement", duration: 720 },
          { title: "Clean Audio Matters Most", duration: 580 },
        ],
      },
      {
        title: "Edit Like a Creator",
        lectures: [
          { title: "CapCut Fast Workflow", duration: 960 },
          { title: "Captions, B-Roll & Sound Design", duration: 900 },
          { title: "Retention Editing Tricks", duration: 840 },
        ],
      },
      {
        title: "Grow on Instagram & TikTok",
        lectures: [
          { title: "Content Pillars & Calendar", duration: 700 },
          { title: "Reading Analytics", duration: 760 },
          { title: "Repurposing Across Platforms", duration: 680 },
        ],
      },
      {
        title: "Monetize Your Content",
        lectures: [
          { title: "Brand Outreach Templates", duration: 640 },
          { title: "Pricing Sponsored Posts", duration: 620 },
          { title: "Selling Editing Services", duration: 740 },
        ],
      },
    ],
    quiz: {
      title: "Content Creator Quiz",
      passScore: 70,
      questions: [
        {
          q: "What matters most in the first 3 seconds of a short video?",
          options: ["Your intro animation", "The hook", "The discount code", "The follower count"],
          correct: 1,
          explanation: "A strong hook gives viewers a reason to stop scrolling immediately.",
        },
        {
          q: "What is B-roll?",
          options: ["A type of caption", "Supplementary footage that supports the main story", "Background music", "A paid ad format"],
          correct: 1,
          explanation: "B-roll is supporting footage that adds context and keeps the edit visually engaging.",
        },
        {
          q: "What is the best aspect ratio for Reels and TikTok?",
          options: ["1:1", "4:3", "16:9", "9:16"],
          correct: 3,
          explanation: "Vertical 9:16 fills the screen on short-form video platforms.",
        },
        {
          q: "What is a content pillar?",
          options: [
            "A recurring theme you consistently create around",
            "A paid promotion",
            "A type of camera lens",
            "A hashtag with one million posts",
          ],
          correct: 0,
          explanation: "Content pillars are core topics that keep your content focused and recognizable.",
        },
        {
          q: "What should a call-to-action do?",
          options: ["Confuse the viewer", "Tell the viewer the next clear action", "Hide the caption", "Replace the hook"],
          correct: 1,
          explanation: "A CTA gives one specific next step, like follow, save, comment or click.",
        },
      ],
    },
    coupons: [{ code: "CREATE10", type: "percent", value: 10, maxUses: 100 }],
  },
  {
    id: "c_cyber",
    slug: "cybersecurity-essentials-defend-your-digital-life",
    title: "Cybersecurity Essentials",
    subtitle: "Protect accounts, networks and people — and start a security career.",
    description:
      "A beginner-friendly cybersecurity course focused on practical defense. You'll learn how attackers think, secure accounts and devices, understand network and web security, and explore ethical hacking and certifications as a career path.",
    category: "cybersecurity",
    difficulty: "Beginner",
    language: "English",
    price: 3999,
    originalPrice: 11999,
    instructorId: "u_sara",
    careerTags: ["cybersecurity-analyst"],
    skillTags: ["network-security", "ethical-hacking", "risk-management", "linux"],
    learn: [
      "Recognize phishing, social engineering and common attacks",
      "Harden accounts, devices and home networks",
      "Understand web and network security fundamentals",
      "Practice safe, legal ethical hacking basics",
      "Plan your path to security certifications and jobs",
    ],
    requirements: ["Basic computer literacy", "No coding experience needed"],
    promo: MP4.elephants,
    reel: MP4.elephants,
    createdAtDaysAgo: 40,
    modules: [
      {
        title: "The Threat Landscape",
        lectures: [
          { title: "How Attackers Think", duration: 640, preview: true },
          { title: "Phishing & Social Engineering", duration: 760 },
          { title: "Malware, Ransomware & Real Cases", duration: 860 },
        ],
      },
      {
        title: "Your Digital Fortress",
        lectures: [
          { title: "Passwords, MFA & Password Managers", duration: 720, preview: true },
          { title: "Securing Your Devices", duration: 680 },
          { title: "Safe Browsing & Wi-Fi", duration: 740 },
        ],
      },
      {
        title: "Network & Web Security",
        lectures: [
          { title: "How Networks Talk", duration: 820 },
          { title: "HTTPS, TLS & Certificates", duration: 760 },
          { title: "The OWASP Top 10 Explained Simply", duration: 960 },
        ],
      },
      {
        title: "Ethical Hacking Basics",
        lectures: [
          { title: "Rules of Engagement & Legal Boundaries", duration: 640 },
          { title: "Reconnaissance With Safe Tools", duration: 890 },
          { title: "Finding & Reporting Vulnerabilities", duration: 920 },
        ],
      },
      {
        title: "Career Launch",
        lectures: [
          { title: "Security Certifications Roadmap", duration: 720 },
          { title: "Home Lab Projects", duration: 860 },
          { title: "Interview Questions & Next Steps", duration: 740 },
        ],
      },
    ],
    quiz: {
      title: "Cybersecurity Essentials Quiz",
      passScore: 70,
      questions: [
        {
          q: "What is phishing?",
          options: [
            "A method to speed up Wi-Fi",
            "Deceptive messages that trick users into revealing sensitive information",
            "A type of firewall",
            "A programming language",
          ],
          correct: 1,
          explanation: "Phishing uses convincing but fake messages to steal credentials or install malware.",
        },
        {
          q: "What does multi-factor authentication add?",
          options: ["A longer username", "A second proof of identity beyond a password", "A faster login", "A new email address"],
          correct: 1,
          explanation: "MFA requires something you know plus something you have or are, making stolen passwords less useful.",
        },
        {
          q: "What does HTTPS protect?",
          options: ["Your device from viruses", "Data in transit between browser and server", "Your files from deletion", "Your email inbox from spam"],
          correct: 1,
          explanation: "HTTPS encrypts traffic in transit, protecting it from eavesdropping and tampering.",
        },
        {
          q: "What is the principle of least privilege?",
          options: [
            "Everyone should be an admin",
            "Give users only the access they need to do their job",
            "Use the shortest possible password",
            "Disable all logs",
          ],
          correct: 1,
          explanation: "Limiting access reduces the damage if an account or system is compromised.",
        },
        {
          q: "What is ethical hacking?",
          options: [
            "Breaking into any system you find",
            "Authorized testing to find and fix vulnerabilities",
            "Sharing passwords with friends",
            "Installing antivirus software",
          ],
          correct: 1,
          explanation: "Ethical hackers test systems with explicit permission and report findings to improve security.",
        },
      ],
    },
  },
  {
    id: "c_english",
    slug: "spoken-english-and-interview-communication",
    title: "Spoken English & Interview Communication",
    subtitle: "Speak clearly, answer confidently, and sound professional in interviews.",
    description:
      "A friendly, practical course for Urdu-speaking students and professionals. Build fluency through guided speaking drills, learn how to structure interview answers and practice real mock interviews for jobs and scholarships.",
    category: "career-skills",
    difficulty: "Beginner",
    language: "Urdu + English",
    price: 1499,
    originalPrice: 4999,
    instructorId: "u_usman",
    careerTags: ["career-starter", "freelancer"],
    skillTags: ["spoken-english", "interview-skills", "communication", "public-speaking"],
    learn: [
      "Speak English more fluently without overthinking",
      "Use sentence chunks and natural pronunciation",
      "Answer common interview questions with confidence",
      "Write professional emails and messages",
      "Complete a full mock interview with feedback",
    ],
    requirements: ["Willingness to speak out loud and practice", "Basic school-level English"],
    promo: MP4.escapes,
    reel: MP4.escapes,
    createdAtDaysAgo: 30,
    modules: [
      {
        title: "Speak Without Fear",
        lectures: [
          { title: "Why You Freeze — and How to Stop", duration: 540, preview: true },
          { title: "Chunking: Think in Phrases", duration: 700 },
          { title: "Pronunciation That Sounds Natural", duration: 760 },
        ],
      },
      {
        title: "Everyday Fluency",
        lectures: [
          { title: "Small Talk That Doesn't Feel Small", duration: 680 },
          { title: "Telling Stories About Your Day", duration: 740 },
          { title: "Asking Questions Confidently", duration: 620 },
        ],
      },
      {
        title: "Interview English",
        lectures: [
          { title: "Tell Me About Yourself", duration: 820, preview: true },
          { title: "Strengths, Weaknesses & STAR Stories", duration: 900 },
          { title: "Salary & Tough Questions", duration: 760 },
        ],
      },
      {
        title: "Professional Communication",
        lectures: [
          { title: "Emails That Sound Professional", duration: 700 },
          { title: "Calls & Voice Notes", duration: 640 },
          { title: "Presenting Without Panic", duration: 780 },
        ],
      },
      {
        title: "Mock Interview Lab",
        lectures: [
          { title: "Full Mock Interview", duration: 1080 },
          { title: "Feedback & Practice Plan", duration: 620 },
        ],
      },
    ],
    quiz: {
      title: "Communication Quiz",
      passScore: 70,
      questions: [
        {
          q: "What is the best way to improve spoken English fluency?",
          options: ["Only reading grammar books", "Speaking regularly and getting feedback", "Memorizing a dictionary", "Avoiding conversations"],
          correct: 1,
          explanation: "Fluency grows through regular speaking practice and specific feedback.",
        },
        {
          q: "How should you answer 'Tell me about yourself' in an interview?",
          options: [
            "Share your entire life history",
            "Give a concise story connecting your experience to the role",
            "List your hobbies only",
            "Say you are nervous",
          ],
          correct: 1,
          explanation: "A strong answer is a 60–90 second professional story focused on relevance to the role.",
        },
        {
          q: "What is active listening?",
          options: ["Waiting silently for your turn", "Fully focusing, understanding and responding thoughtfully", "Multitasking while someone speaks", "Repeating every word"],
          correct: 1,
          explanation: "Active listening means paying full attention and confirming understanding.",
        },
        {
          q: "Which is the best email subject line?",
          options: ["Hi", "Question", "Application for Junior Developer Role — Ayesha Khan", "IMPORTANT!!!"],
          correct: 2,
          explanation: "A clear, specific subject tells the reader exactly what the email is about.",
        },
        {
          q: "What helps reduce hesitation while speaking English?",
          options: [
            "Translating every word from Urdu in your head",
            "Using common phrases and chunks you can say automatically",
            "Speaking as fast as possible",
            "Staying silent until you are perfect",
          ],
          correct: 1,
          explanation: "Fluent speakers rely on ready-made chunks, which reduces mental translation and hesitation.",
        },
      ],
    },
  },
  {
    id: "c_flutter",
    slug: "flutter-mobile-app-development",
    title: "Flutter Mobile App Development",
    subtitle: "Build beautiful cross-platform apps for Android and iOS with Dart.",
    description:
      "A hands-on intermediate course for developers who want to build real mobile apps. Learn Dart, Flutter widgets, state management, Firebase integration and publishing, while building a complete habit-tracking app.",
    category: "mobile-dev",
    difficulty: "Intermediate",
    language: "English",
    price: 6999,
    originalPrice: 18999,
    instructorId: "u_hamza",
    careerTags: ["mobile-developer", "freelancer"],
    skillTags: ["flutter", "dart", "firebase", "mobile-ui"],
    learn: [
      "Write clean Dart code and compose Flutter UIs",
      "Manage app state with Provider and Riverpod",
      "Connect Firebase auth and Firestore",
      "Build and publish a real habit tracker app",
      "Structure projects like a professional team",
    ],
    requirements: ["Basic programming experience in any language", "A laptop that can run Android Studio or VS Code"],
    status: "pending",
    promo: MP4.joyrides,
    reel: MP4.joyrides,
    createdAtDaysAgo: 3,
    modules: [
      {
        title: "Dart & Flutter Foundations",
        lectures: [
          { title: "Why Flutter & How It Works", duration: 600, preview: true },
          { title: "Dart Language Essentials", duration: 920 },
          { title: "Widgets, Widgets, Widgets", duration: 1000 },
        ],
      },
      {
        title: "Layouts & Navigation",
        lectures: [
          { title: "Responsive Layouts", duration: 880 },
          { title: "Navigation & Routing", duration: 760 },
          { title: "Theming & Dark Mode", duration: 640 },
        ],
      },
      {
        title: "State & Data",
        lectures: [
          { title: "State Management With Provider", duration: 980 },
          { title: "REST APIs & JSON", duration: 860 },
          { title: "Local Storage", duration: 660 },
        ],
      },
      {
        title: "Ship Your App",
        lectures: [
          { title: "Firebase Auth & Firestore", duration: 1040 },
          { title: "Publishing to Play Store", duration: 780 },
        ],
      },
    ],
    quiz: {
      title: "Flutter Fundamentals Quiz",
      passScore: 70,
      questions: [
        {
          q: "What programming language is Flutter built on?",
          options: ["Kotlin", "Swift", "Dart", "JavaScript"],
          correct: 2,
          explanation: "Flutter apps are written in Dart and compiled to native code.",
        },
        {
          q: "What is a widget in Flutter?",
          options: ["A database table", "An immutable UI building block", "A network protocol", "A testing tool"],
          correct: 1,
          explanation: "Everything you see in a Flutter UI is a widget, and widgets are immutable descriptions of the UI.",
        },
        {
          q: "What does hot reload do?",
          options: [
            "Restarts the entire device",
            "Applies code changes without restarting the app",
            "Deletes the build folder",
            "Uploads the app to the store",
          ],
          correct: 1,
          explanation: "Hot reload injects updated code into the running app so you can see changes instantly.",
        },
        {
          q: "What is pubspec.yaml used for?",
          options: ["Writing SQL queries", "Declaring dependencies, assets and app metadata", "Styling HTML", "Managing Git branches"],
          correct: 1,
          explanation: "pubspec.yaml is the project manifest for Flutter and Dart packages, assets and metadata.",
        },
      ],
    },
  },
  {
    id: "c_linkedin",
    slug: "personal-branding-on-linkedin",
    title: "Personal Branding on LinkedIn",
    subtitle: "Turn your profile into a magnet for internships, jobs and clients.",
    description:
      "A practical guide to building a LinkedIn presence that opens doors. Optimize your profile, write posts people actually read, build a supportive network and convert attention into interviews and clients.",
    category: "career-skills",
    difficulty: "Beginner",
    language: "English",
    price: 0,
    originalPrice: 2999,
    instructorId: "u_mahnoor",
    careerTags: ["career-starter", "freelancer"],
    skillTags: ["personal-branding", "linkedin", "content-writing", "networking"],
    learn: [
      "Write a headline and About section that stands out",
      "Create a content system for consistent posting",
      "Grow a relevant network without spamming",
      "Turn profile views into interviews and leads",
      "Showcase projects as social proof",
    ],
    requirements: ["A LinkedIn account", "A willingness to post consistently"],
    status: "draft",
    promo: MP4.fun,
    reel: MP4.fun,
    createdAtDaysAgo: 6,
    modules: [
      {
        title: "Profile That Converts",
        lectures: [
          { title: "Headline Formula That Works", duration: 540, preview: true },
          { title: "About Section Storytelling", duration: 700 },
          { title: "Experience & Featured Section", duration: 660 },
        ],
      },
      {
        title: "Content Engine",
        lectures: [
          { title: "Five Post Formats That Perform", duration: 840 },
          { title: "Hooks & Readable Structure", duration: 760 },
          { title: "30-Day Content Calendar", duration: 620 },
        ],
      },
      {
        title: "Network & Opportunities",
        lectures: [
          { title: "Connection Requests That Get Accepted", duration: 600 },
          { title: "DM Scripts for Mentors & Clients", duration: 680 },
          { title: "Turning Views Into Offers", duration: 740 },
        ],
      },
    ],
    quiz: {
      title: "LinkedIn Branding Quiz",
      passScore: 70,
      questions: [
        {
          q: "What makes a LinkedIn headline strong?",
          options: ["Only your job title", "Specific value plus who you help", "A list of emojis", "Your phone number"],
          correct: 1,
          explanation: "A strong headline quickly communicates the value you bring and who you serve.",
        },
        {
          q: "How should your About section begin?",
          options: ["With a formal objective statement", "With a relatable problem or story and the outcomes you create", "With your complete CV", "With your address"],
          correct: 1,
          explanation: "Stories and outcomes hook readers far better than a generic objective line.",
        },
        {
          q: "What is a good posting rhythm for building momentum?",
          options: ["Once a year", "Consistently 2–3 times per week", "Ten times a day", "Only when you have a job update"],
          correct: 1,
          explanation: "Consistency helps you stay top of mind without burning out.",
        },
        {
          q: "What should a connection request include?",
          options: ["Nothing at all", "A short, relevant personalized note", "Your full resume", "A sales pitch"],
          correct: 1,
          explanation: "A brief note explaining why you want to connect dramatically improves acceptance rates.",
        },
      ],
    },
    quizCount: undefined,
  } as CourseSeed,
];

const EXTRA_LEARNERS = [
  { id: "u_learner2", name: "Fatima Noor", color: "#7c5cff" },
  { id: "u_learner3", name: "Ali Raza", color: "#22d3ee" },
  { id: "u_learner4", name: "Hira Iqbal", color: "#ff8a5b" },
  { id: "u_learner5", name: "Daniyal Khan", color: "#f472b6" },
  { id: "u_extra1", name: "Mahnoor Fatima", color: "#fbbf24" },
  { id: "u_extra2", name: "Saad Hussain", color: "#34d399" },
  { id: "u_extra3", name: "Iqra Aslam", color: "#818cf8" },
  { id: "u_extra4", name: "Bilal Yousaf", color: "#fb7185" },
  { id: "u_extra5", name: "Zainab Tariq", color: "#2dd4bf" },
  { id: "u_extra6", name: "Umer Farooq", color: "#a78bfa" },
  { id: "u_extra7", name: "Laiba Anwar", color: "#facc15" },
  { id: "u_extra8", name: "Ahmed Raza", color: "#38bdf8" },
];

const INSTRUCTOR_META: Record<
  string,
  { status: "pending" | "verified"; headline: string; expertise: string; bio: string; submittedDaysAgo: number }
> = {
  u_instructor: {
    status: "verified",
    headline: "Full-Stack Engineer & Freelance Mentor",
    expertise: "React, Node.js, PostgreSQL, freelancing",
    bio: "I've shipped products for startups across Pakistan and the Gulf, and mentored 2,000+ students into their first tech roles. My teaching is practical, direct and project-first.",
    submittedDaysAgo: 180,
  },
  u_zara: {
    status: "verified",
    headline: "Data Scientist & AI Educator (PhD)",
    expertise: "Python, machine learning, data storytelling",
    bio: "Data scientist and university lecturer with 8 years of experience turning messy data into decisions. I simplify machine learning so anyone can apply it.",
    submittedDaysAgo: 170,
  },
  u_mahnoor: {
    status: "verified",
    headline: "Product Designer & Content Creator",
    expertise: "UI/UX, Figma, short-form video",
    bio: "Product designer for fintech and health startups, and a creator who has helped 40+ brands find their visual voice.",
    submittedDaysAgo: 160,
  },
  u_usman: {
    status: "verified",
    headline: "Performance Marketer & Communication Coach",
    expertise: "Meta ads, Google ads, spoken English",
    bio: "I manage profitable campaigns for e-commerce brands and coach students on communicating with confidence.",
    submittedDaysAgo: 140,
  },
  u_hamza: {
    status: "pending",
    headline: "Flutter Developer & Mobile Consultant",
    expertise: "Flutter, Dart, Firebase",
    bio: "Mobile engineer with 6 years of experience building cross-platform apps for local and international clients.",
    submittedDaysAgo: 2,
  },
  u_sara: {
    status: "verified",
    headline: "Cybersecurity Analyst & Instructor",
    expertise: "Network security, ethical hacking, risk",
    bio: "Security analyst with a background in fintech. I teach practical defense and help beginners break into cybersecurity.",
    submittedDaysAgo: 130,
  },
};

export function seedDatabase(db: DB) {
  const now = new Date().toISOString();
  const passwordHash = bcrypt.hashSync("demo1234", 10);

  const insertUser = db.prepare(
    `INSERT INTO users (id, name, email, password_hash, role, avatar_color, headline, bio, xp, streak, last_active, created_at)
     VALUES (@id, @name, @email, @password_hash, @role, @avatar_color, @headline, @bio, @xp, @streak, @last_active, @created_at)`
  );

  const baseUsers = [
    { id: "u_student", name: "Ayesha Khan", email: "student@smartvision.ai", role: "student", avatar_color: "#c8ff3d", headline: "Aspiring full-stack developer", bio: "Learning to build for the web and level up my career.", xp: 1240, streak: 6, last_active: now.slice(0, 10) },
    { id: "u_instructor", name: "Bilal Ahmed", email: "instructor@smartvision.ai", role: "instructor", avatar_color: "#7c5cff", headline: "Full-Stack Engineer & Freelance Mentor", bio: "I've shipped products for startups across Pakistan and the Gulf, and mentored 2,000+ students into their first tech roles.", xp: 0, streak: 0, last_active: now.slice(0, 10) },
    { id: "u_admin", name: "Sana Malik", email: "admin@smartvision.ai", role: "admin", avatar_color: "#ff8a5b", headline: "Platform Operations Lead", bio: "Keeping Smart Vision Learning safe, trusted and growing.", xp: 0, streak: 0, last_active: now.slice(0, 10) },
    { id: "u_zara", name: "Dr. Zara Siddiqui", email: "zara@smartvision.ai", role: "instructor", avatar_color: "#22d3ee", headline: "Data Scientist & AI Educator (PhD)", bio: "Data scientist and university lecturer with 8 years of experience turning messy data into decisions.", xp: 0, streak: 0, last_active: now.slice(0, 10) },
    { id: "u_mahnoor", name: "Mahnoor Ali", email: "mahnoor@smartvision.ai", role: "instructor", avatar_color: "#f472b6", headline: "Product Designer & Content Creator", bio: "Product designer for fintech and health startups, and a creator who has helped 40+ brands find their visual voice.", xp: 0, streak: 0, last_active: now.slice(0, 10) },
    { id: "u_usman", name: "Usman Tariq", email: "usman@smartvision.ai", role: "instructor", avatar_color: "#fbbf24", headline: "Performance Marketer & Communication Coach", bio: "I manage profitable campaigns for e-commerce brands and coach students on communicating with confidence.", xp: 0, streak: 0, last_active: now.slice(0, 10) },
    { id: "u_hamza", name: "Hamza Sheikh", email: "hamza@smartvision.ai", role: "instructor", avatar_color: "#34d399", headline: "Flutter Developer & Mobile Consultant", bio: "Mobile engineer with 6 years of experience building cross-platform apps for local and international clients.", xp: 0, streak: 0, last_active: now.slice(0, 10) },
    { id: "u_sara", name: "Sara Yousaf", email: "sara@smartvision.ai", role: "instructor", avatar_color: "#818cf8", headline: "Cybersecurity Analyst & Instructor", bio: "Security analyst with a background in fintech. I teach practical defense and help beginners break into cybersecurity.", xp: 0, streak: 0, last_active: now.slice(0, 10) },
  ];

  for (const u of baseUsers) {
    insertUser.run({
      ...u,
      password_hash: passwordHash,
      created_at: ago(200),
    });
  }

  for (const l of EXTRA_LEARNERS) {
    insertUser.run({
      id: l.id,
      name: l.name,
      email: `${l.id}@example.com`,
      password_hash: passwordHash,
      role: "student",
      avatar_color: l.color,
      headline: "Smart Vision learner",
      bio: null,
      xp: 300 + Math.floor(Math.random() * 900),
      streak: 1 + Math.floor(Math.random() * 5),
      last_active: now.slice(0, 10),
      created_at: ago(120),
    });
  }

  const insertProfile = db.prepare(
    `INSERT INTO instructor_profiles (user_id, status, headline, expertise, bio, cnic_url, degree_url, portfolio_url, rejection_reason, submitted_at, verified_at)
     VALUES (@user_id, @status, @headline, @expertise, @bio, @cnic_url, @degree_url, @portfolio_url, NULL, @submitted_at, @verified_at)`
  );

  for (const [userId, meta] of Object.entries(INSTRUCTOR_META)) {
    insertProfile.run({
      user_id: userId,
      status: meta.status,
      headline: meta.headline,
      expertise: meta.expertise,
      bio: meta.bio,
      cnic_url: `https://files.smartvision.ai/kyc/${userId}/cnic.pdf`,
      degree_url: `https://files.smartvision.ai/kyc/${userId}/degree.pdf`,
      portfolio_url: `https://linkedin.com/in/${userId}`,
      submitted_at: ago(meta.submittedDaysAgo),
      verified_at: meta.status === "verified" ? ago(meta.submittedDaysAgo - 1) : null,
    });
  }

  db.prepare(`INSERT INTO instructor_profiles (user_id, status) VALUES (?, 'not_started')`).run("u_admin");

  const insertCourse = db.prepare(
    `INSERT INTO courses (id, slug, title, subtitle, description, category, difficulty, language, price, original_price, thumbnail, promo_video_url, promo_reel_url, career_tags, skill_tags, what_you_will_learn, requirements, status, rejection_reason, featured, instructor_id, created_at, updated_at)
     VALUES (@id, @slug, @title, @subtitle, @description, @category, @difficulty, @language, @price, @original_price, NULL, @promo_video_url, @promo_reel_url, @career_tags, @skill_tags, @what_you_will_learn, @requirements, @status, @rejection_reason, @featured, @instructor_id, @created_at, @updated_at)`
  );
  const insertSection = db.prepare(
    `INSERT INTO sections (id, course_id, title, position) VALUES (?, ?, ?, ?)`
  );
  const insertLecture = db.prepare(
    `INSERT INTO lectures (id, section_id, course_id, title, description, video_url, duration_seconds, position, is_preview, resources)
     VALUES (@id, @section_id, @course_id, @title, @description, @video_url, @duration_seconds, @position, @is_preview, @resources)`
  );
  const insertQuiz = db.prepare(
    `INSERT INTO quizzes (id, course_id, title, pass_score, position) VALUES (?, ?, ?, ?, 0)`
  );
  const insertQuestion = db.prepare(
    `INSERT INTO quiz_questions (id, quiz_id, question, options, correct_index, explanation, position)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  const insertCoupon = db.prepare(
    `INSERT INTO coupons (id, course_id, code, discount_type, value, max_uses, used_count, active, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, 0, 1, NULL)`
  );

  for (const c of COURSES) {
    const status = c.status ?? "published";
    insertCourse.run({
      id: c.id,
      slug: c.slug,
      title: c.title,
      subtitle: c.subtitle,
      description: c.description,
      category: c.category,
      difficulty: c.difficulty,
      language: c.language,
      price: c.price,
      original_price: c.originalPrice,
      promo_video_url: c.promo,
      promo_reel_url: c.reel,
      career_tags: JSON.stringify(c.careerTags),
      skill_tags: JSON.stringify(c.skillTags),
      what_you_will_learn: JSON.stringify(c.learn),
      requirements: JSON.stringify(c.requirements),
      status,
      rejection_reason: c.rejectionReason ?? null,
      featured: c.featured ? 1 : 0,
      instructor_id: c.instructorId,
      created_at: ago(c.createdAtDaysAgo),
      updated_at: ago(Math.max(0, c.createdAtDaysAgo - 2), 3),
    });

    c.modules.forEach((m, mi) => {
      const sectionId = `${c.id}_s${mi + 1}`;
      insertSection.run(sectionId, c.id, m.title, mi);
      m.lectures.forEach((l, li) => {
        const lectureId = `${c.id}_l${mi + 1}_${li + 1}`;
        let resources: { title: string; url: string; type: string }[] = [];
        if (li === 0) {
          resources = [
            { title: `${m.title} — slides.pdf`, url: `/resources/${c.slug}-section-${mi + 1}-slides.pdf`, type: "pdf" },
          ];
        }
        if (mi === 0 && li === 1) {
          resources.push({ title: "Practice worksheet.pdf", url: `/resources/${c.slug}-worksheet.pdf`, type: "pdf" });
        }
        insertLecture.run({
          id: lectureId,
          section_id: sectionId,
          course_id: c.id,
          title: l.title,
          description: l.description ?? `A practical walkthrough of ${l.title.toLowerCase()}, with examples you can apply immediately.`,
          video_url: HLS_STREAM,
          duration_seconds: l.duration,
          position: li,
          is_preview: l.preview ? 1 : 0,
          resources: JSON.stringify(resources),
        });
      });
    });

    const quizId = `${c.id}_quiz`;
    insertQuiz.run(quizId, c.id, c.quiz.title ?? "Final Quiz", c.quiz.passScore ?? 70);
    c.quiz.questions.forEach((q, qi) => {
      insertQuestion.run(
        `${quizId}_q${qi + 1}`,
        quizId,
        q.q,
        JSON.stringify(q.options),
        q.correct,
        q.explanation,
        qi
      );
    });

    for (const cp of c.coupons ?? []) {
      insertCoupon.run(`${c.id}_cp_${cp.code.toLowerCase()}`, c.id, cp.code, cp.type, cp.value, cp.maxUses ?? 100);
    }
  }

  const insertOrder = db.prepare(
    `INSERT INTO orders (id, user_id, course_id, instructor_id, amount, discount, coupon_code, payment_method, payment_status, platform_fee, instructor_share, txn_ref, created_at)
     VALUES (@id, @user_id, @course_id, @instructor_id, @amount, @discount, @coupon_code, @payment_method, 'paid', @platform_fee, @instructor_share, @txn_ref, @created_at)`
  );
  const insertEnrollment = db.prepare(
    `INSERT INTO enrollments (id, user_id, course_id, order_id, enrolled_at, last_lecture_id, completed_at)
     VALUES (@id, @user_id, @course_id, @order_id, @enrolled_at, @last_lecture_id, @completed_at)`
  );

  const courseById = new Map(COURSES.map((c) => [c.id, c]));
  const enrolledPairs = new Set<string>();
  let orderCounter = 0;

  function enroll(opts: {
    userId: string;
    courseId: string;
    daysAgo: number;
    method?: string;
    discountPct?: number;
    discountFlat?: number;
    coupon?: string | null;
    paidAmount?: number;
  }) {
    const key = `${opts.userId}:${opts.courseId}`;
    const c = courseById.get(opts.courseId);
    if (!c || enrolledPairs.has(key)) return null;
    enrolledPairs.add(key);
    orderCounter += 1;
    const orderId = `ord_seed_${String(orderCounter).padStart(3, "0")}`;
    const base = opts.paidAmount ?? c.price;
    let discount = 0;
    if (opts.discountPct) discount = Math.round((base * opts.discountPct) / 100);
    if (opts.discountFlat) discount = Math.min(base, opts.discountFlat);
    const amount = Math.max(0, base - discount);
    const platformFee = Math.round(amount * 0.2);
    const instructorShare = amount - platformFee;
    const method = amount === 0 ? "free" : (opts.method ?? "jazzcash");
    const createdAt = ago(opts.daysAgo, 4);
    insertOrder.run({
      id: orderId,
      user_id: opts.userId,
      course_id: opts.courseId,
      instructor_id: c.instructorId,
      amount,
      discount,
      coupon_code: opts.coupon ?? null,
      payment_method: method,
      platform_fee: platformFee,
      instructor_share: instructorShare,
      txn_ref: amount === 0 ? null : `SV-${method.toUpperCase()}-${100000 + orderCounter * 137}`,
      created_at: createdAt,
    });
    const enrollmentId = `enr_seed_${String(orderCounter).padStart(3, "0")}`;
    insertEnrollment.run({
      id: enrollmentId,
      user_id: opts.userId,
      course_id: opts.courseId,
      order_id: orderId,
      enrolled_at: createdAt,
      last_lecture_id: null,
      completed_at: null,
    });
    return enrollmentId;
  }

  enroll({ userId: "u_student", courseId: "c_webdev", daysAgo: 32, method: "jazzcash" });
  enroll({ userId: "u_student", courseId: "c_freelancing", daysAgo: 24 });
  enroll({ userId: "u_student", courseId: "c_uiux", daysAgo: 12, method: "easypaisa" });

  enroll({ userId: "u_learner2", courseId: "c_webdev", daysAgo: 48, method: "card", discountPct: 20, coupon: "LAUNCH20" });
  enroll({ userId: "u_learner2", courseId: "c_uiux", daysAgo: 42, method: "easypaisa" });
  enroll({ userId: "u_learner3", courseId: "c_webdev", daysAgo: 38, method: "jazzcash" });
  enroll({ userId: "u_learner3", courseId: "c_uiux", daysAgo: 16, method: "card" });
  enroll({ userId: "u_learner4", courseId: "c_python", daysAgo: 52, method: "card", discountPct: 30, coupon: "AI30" });
  enroll({ userId: "u_learner4", courseId: "c_marketing", daysAgo: 26, method: "easypaisa" });
  enroll({ userId: "u_learner5", courseId: "c_python", daysAgo: 18, method: "jazzcash" });
  enroll({ userId: "u_learner5", courseId: "c_marketing", daysAgo: 11, method: "card" });

  const extraOrders: [string, string, number, string, number?][] = [
    ["u_extra1", "c_webdev", 128, "card"],
    ["u_extra1", "c_python", 92, "easypaisa"],
    ["u_extra1", "c_sql", 64, "jazzcash"],
    ["u_extra1", "c_cyber", 4, "card"],
    ["u_extra2", "c_webdev", 112, "jazzcash"],
    ["u_extra2", "c_marketing", 74, "card"],
    ["u_extra2", "c_social", 22, "easypaisa"],
    ["u_extra2", "c_uiux", 3, "jazzcash"],
    ["u_extra3", "c_python", 101, "card"],
    ["u_extra3", "c_ml", 58, "jazzcash"],
    ["u_extra3", "c_cyber", 20, "easypaisa"],
    ["u_extra4", "c_uiux", 96, "easypaisa"],
    ["u_extra4", "c_social", 46, "jazzcash"],
    ["u_extra4", "c_webdev", 9, "card"],
    ["u_extra5", "c_python", 78, "jazzcash", 30],
    ["u_extra5", "c_sql", 41, "easypaisa"],
    ["u_extra5", "c_ml", 14, "card"],
    ["u_extra6", "c_webdev", 67, "card", 20],
    ["u_extra6", "c_cyber", 36, "jazzcash"],
    ["u_extra6", "c_english", 6, "easypaisa"],
    ["u_extra7", "c_uiux", 53, "jazzcash"],
    ["u_extra7", "c_marketing", 31, "card"],
    ["u_extra7", "c_sql", 24, "easypaisa"],
    ["u_extra8", "c_webdev", 44, "easypaisa"],
    ["u_extra8", "c_python", 28, "card"],
    ["u_extra8", "c_ml", 10, "jazzcash"],
  ];
  for (const [userId, courseId, daysAgo, method, discountPct] of extraOrders) {
    enroll({ userId, courseId, daysAgo, method, discountPct, coupon: discountPct ? "PROMO" : null });
  }

  const updateCouponUses = db.prepare(
    `UPDATE coupons SET used_count = (SELECT COUNT(*) FROM orders WHERE orders.course_id = coupons.course_id AND orders.coupon_code = coupons.code AND orders.amount > 0)`
  );
  updateCouponUses.run();

  const allLectures = db.prepare(`SELECT id, course_id FROM lectures ORDER BY position`).all() as {
    id: string;
    course_id: string;
  }[];

  const insertProgress = db.prepare(
    `INSERT INTO lecture_progress (id, user_id, course_id, lecture_id, completed, position_seconds, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );

  function completeLectures(userId: string, courseId: string, count: number, daysAgoStart: number) {
    const lectures = allLectures.filter((l) => l.course_id === courseId);
    const upto = count === -1 ? lectures.length : Math.min(count, lectures.length);
    for (let i = 0; i < upto; i++) {
      const l = lectures[i];
      insertProgress.run(
        `prg_${userId}_${l.id}`,
        userId,
        courseId,
        l.id,
        1,
        300 + ((i * 97) % 500),
        ago(Math.max(0, daysAgoStart - i), 2)
      );
    }
    return lectures;
  }

  const webLectures = completeLectures("u_student", "c_webdev", 5, 28);
  completeLectures("u_student", "c_uiux", 2, 10);
  const freeLectures = completeLectures("u_student", "c_freelancing", -1, 22);
  completeLectures("u_learner2", "c_uiux", -1, 35);

  db.prepare(`UPDATE enrollments SET last_lecture_id = ? WHERE user_id = 'u_student' AND course_id = 'c_webdev'`).run(
    webLectures[5]?.id ?? null
  );

  db.prepare(
    `INSERT INTO notes (id, user_id, course_id, lecture_id, timestamp_seconds, content, created_at)
     VALUES (?, 'u_student', 'c_webdev', ?, ?, ?, ?)`
  ).run("note_seed_1", webLectures[3].id, 185, "Flexbox is for one-dimensional layouts, Grid is for two-dimensional. Use Grid for page skeletons.", ago(27, 1));
  db.prepare(
    `INSERT INTO notes (id, user_id, course_id, lecture_id, timestamp_seconds, content, created_at)
     VALUES (?, 'u_student', 'c_webdev', ?, ?, ?, ?)`
  ).run("note_seed_2", webLectures[4].id, 420, "const for values that don't get reassigned, let when they do. Never use var.", ago(26, 3));

  const insertAttempt = db.prepare(
    `INSERT INTO quiz_attempts (id, user_id, quiz_id, course_id, score, passed, answers, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const freeQuizId = "c_freelancing_quiz";
  const freeQuestions = COURSES.find((c) => c.id === "c_freelancing")!.quiz.questions;
  insertAttempt.run(
    "att_seed_free_1",
    "u_student",
    freeQuizId,
    "c_freelancing",
    100,
    1,
    JSON.stringify(freeQuestions.map((q) => q.correct)),
    ago(19, 5)
  );
  const uiuxQuestions = COURSES.find((c) => c.id === "c_uiux")!.quiz.questions;
  insertAttempt.run(
    "att_seed_uiux_1",
    "u_learner2",
    "c_uiux_quiz",
    "c_uiux",
    100,
    1,
    JSON.stringify(uiuxQuestions.map((q) => q.correct)),
    ago(33, 5)
  );
  insertAttempt.run(
    "att_seed_web_1",
    "u_learner2",
    "c_webdev_quiz",
    "c_webdev",
    60,
    0,
    JSON.stringify([0, 1, 1, 0, 2]),
    ago(20, 6)
  );
  db.prepare(`UPDATE enrollments SET completed_at = ? WHERE user_id = 'u_student' AND course_id = 'c_freelancing'`).run(ago(19, 4));
  db.prepare(`UPDATE enrollments SET completed_at = ?, last_lecture_id = ? WHERE user_id = 'u_learner2' AND course_id = 'c_uiux'`).run(
    ago(33, 4),
    null
  );

  const insertCert = db.prepare(
    `INSERT INTO certificates (id, code, user_id, course_id, student_name, course_title, instructor_name, issued_at)
     VALUES (@id, @code, @user_id, @course_id, @student_name, @course_title, @instructor_name, @issued_at)`
  );
  insertCert.run({
    id: "cert_seed_1",
    code: "SV-7K2M9Q",
    user_id: "u_student",
    course_id: "c_freelancing",
    student_name: "Ayesha Khan",
    course_title: "Freelancing on Upwork & Fiverr",
    instructor_name: "Bilal Ahmed",
    issued_at: ago(19, 4),
  });
  insertCert.run({
    id: "cert_seed_2",
    code: "SV-4X8N2P",
    user_id: "u_learner2",
    course_id: "c_uiux",
    student_name: "Fatima Noor",
    course_title: "UI/UX Design with Figma",
    instructor_name: "Mahnoor Ali",
    issued_at: ago(33, 4),
  });

  const insertReview = db.prepare(
    `INSERT INTO reviews (id, user_id, course_id, rating, comment, helpful_count, flagged, flag_reason, hidden, created_at, updated_at)
     VALUES (@id, @user_id, @course_id, @rating, @comment, @helpful_count, @flagged, @flag_reason, @hidden, @created_at, @updated_at)`
  );
  const reviews = [
    { id: "rev_1", user_id: "u_learner2", course_id: "c_webdev", rating: 5, comment: "Best money I've spent on my career. The React and Node modules are ridiculously practical — I deployed my portfolio before the course even ended.", helpful_count: 14, flagged: 0, flag_reason: null, hidden: 0, daysAgo: 25 },
    { id: "rev_2", user_id: "u_learner3", course_id: "c_webdev", rating: 4, comment: "Explanations are clear and the pace is great for beginners. I wish there were more PostgreSQL exercises, but the final project alone is worth it.", helpful_count: 8, flagged: 0, flag_reason: null, hidden: 0, daysAgo: 20 },
    { id: "rev_3", user_id: "u_student", course_id: "c_webdev", rating: 5, comment: "Currently halfway through and already building my own dashboard. Bilal sir explains the 'why' behind every concept. The resume feature is a lifesaver.", helpful_count: 6, flagged: 0, flag_reason: null, hidden: 0, daysAgo: 8 },
    { id: "rev_4", user_id: "u_learner4", course_id: "c_python", rating: 5, comment: "Dr. Zara makes machine learning feel approachable. The capstone project gave me something real to show in interviews.", helpful_count: 11, flagged: 0, flag_reason: null, hidden: 0, daysAgo: 30 },
    { id: "rev_5", user_id: "u_learner5", course_id: "c_python", rating: 4, comment: "Very well structured. I'd love a longer section on deep learning, but as an intro to data science it's excellent.", helpful_count: 5, flagged: 0, flag_reason: null, hidden: 0, daysAgo: 12 },
    { id: "rev_6", user_id: "u_learner2", course_id: "c_uiux", rating: 5, comment: "Mahnoor's auto layout lesson finally made Figma click for me. My case study got two interview calls within a week.", helpful_count: 9, flagged: 0, flag_reason: null, hidden: 0, daysAgo: 22 },
    { id: "rev_7", user_id: "u_learner3", course_id: "c_uiux", rating: 5, comment: "Short, focused and super actionable. The design system module is gold.", helpful_count: 4, flagged: 0, flag_reason: null, hidden: 0, daysAgo: 9 },
    { id: "rev_8", user_id: "u_learner4", course_id: "c_marketing", rating: 4, comment: "Solid breakdown of Meta ads and tracking. I finally understand why my old campaigns were burning budget.", helpful_count: 7, flagged: 0, flag_reason: null, hidden: 0, daysAgo: 16 },
    { id: "rev_9", user_id: "u_learner5", course_id: "c_marketing", rating: 5, comment: "Earn $5000 per day guaranteed!! Message me on WhatsApp +92-000-0000000 to learn the secret, this course is not enough.", helpful_count: 0, flagged: 1, flag_reason: "Spam / promotional link", hidden: 0, daysAgo: 5 },
    { id: "rev_10", user_id: "u_extra1", course_id: "c_webdev", rating: 5, comment: "Clear, modern and no fluff. Exactly what I needed to rebuild my fundamentals.", helpful_count: 3, flagged: 0, flag_reason: null, hidden: 0, daysAgo: 33 },
    { id: "rev_11", user_id: "u_extra2", course_id: "c_marketing", rating: 5, comment: "The creative testing framework changed how I run ads for my clothing brand. ROAS went from 1.6x to 2.9x.", helpful_count: 10, flagged: 0, flag_reason: null, hidden: 0, daysAgo: 21 },
    { id: "rev_12", user_id: "u_extra3", course_id: "c_python", rating: 5, comment: "Perfect starting point for AI. The pacing is friendly and the projects are fun.", helpful_count: 6, flagged: 0, flag_reason: null, hidden: 0, daysAgo: 39 },
  ];
  for (const r of reviews) {
    insertReview.run({
      id: r.id,
      user_id: r.user_id,
      course_id: r.course_id,
      rating: r.rating,
      comment: r.comment,
      helpful_count: r.helpful_count,
      flagged: r.flagged,
      flag_reason: r.flag_reason,
      hidden: r.hidden,
      created_at: ago(r.daysAgo, 3),
      updated_at: ago(r.daysAgo, 3),
    });
  }
  db.prepare(
    `INSERT INTO review_replies (id, review_id, user_id, content, created_at) VALUES (?, ?, ?, ?, ?)`
  ).run(
    "rr_1",
    "rev_2",
    "u_instructor",
    "Thanks for the honest feedback! I'm adding three new PostgreSQL exercises in the next update. Keep building!",
    ago(19, 2)
  );
  db.prepare(
    `INSERT INTO review_replies (id, review_id, user_id, content, created_at) VALUES (?, ?, ?, ?, ?)`
  ).run(
    "rr_2",
    "rev_6",
    "u_mahnoor",
    "This made my day, Fatima! Good luck with the interviews — you've got this.",
    ago(21, 2)
  );
  const helpfulRows = [
    ["rev_1", "u_student"],
    ["rev_1", "u_learner3"],
    ["rev_3", "u_learner2"],
    ["rev_4", "u_extra3"],
    ["rev_6", "u_student"],
    ["rev_11", "u_learner5"],
  ];
  for (const [reviewId, userId] of helpfulRows) {
    db.prepare(`INSERT OR IGNORE INTO review_helpful (review_id, user_id) VALUES (?, ?)`).run(reviewId, userId);
  }

  const insertQA = db.prepare(
    `INSERT INTO questions (id, user_id, course_id, lecture_id, content, created_at) VALUES (?, ?, ?, ?, ?, ?)`
  );
  const insertAnswer = db.prepare(
    `INSERT INTO answers (id, question_id, user_id, content, created_at) VALUES (?, ?, ?, ?, ?)`
  );
  insertQA.run(
    "qa_1",
    "u_student",
    "c_webdev",
    webLectures[4]?.id ?? null,
    "When should I use Grid vs Flexbox for a dashboard layout?",
    ago(6, 2)
  );
  insertAnswer.run(
    "ans_1",
    "qa_1",
    "u_instructor",
    "Great question! Use Grid for the overall page skeleton (sidebar + header + content), then Flexbox inside individual components for aligning items in a row or column.",
    ago(5, 4)
  );
  insertQA.run(
    "qa_2",
    "u_learner3",
    "c_webdev",
    null,
    "Do I need to learn TypeScript before applying for junior React roles?",
    ago(15, 2)
  );
  insertAnswer.run(
    "ans_2",
    "qa_2",
    "u_instructor",
    "You can start applying with JavaScript fundamentals, but TypeScript basics will make you much more competitive. I cover it in the last section.",
    ago(14, 5)
  );

  const insertPayout = db.prepare(
    `INSERT INTO payouts (id, instructor_id, amount, method, account_details, status, requested_at, processed_at, note)
     VALUES (@id, @instructor_id, @amount, @method, @account_details, @status, @requested_at, @processed_at, @note)`
  );
  insertPayout.run({
    id: "pay_seed_1",
    instructor_id: "u_instructor",
    amount: 12000,
    method: "JazzCash",
    account_details: "0300-1234567 (Bilal Ahmed)",
    status: "pending",
    requested_at: ago(1, 3),
    processed_at: null,
    note: null,
  });
  insertPayout.run({
    id: "pay_seed_2",
    instructor_id: "u_zara",
    amount: 15000,
    method: "Bank Transfer",
    account_details: "Meezan Bank · PK36MEZN0000000123456789",
    status: "paid",
    requested_at: ago(12, 3),
    processed_at: ago(10, 2),
    note: "Processed via IBFT",
  });
  insertPayout.run({
    id: "pay_seed_3",
    instructor_id: "u_mahnoor",
    amount: 8000,
    method: "EasyPaisa",
    account_details: "0321-9876543 (Mahnoor Ali)",
    status: "processing",
    requested_at: ago(2, 6),
    processed_at: null,
    note: null,
  });

  const insertNotification = db.prepare(
    `INSERT INTO notifications (id, user_id, title, body, link, icon, read, created_at)
     VALUES (@id, @user_id, @title, @body, @link, @icon, @read, @created_at)`
  );
  const notifications = [
    { id: "ntf_1", user_id: "u_student", title: "New certificate unlocked", body: "You earned your Freelancing on Upwork & Fiverr certificate. Share it with the world!", link: "/certificates", icon: "award", read: 0, created_at: ago(19, 3) },
    { id: "ntf_2", user_id: "u_student", title: "You're on a 6-day streak", body: "Keep the momentum going. One lesson today keeps your streak alive.", link: "/dashboard", icon: "flame", read: 0, created_at: ago(1, 2) },
    { id: "ntf_3", user_id: "u_student", title: "Instructor replied to your question", body: "Bilal Ahmed answered your question in Full-Stack Web Development Bootcamp.", link: "/learn/full-stack-web-development-bootcamp", icon: "message", read: 1, created_at: ago(5, 4) },
    { id: "ntf_4", user_id: "u_instructor", title: "New student enrolled", body: "A new student joined Full-Stack Web Development Bootcamp.", link: "/instructor", icon: "users", read: 0, created_at: ago(1, 5) },
    { id: "ntf_5", user_id: "u_admin", title: "KYC verification pending", body: "Hamza Sheikh submitted KYC documents for review.", link: "/admin/kyc", icon: "shield", read: 0, created_at: ago(2, 1) },
    { id: "ntf_6", user_id: "u_admin", title: "Course awaiting approval", body: "Flutter Mobile App Development was submitted for review.", link: "/admin/courses", icon: "book", read: 0, created_at: ago(1, 1) },
    { id: "ntf_7", user_id: "u_admin", title: "Review flagged by community", body: "A review on Performance Digital Marketing 2026 was flagged as spam.", link: "/admin/reviews", icon: "flag", read: 0, created_at: ago(4, 2) },
  ];
  for (const n of notifications) insertNotification.run(n);

  db.prepare(`INSERT OR REPLACE INTO settings (key, value) VALUES ('commission_percent', '20')`).run();
}
