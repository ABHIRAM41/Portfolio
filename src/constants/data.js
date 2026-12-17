// ============================================================
// SINGLE SOURCE OF TRUTH — All portfolio data lives here.
// Update this file to reflect any resume changes.
// ============================================================

// ---- PERSONAL INFO ----
export const personalInfo = {
  name: "J Abhiram Reddy",
  shortName: "Abhiram",
  role: "Software Development Engineer",
  location: "Hyderabad, Telangana, India",
  email: "jabhiramreddy.work@gmail.com",
  phone: "+91-9390712822",
  githubUsername: "jabhiramreddy-code",
  summary:
    "Software Development Engineer with around 3 years of experience building production full-stack applications, multi-tenant backend APIs, and AWS infrastructure. Founding engineer at a healthcare-data startup owning Next.js/React, healthcare pipelines, third-party integrations (Stedi, Availity, Auth0 Guardian, AWS S3/Cognito), and open-source contributions.",
  typewriterRoles: [
    "Software Development Engineer",
    "AI Trainer & LLM Evaluator",
    "Full-Stack & AWS Engineer",
    "Open Source Contributor",
  ],
  resumePdf: "/J_Abhiram_Reddy_Resume.pdf",
};

// ---- SOCIAL LINKS ----
export const socialLinks = [
  {
    id: "linkedin",
    label: "LinkedIn",
    url: "https://linkedin.com/in/j-abhiram-reddy",
    icon: "linkedin",
  },
  {
    id: "github",
    label: "GitHub",
    url: "https://github.com/jabhiramreddy-code",
    icon: "github",
  },
  {
    id: "leetcode",
    label: "LeetCode",
    url: "https://leetcode.com/J_Abhiram_reddy/",
    icon: "leetcode",
  },
  {
    id: "twitter",
    label: "Twitter",
    url: "https://twitter.com/jabhiramrrun3",
    icon: "twitter",
  },
];

// ---- EXPERIENCE ----
export const experience = [
  {
    id: "outlier",
    role: "AI Trainer & LLM Evaluator — Coding",
    company: "Outlier | Independent Contractor",
    companyUrl: "",
    location: "Remote",
    period: "Jun 2026 — Present",
    type: "Independent Contractor",
    isCurrent: true,
    bullets: [
      "Evaluate AI-generated code for correctness, instruction adherence, and edge-case handling.",
      "Compare model responses and deliver structured feedback identifying bugs, logical gaps, and code quality issues.",
    ],
  },
  {
    id: "curertech",
    role: "Software Development Engineer",
    company: "Vectorsoft",
    companyUrl: "",
    location: "Hyderabad, India",
    period: "Feb 2024 — Aug 2026",
    type: "Full-time",
    isCurrent: false,
    bullets: [
      "Founding engineer — owned end-to-end architecture, full-stack development, AWS cloud, and releases.",
      "Built responsive customer-facing web apps in Next.js (SSR / SSG) and React, optimizing Core Web Vitals and SEO over REST APIs and WebSockets.",
      "Engineered a multi-tenant backend using a modular monolithic architecture powering REST APIs, WebSockets, and healthcare workflows.",
      "Integrated Stedi and Availity healthcare APIs to automate real-time insurance eligibility checks and claims.",
      "Implemented enterprise auth and HIPAA-aligned security using Auth0 Guardian (push MFA), Okta, AWS Cognito, RBAC, TLS/AES-256 encryption, audit logging, and PHI de-identification.",
      "Migrated AWS HealthLake and DynamoDB to MongoDB, reducing read/write latency while preserving a FHIR-aligned data model.",
      "Built a Redis cache-aside layer, cutting primary DB load by 50% and holding API latency under 100ms.",
      "Operated AWS (S3, Cognito, ECS, ALB, EC2, CloudFront, Route 53) using Docker, SST (IaC), and CI/CD pipelines.",
    ],
  },
  {
    id: "freelance",
    role: "Freelance Software Engineer",
    company: "Self-Employed",
    companyUrl: "",
    location: "Remote",
    period: "Sep 2023 — Jan 2024",
    type: "Freelance",
    isCurrent: false,
    bullets: [
      "Built and deployed the Python/Flask and AWS backend for openstudyai.com, serving a global user base.",
      "Added Redis rate limiting and session caching, and reduced monthly AWS spend by 20% through resource optimization.",
    ],
  },
];

