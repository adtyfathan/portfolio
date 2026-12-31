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
    "Hands-on engineering across government geospatial systems, large-scale LMS backends, and university laboratory instruction.",
} as const

const rawExperiences: ExperienceItem[] = [
  {
    id: "lab-unsoed",
    wordmark: "Lab UNSOED",
    company: "Lab Informatika UNSOED",
    role: "Informatics Laboratory Assistant",
    type: "work",
    duration: "Feb – Dec 2025",
    endDate: "2025-12",
    location: "Purbalingga / Purwokerto, ID",
    industry: "Web Development & Operating Systems",
    logo: "/images/experience/lab.webp",
    backgroundImage: "/images/experience/lab_bg.webp",
    summary: [
      "Guided 40+ Informatics undergraduates through hands-on Operating Systems and Web Programming practical sessions at Universitas Jenderal Soedirman.",
      "Led live debugging walkthroughs, interactive lab exercises, and structured code reviews — helping 95% of participating students achieve top final grades.",
    ],
    technologies: [
      "Teaching",
      "Web Development",
      "Operating Systems",
      "JavaScript",
      "PHP",
    ],
    tenureMonths: 11,
    endYear: 2025,
  },
  {
    id: "big",
    wordmark: "BIG",
    company: "Badan Informasi Geospasial",
    role: "Full Stack Web Developer Intern",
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
      "Engineered SIGESIT, a geospatial data purchasing platform built with Laravel and Livewire to streamline public geospatial data orders.",
      "Integrated the Midtrans payment gateway for verified online checkout and built interactive public satisfaction survey dashboards with Chart.js.",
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
    location: "Remote · Purwokerto",
    industry: "EdTech / LMS",
    logo: "/images/experience/digiyok.webp",
    backgroundImage: "/images/experience/digiyok_bg.webp",
    link: {
      label: "Digiyok LMS Project",
      href: "#projects",
    },
    summary: [
      "Developed backend features for Sekolah Digiyok, a Learning Management System built with Laravel and Laravel Reverb for real-time updates.",
      "Integrated new workflows into an existing relational MySQL database spanning 200+ tables using Eloquent ORM while collaborating across the team with Git.",
    ],
    technologies: [
      "Laravel",
      "Reverb",
      "MySQL (200+ Tables)",
      "Eloquent ORM",
      "Git",
    ],
    tenureMonths: 3,
    endYear: 2025,
  },
  {
    id: "hmif-unsoed",
    wordmark: "HMIF UNSOED",
    company: "Himpunan Mahasiswa Informatika UNSOED",
    role: "Staff, Science & Technology Division",
    type: "organization",
    duration: "Mar – Dec 2024",
    endDate: "2024-12",
    location: "Purwokerto, Indonesia",
    industry: "Student Organization",
    logo: "/images/experience/unsoed.webp",
    backgroundImage: "/images/experience/unsoed_bg.webp",
    summary: [
      "Served as a staff member in the Science & Technology Division of Himpunan Mahasiswa Informatika (HMIF) Universitas Jenderal Soedirman.",
      "Contributed to technical workshops, student developer initiatives, and academic technology events across the Informatics department.",
    ],
    technologies: ["Tech Community", "Workshops", "Teamwork"],
    tenureMonths: 10,
    endYear: 2024,
  },
]

export const experiences: ExperienceItem[] = [...rawExperiences].sort((a, b) =>
  b.endDate.localeCompare(a.endDate)
)
