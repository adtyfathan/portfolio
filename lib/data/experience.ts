export interface ExperienceItem {
  id: string
  /** Short monumental wordmark displayed on the right of the ledger row */
  wordmark: string
  /** Full institution or company name shown in the expanded metadata */
  company: string
  role: string
  type: "work" | "organization"
  duration: string
  /** Completion month (YYYY-MM) used to sort newest experiences first */
  endDate: string
  location: string
  industry: string
  logo: string
  /** Full-bleed architectural/workspace photograph for card media and stage crossfade */
  backgroundImage: string
  link?: {
    label: string
    href: string
  }
  summary: string[]
  technologies: string[]
  /** Approximate tenure length in months for watercolour stroke reach */
  tenureMonths: number
  /** End year for watercolour dryness calculation */
  endYear: number
}

export const experienceHeader = {
  index: "02",
  eyebrow: "Experience",
  heading: "Experience",
  intro:
    "Hands-on engineering across enterprise ERP & AIoT systems, government geospatial platforms, large-scale LMS backends, and university laboratory instruction.",
} as const

const rawExperiences: ExperienceItem[] = [
  {
    id: "wiratek",
    wordmark: "Wiratek",
    company: "Wiratek Solusi Asia",
    role: "Junior Fullstack Developer",
    type: "work",
    duration: "May 2026 – Present",
    endDate: "9999-12",
    location: "Purwokerto, Indonesia",
    industry: "IT Services & Consulting",
    logo: "/images/experience/wiratek.webp",
    backgroundImage: "/images/experience/wiratek_bg.webp",
    summary: [
      "Developed an internal ERP system for a state-owned (BUMN) social insurance client using NestJS and Next.js, optimizing large-scale database processing (>1M records) to cut execution time by 90%.",
      "Engineered a Python-based AIoT Smart Lighting system integrated with WhatsApp, enabling natural-language brightness control with sub-second (<1s) response times.",
      "Built a telecommunications enterprise ERP implementing Role-Based Access Control (RBAC) and permission management across 8 user roles to ensure data security.",
    ],
    technologies: [
      "NestJS",
      "Next.js",
      "Python",
      "RBAC",
      "WhatsApp API",
      "AIoT",
    ],
    tenureMonths: 8,
    endYear: 2026,
  },
  {
    id: "lab-unsoed",
    wordmark: "Lab UNSOED",
    company: "Lab Informatika UNSOED",
    role: "Web Programming Laboratory Assistant",
    type: "work",
    duration: "Sep 2025 – Jun 2026",
    endDate: "2026-06",
    location: "Purwokerto, Indonesia",
    industry: "Web Programming Education",
    logo: "/images/experience/lab.webp",
    backgroundImage: "/images/experience/lab_bg.webp",
    summary: [
      "Mentored 40+ Informatics undergraduates in Web Programming laboratory sessions, strengthening practical mastery of HTML, CSS, JavaScript, PHP, and frontend-backend integration.",
      "Designed and delivered interactive learning materials with targeted project feedback, guiding 95% of students to complete practical assignments with top results.",
    ],
    technologies: ["HTML", "CSS", "JavaScript", "PHP", "Teaching"],
    tenureMonths: 10,
    endYear: 2026,
  },
  {
    id: "big",
    wordmark: "BIG",
    company: "Badan Informasi Geospasial",
    role: "Fullstack Web Developer Intern",
    type: "work",
    duration: "Jul – Aug 2025",
    endDate: "2025-08",
    location: "Bogor, Indonesia",
    industry: "Geospatial & GovTech",
    logo: "/images/experience/big.webp",
    backgroundImage: "/images/experience/big_bg.webp",
    link: {
      label: "SIGESIT Project",
      href: "#projects",
    },
    summary: [
      "Developed SIGESIT, a geospatial data purchasing system using Laravel and Livewire to digitalize manual ordering workflows and accelerate data requests for users.",
      "Integrated the Midtrans Payment Gateway supporting multiple payment methods, automating real-time transaction verification without manual payment receipt checks.",
    ],
    technologies: ["Laravel", "Livewire", "Midtrans", "Chart.js", "MySQL"],
    tenureMonths: 2,
    endYear: 2025,
  },
  {
    id: "digiyok",
    wordmark: "Digiyok",
    company: "Digiyok",
    role: "Backend Web Developer Intern",
    type: "work",
    duration: "Apr – Jun 2025",
    endDate: "2025-06",
    location: "Purwokerto, Indonesia",
    industry: "EdTech / LMS",
    logo: "/images/experience/digiyok.webp",
    backgroundImage: "/images/experience/digiyok_bg.webp",
    link: {
      label: "Digiyok LMS Project",
      href: "#projects",
    },
    summary: [
      "Developed a Learning Management System (Sekolah Digiyok) using Laravel and integrated new backend modules seamlessly into a live system spanning 200+ relational tables.",
      "Built efficient backend data workflows with Eloquent ORM and collaborated across the team using Git workflows to release LMS features on schedule.",
    ],
    technologies: [
      "Laravel",
      "MySQL (200+ Tables)",
      "Eloquent ORM",
      "Git",
      "SQL",
    ],
    tenureMonths: 3,
    endYear: 2025,
  },
]

export const experiences: ExperienceItem[] = [...rawExperiences].sort((a, b) =>
  b.endDate.localeCompare(a.endDate)
)