// ---- OPEN SOURCE CONTRIBUTIONS ----
export const openSourceContributions = [
  {
    id: "typescript-ai-agents",
    title: "Open Source Contributor",
    handle: "@jabhiramreddy-code",
    projectCategory: "TypeScript & Full-Stack Open Source Projects",
    platform: "GitHub",
    period: "Nov 2026 — Present",
    isCurrent: true,
    prCount: "Merged PRs",
    githubUrl: "https://github.com/jabhiramreddy-code",
    mergedPrsUrl:
      "https://github.com/search?q=is%3Apr+is%3Amerged+author%3Ajabhiramreddy-code&type=pullrequests",
    tags: [
      "TypeScript",
      "A2A Streaming",
      "Kanban Concurrency",
      "AWS S3Storage",
      "Admin UI",
    ],
    bullets: [
      "Authored and merged pull requests in a TypeScript AI agents platform, fixing backend A2A task streaming/outcome preservation, concurrent Kanban card edits, and provider capability enforcement.",
      "Improved storage factory test reliability using real AWS S3 integration (S3Storage) and shipped admin/settings UI updates.",
    ],
  },
];

// ---- SKILLS ----
export const skillCategories = [
  {
    id: "ai",
    label: "AI Code Evaluation",
    icon: "code",
    skills: ["AI Code Evaluation", "Instruction Adherence", "Edge-Case Analysis", "Model Response Comparison", "Structured Technical Feedback"],
  },
  {
    id: "languages",
    label: "Programming Languages",
    icon: "code",
    skills: ["TypeScript", "JavaScript", "Python", "SQL"],
  },
  {
    id: "frontend",
    label: "Frontend & UI",
    icon: "layout",
    skills: ["Next.js (SSR / SSG)", "React", "Responsive Web Design", "Core Web Vitals", "HTML5 / CSS3", "State Management"],
  },
  {
    id: "frameworks",
    label: "Backend & Frameworks",
    icon: "layers",
    skills: ["Node.js", "Elysia (Bun)", "Express.js", "FastAPI", "Flask", "REST APIs", "WebSockets"],
  },
  {
    id: "databases",
    label: "Databases & Caching",
    icon: "database",
    skills: ["PostgreSQL", "MongoDB", "Redis", "MySQL", "DynamoDB"],
  },
  {
    id: "cloud",
    label: "Cloud & DevOps",
    icon: "cloud",
    skills: ["AWS S3 & Cognito", "AWS ECS & EC2", "CloudFront & Route 53", "ALB", "SST (IaC)", "Docker", "CI/CD", "Linux"],
  },
  {
    id: "domain",
    label: "Integrations & Security",
    icon: "shield",
    skills: ["Stedi", "Availity (Claims & Eligibility)", "Auth0 Guardian (Push MFA)", "Okta", "RBAC", "OAuth 2.0", "JWT", "HL7 FHIR", "HIPAA"],
  },
];

// ---- PROJECTS ----
// The updated resume lists no standalone projects to showcase.
export const projects = [];

// ---- ACHIEVEMENTS ----
export const achievements = [
  {
    id: "codekaze-1st",
    title: "1st of 400+ — CodeKaze 2023",
    description:
      "Ranked 1st among 400+ participants in the college-wide CodeKaze coding competition (2023).",
    icon: "trophy",
    year: "2023",
    color: "gold",
  },
  {
    id: "leetcode-streak",
    title: "200-Day LeetCode Streak",
    description:
      "Sustained a 200-consecutive-day problem-solving streak on LeetCode, demonstrating consistent algorithmic thinking and discipline.",
    icon: "streak",
    year: "",
    color: "cyan",
    link: "https://leetcode.com/J_Abhiram_reddy/",
  },
];

// ---- EDUCATION ----
export const education = [
  {
    id: "vjit",
    institution: "Vidya Jyothi Institute of Technology",
    location: "Hyderabad, India",
    degree: "Bachelor of Technology in Computer Science",
    cgpa: "7.99",
    period: "Aug 2019 — Aug 2023",
  },
];

// ---- NAV LINKS ----
export const navLinks = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "github", label: "GitHub" },
  { id: "skills", label: "Skills" },
  { id: "achievements", label: "Achievements" },
  { id: "contact", label: "Contact" },
];
