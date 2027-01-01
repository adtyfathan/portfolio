export type TechCategoryId = "frontend" | "backend" | "database" | "languages"
export type TechFilterId = "core" | TechCategoryId

export interface TechItem {
  id: string
  name: string
  category: TechCategoryId
  categoryLabel: string
  /**
   * Optional path in /public/images/tech/.
   * When omitted, an editorial typographic monogram card renders instead.
   */
  icon?: string
  /** 2-letter editorial monogram fallback */
  monogram: string
  /** Concise capability cue displayed beneath the active orbital title */
  tagline: string
  /** Featured inside the default "Core" circular split-roll */
  core?: boolean
}

export interface TechCategoryMeta {
  id: TechCategoryId
  number: string
  label: string
  shortLabel: string
}

export const techStackHeader = {
  index: "03",
  eyebrow: "Tech Stack",
  heading: "Tech Stack",
} as const

export const techCategories: TechCategoryMeta[] = [
  { id: "frontend", number: "01", label: "Frontend", shortLabel: "Frontend" },
  { id: "backend", number: "02", label: "Backend", shortLabel: "Backend" },
  { id: "database", number: "03", label: "Database", shortLabel: "Database" },
  {
    id: "languages",
    number: "04",
    label: "Languages & Tools",
    shortLabel: "Languages",
  },
]

export const techItems: TechItem[] = [
  /* ----------------------------- Frontend (8) ----------------------------- */
  {
    id: "nextjs",
    name: "Next.js",
    category: "frontend",
    categoryLabel: "Frontend",
    icon: "/images/tech/nextjs.webp",
    monogram: "NX",
    tagline: "App Router · SSR & SSG",
    core: true,
  },
  {
    id: "typescript",
    name: "TypeScript",
    category: "frontend",
    categoryLabel: "Frontend",
    icon: "/images/tech/typescript.webp",
    monogram: "TS",
    tagline: "End-to-end type safety",
    core: true,
  },
  {
    id: "react",
    name: "React.js",
    category: "frontend",
    categoryLabel: "Frontend",
    icon: "/images/tech/react.webp",
    monogram: "RC",
    tagline: "Interactive component UI",
    core: true,
  },
  {
    id: "tailwind",
    name: "Tailwind CSS",
    category: "frontend",
    categoryLabel: "Frontend",
    icon: "/images/tech/tailwind.webp",
    monogram: "TW",
    tagline: "Design tokens & responsive CSS",
    core: true,
  },
  {
    id: "livewire",
    name: "Livewire",
    category: "frontend",
    categoryLabel: "Frontend",
    icon: "/images/tech/livewire.webp",
    monogram: "LW",
    tagline: "Reactive Laravel interfaces",
  },
  {
    id: "javascript",
    name: "JavaScript",
    category: "frontend",
    categoryLabel: "Frontend",
    icon: "/images/tech/js.webp",
    monogram: "JS",
    tagline: "ESNext browser & runtime",
  },
  {
    id: "html",
    name: "HTML5",
    category: "frontend",
    categoryLabel: "Frontend",
    icon: "/images/tech/html.webp",
    monogram: "HT",
    tagline: "Semantic & accessible markup",
  },
  {
    id: "css",
    name: "CSS3",
    category: "frontend",
    categoryLabel: "Frontend",
    icon: "/images/tech/css.webp",
    monogram: "CS",
    tagline: "Grid, motion & fluid layout",
  },

  /* ----------------------------- Backend (7) ------------------------------ */
  {
    id: "nestjs",
    name: "NestJS",
    category: "backend",
    categoryLabel: "Backend",
    icon: "/images/tech/nest.webp",
    monogram: "NS",
    tagline: "Modular TypeScript APIs & ERP",
    core: true,
  },
  {
    id: "laravel",
    name: "Laravel",
    category: "backend",
    categoryLabel: "Backend",
    icon: "/images/tech/laravel.webp",
    monogram: "LV",
    tagline: "Eloquent · Reverb · WebSockets",
    core: true,
  },
  {
    id: "nodejs",
    name: "Node.js",
    category: "backend",
    categoryLabel: "Backend",
    icon: "/images/tech/node.webp",
    monogram: "ND",
    tagline: "Event-driven APIs & services",
    core: true,
  },
  {
    id: "express",
    name: "Express.js",
    category: "backend",
    categoryLabel: "Backend",
    icon: "/images/tech/express.webp",
    monogram: "EX",
    tagline: "REST APIs & JWT auth",
  },
  {
    id: "php",
    name: "PHP",
    category: "backend",
    categoryLabel: "Backend",
    icon: "/images/tech/php.webp",
    monogram: "PH",
    tagline: "Server-side web engineering",
  },
  {
    id: "adonis",
    name: "AdonisJS",
    category: "backend",
    categoryLabel: "Backend",
    icon: "/images/tech/adonis.webp",
    monogram: "AD",
    tagline: "Structured TypeScript backend",
  },
  {
    id: "python",
    name: "Python",
    category: "backend",
    categoryLabel: "Backend & AI",
    icon: "/images/tech/python.webp",
    monogram: "PY",
    tagline: "AIoT · TensorFlow · OpenCV",
    core: true,
  },

  /* ----------------------------- Database (5) ----------------------------- */
  {
    id: "postgresql",
    name: "PostgreSQL",
    category: "database",
    categoryLabel: "Database",
    icon: "/images/tech/postgresql.webp",
    monogram: "PG",
    tagline: "Relational & geospatial queries",
    core: true,
  },
  {
    id: "mysql",
    name: "MySQL",
    category: "database",
    categoryLabel: "Database",
    icon: "/images/tech/mysql.webp",
    monogram: "MY",
    tagline: "200+ table production schemas",
    core: true,
  },
  {
    id: "mongodb",
    name: "MongoDB",
    category: "database",
    categoryLabel: "Database",
    icon: "/images/tech/mongodb.webp",
    monogram: "MG",
    tagline: "Document data modeling",
  },
  {
    id: "supabase",
    name: "Supabase",
    category: "database",
    categoryLabel: "Database",
    icon: "/images/tech/supabase.webp",
    monogram: "SB",
    tagline: "Postgres, auth & realtime",
  },
  {
    id: "firebase",
    name: "Firebase",
    category: "database",
    categoryLabel: "Database",
    icon: "/images/tech/firebase.webp",
    monogram: "FB",
    tagline: "Cloud backend for mobile apps",
  },

  /* ------------------------ Languages & Tools (6) ------------------------- */
  {
    id: "git",
    name: "Git",
    category: "languages",
    categoryLabel: "Tools",
    icon: "/images/tech/git.webp",
    monogram: "GT",
    tagline: "Version control & team workflows",
    core: true,
  },
  {
    id: "c",
    name: "C",
    category: "languages",
    categoryLabel: "Languages",
    icon: "/images/tech/c.webp",
    monogram: "C",
    tagline: "Systems & OS fundamentals",
  },
  {
    id: "cpp",
    name: "C++",
    category: "languages",
    categoryLabel: "Languages",
    icon: "/images/tech/cpp.webp",
    monogram: "C+",
    tagline: "Algorithms & data structures",
  },
  {
    id: "java",
    name: "Java",
    category: "languages",
    categoryLabel: "Languages",
    icon: "/images/tech/java.webp",
    monogram: "JV",
    tagline: "Object-oriented architecture",
  },
  {
    id: "kotlin",
    name: "Kotlin",
    category: "languages",
    categoryLabel: "Mobile",
    icon: "/images/tech/kotlin.webp",
    monogram: "KT",
    tagline: "Native Android applications",
  },
  {
    id: "dart",
    name: "Dart",
    category: "languages",
    categoryLabel: "Mobile",
    icon: "/images/tech/dart.webp",
    monogram: "DT",
    tagline: "Cross-platform UI with Flutter",
  },
]

export const techFilters: {
  id: TechFilterId
  label: string
  count: number
}[] = [
  {
    id: "core",
    label: "Core",
    count: techItems.filter((item) => item.core).length,
  },
  ...techCategories.map((category) => ({
    id: category.id as TechFilterId,
    label: category.shortLabel,
    count: techItems.filter((item) => item.category === category.id).length,
  })),
]

export function getTechItemsByFilter(filter: TechFilterId): TechItem[] {
  if (filter === "core") {
    return techItems.filter((item) => item.core)
  }
  return techItems.filter((item) => item.category === filter)
}
