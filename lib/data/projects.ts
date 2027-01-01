export type ProjectCategory =
  | "Fullstack"
  | "Backend"
  | "AI / ML"
  | "Mobile"
  | "Frontend"

export interface Project {
  slug: string
  title: string
  /** Compact label for WorksWheel display, index, and cards */
  shortTitle: string
  tagline: string
  /** Concise 1-2 line summary shown on the wheel dossier and grid cards */
  summary: string
  /** Detailed narrative description shown in the project detail modal */
  description: string
  /** Concrete engineering highlights and outcomes */
  highlights: string[]
  category: ProjectCategory
  year: string
  role: string
  technologies: string[]
  image: string
  githubUrl: string
  demoUrl?: string
  featured: boolean
}

export const projectsHeader = {
  index: "04",
  eyebrow: "Selected Works",
  heading: "Projects",
} as const

export const projects: Project[] = [
  {
    slug: "gana-ai",
    title: "Gana AI — AI Social Media Marketing Automation",
    shortTitle: "Gana AI",
    tagline: "AI-Powered Social Media Marketing Automation Platform",
    summary:
      "AI social media automation platform for content planning, post generation, 1-month scheduled publishing, and real-time online gambling comment blocking.",
    description:
      "Built with Laravel, React, and Python, Gana AI is an AI-powered social media automation platform that streamlines content planning, post generation, and scheduled publishing up to one month in advance. It also includes an automated online-gambling guard that detects and blocks gambling-related spam comments across connected user social media accounts in real time.",
    highlights: [
      "Built an AI content planner and post generator that creates full 1-month publishing schedules tailored to each user's social media needs.",
      "Implemented automated scheduling and direct publishing workflows to maintain consistent posting cadences across connected accounts.",
      "Engineered a real-time online-gambling guard that automatically detects and blocks gambling-related spam comments on user social media accounts.",
    ],
    category: "AI / ML",
    year: "2026",
    role: "Fullstack & AI Developer",
    technologies: [
      "Laravel",
      "React",
      "Python",
      "AI / LLM API",
      "Instagram & TikTok API",
    ],
    image: "/images/projects/gana.webp",
    githubUrl: "https://github.com/adtyfathan/GanaAI",
    featured: true,
  },
  {
    slug: "signify",
    title: "Signify — Sign Language Learning Website",
    shortTitle: "Signify",
    tagline: "AI-Assisted Sign Language Learning & Gesture Quiz Platform",
    summary:
      "Sign language learning platform built with Laravel, React, and Python featuring live AI gesture recognition, practice sessions, and camera-based quizzes.",
    description:
      "Built with Laravel, React, and Python, Signify is a sign language learning platform powered by an AI vision model that lets users learn by directly performing hand gestures. It features guided practice sessions and interactive camera-based quizzes where user gestures are evaluated in real time by AI.",
    highlights: [
      "Developed an interactive sign language learning platform using Laravel, React, and Python integrated with a live AI gesture recognition model.",
      "Built guided practice modules allowing learners to perform hand signs directly in front of their camera with real-time AI feedback.",
      "Implemented interactive camera-based quizzes that automatically evaluate user hand gestures through AI classification.",
    ],
    category: "AI / ML",
    year: "2025",
    role: "Fullstack & ML Developer",
    technologies: ["Laravel", "React", "Python", "CNN", "Computer Vision"],
    image: "/images/projects/signify.webp",
    githubUrl: "https://github.com/adtyfathan/signify",
    featured: true,
  },
  {
    slug: "devquiz",
    title: "DevQuiz — Multiplayer Quiz Website",
    shortTitle: "DevQuiz",
    tagline: "Solo & Multiplayer Programming Quiz Platform",
    summary:
      "Programming quiz platform built with Laravel, Livewire, and QuizAPI offering 10,000+ questions across solo practice and up to 10-player live multiplayer rooms.",
    description:
      "Built with Laravel, Livewire, and external QuizAPI integration, DevQuiz is a programming learning platform designed to challenge developers with over 10,000 varied coding questions. Users can sharpen their skills through solo practice quizzes or compete in real-time multiplayer sessions supporting up to 10 concurrent players.",
    highlights: [
      "Engineered interactive solo and live multiplayer quiz flows using Laravel, Livewire, and Tailwind CSS.",
      "Built real-time multiplayer rooms supporting up to 10 concurrent users competing simultaneously.",
      "Integrated the external QuizAPI to dynamically source and categorize over 10,000 programming questions.",
    ],
    category: "Fullstack",
    year: "2025",
    role: "Fullstack Web Developer",
    technologies: ["Laravel", "Livewire", "Tailwind CSS", "WebSocket", "QuizAPI"],
    image: "/images/projects/devquiz.webp",
    githubUrl: "https://github.com/adtyfathan/DevQuiz",
    featured: true,
  },
  {
    slug: "sigesit",
    title: "SIGESIT — Geospatial Data Purchasing System",
    shortTitle: "SIGESIT",
    tagline: "Geospatial Data Purchasing & Visualization Platform",
    summary:
      "Geospatial data purchasing platform built with Laravel and Livewire featuring Midtrans checkout verification and interactive Chart.js data visualizations.",
    description:
      "Built with Laravel, Livewire, and Midtrans as the payment gateway, SIGESIT is a geospatial data purchasing platform that streamlines dataset browsing and online checkout with automated payment verification. It also provides interactive data visualizations powered by Chart.js to present service and survey insights clearly.",
    highlights: [
      "Developed a responsive geospatial dataset browsing and purchasing workflow using Laravel, Livewire, and Tailwind CSS.",
      "Integrated Midtrans Payment Gateway for secure online checkout and automated transaction verification.",
      "Built interactive data visualizations and reporting charts using Chart.js.",
    ],
    category: "Fullstack",
    year: "2025",
    role: "Fullstack Web Developer Intern",
    technologies: ["Laravel", "Livewire", "Tailwind CSS", "Midtrans", "Chart.js"],
    image: "/images/projects/sigesit.webp",
    githubUrl: "https://github.com/adtyfathan/sigesit",
    featured: true,
  },
  {
    slug: "digiyok-lms",
    title: "Digiyok LMS — Learning Management System",
    shortTitle: "Digiyok LMS",
    tagline: "Partner School LMS for Students & Teachers",
    summary:
      "PHP-based Learning Management System for Digiyok partner schools unifying learning materials, practice questions, quizzes, and attendance across student and teacher roles.",
    description:
      "Built with PHP, Digiyok LMS is a Learning Management System designed for partner schools affiliated with Digiyok. The platform unifies learning materials, practice questions, quizzes, and attendance tracking within a single system tailored to two integrated user roles: students and teachers.",
    highlights: [
      "Developed core LMS modules in PHP covering learning materials, practice questions, quizzes, and attendance tracking for partner schools.",
      "Structured role-based workflows integrating two primary user types—students and teachers—within one unified platform.",
      "Built and maintained reliable relational database operations across a live production schema spanning 200+ tables.",
    ],
    category: "Backend",
    year: "2025",
    role: "Backend Web Developer Intern",
    technologies: ["PHP", "Laravel", "MySQL", "SQL", "Git"],
    image: "/images/projects/lms.webp",
    githubUrl: "https://github.com/adtyfathan/lms",
    featured: false,
  },
  {
    slug: "autoboost",
    title: "AutoBoost — Car Sales Platform",
    shortTitle: "AutoBoost",
    tagline: "Interactive Sports Car Catalog & Marketplace",
    summary:
      "Interactive sports car catalog and marketplace website built with React for browsing performance vehicles with dynamic UI interactions.",
    description:
      "Built with React, AutoBoost is an interactive sports car catalog and marketplace website for browsing and exploring performance vehicles. It delivers a responsive, engaging storefront experience with dynamic listing exploration and interactive UI features.",
    highlights: [
      "Built a responsive sports car catalog and marketplace interface using React with reusable UI components.",
      "Implemented interactive browsing, filtering, and vehicle detail views to make exploring listings fast and engaging.",
      "Crafted smooth interactive UI behaviors focused on clean presentation of performance vehicle showcases.",
    ],
    category: "Frontend",
    year: "2024",
    role: "Frontend Developer",
    technologies: ["React", "JavaScript", "HTML", "CSS"],
    image: "/images/projects/autoboost.webp",
    githubUrl: "https://github.com/adtyfathan/Auto-Boost",
    featured: false,
  },
  {
    slug: "digitscan",
    title: "DigitScan — Handwritten Digit Detector",
    shortTitle: "DigitScan",
    tagline: "Computer Vision Digit Recognition App",
    summary:
      "Python computer vision application that predicts user-submitted digits across image uploads, live camera capture, and an interactive drawing canvas.",
    description:
      "Built with Python, DigitScan is a handwritten digit recognition application powered by computer vision to predict user-submitted digits accurately. Users can test and classify digits flexibly through three input modes: image uploads, live camera capture, and an interactive drawing canvas.",
    highlights: [
      "Built a Python computer vision model trained with TensorFlow & Keras to accurately predict handwritten digits.",
      "Implemented multi-input digit recognition supporting image uploads, live camera capture, and an interactive drawing canvas.",
      "Added image preprocessing pipelines to normalize stroke thickness, contrast, and centering before inference.",
    ],
    category: "AI / ML",
    year: "2024",
    role: "ML & Fullstack Developer",
    technologies: ["Python", "Flask", "TensorFlow", "Keras", "Computer Vision"],
    image: "/images/projects/digitscan.webp",
    githubUrl: "https://github.com/adtyfathan/DigitScan",
    featured: false,
  },
  {
    slug: "nutralis",
    title: "Nutralis — Food Nutrition Detector",
    shortTitle: "Nutralis",
    tagline: "Barcode-Based Packaged Food Nutrition Analyzer",
    summary:
      "Flutter mobile application that scans packaged food barcodes and fetches nutritional facts and analysis from the Open Food Facts API.",
    description:
      "Built with Flutter, Nutralis is a mobile application that helps users inspect nutritional facts and analyze packaged food products simply by scanning their barcodes. By combining an integrated barcode scanner with the Open Food Facts API, the app delivers instant, actionable nutrition insights for everyday dietary decisions.",
    highlights: [
      "Built a cross-platform mobile experience in Flutter focused on quick, frictionless packaged food lookup.",
      "Integrated a real-time barcode scanner allowing users to identify packaged food products instantly.",
      "Connected the Open Food Facts API to retrieve and present clear nutritional content and dietary analysis.",
    ],
    category: "Mobile",
    year: "2024",
    role: "Mobile Developer",
    technologies: ["Flutter", "Dart", "Barcode Scanner", "Open Food Facts API"],
    image: "/images/projects/nutralis.webp",
    githubUrl: "https://github.com/adtyfathan/nutralis",
    featured: false,
  },
  {
    slug: "luna",
    title: "LUNA — SME & Job Seeker Collaboration Portal",
    shortTitle: "LUNA",
    tagline: "Centralized Collaboration Portal for SMEs & Job Seekers",
    summary:
      "Centralized collaboration web portal built with Laravel and Livewire connecting SMEs (UMKM) and job seekers in one unified platform.",
    description:
      "Built with Laravel and Livewire, LUNA is a centralized collaboration portal designed to connect SMEs (UMKM) and job seekers. The platform simplifies discovery, outreach, and partnership workflows so small businesses and talent can collaborate effectively in one place.",
    highlights: [
      "Built reactive collaboration and discovery workflows using Laravel, Livewire, and Tailwind CSS.",
      "Created a centralized portal connecting SMEs (UMKM) and job seekers to streamline opportunities and partnerships.",
      "Designed clean, accessible interfaces tailored for both small business owners and job applicants.",
    ],
    category: "Fullstack",
    year: "2024",
    role: "Fullstack Web Developer",
    technologies: ["Laravel", "Livewire", "MySQL", "Tailwind CSS"],
    image: "/images/projects/luna.webp",
    githubUrl: "https://github.com/adtyfathan/luna",
    featured: false,
  },
  {
    slug: "piegen",
    title: "PieGen — Pie Chart Generator",
    shortTitle: "PieGen",
    tagline: "Interactive Browser Pie Chart Generator",
    summary:
      "Interactive JavaScript web app that dynamically generates customizable pie charts directly from user-input data.",
    description:
      "Built with JavaScript, PieGen is an interactive web tool that dynamically generates customizable pie charts from user-provided data. Users can enter labels and values directly in the browser to produce clean, ready-to-use visual charts without external dependencies.",
    highlights: [
      "Implemented dynamic pie chart generation and real-time slice calculations in JavaScript.",
      "Built an interactive input interface for entering custom labels, values, and color palettes.",
      "Kept the utility lightweight and fast in the browser with zero external framework overhead.",
    ],
    category: "Frontend",
    year: "2023",
    role: "Frontend Developer",
    technologies: ["JavaScript", "HTML", "CSS"],
    image: "/images/projects/pie.webp",
    githubUrl: "https://github.com/adtyfathan/Pie-Chart-Maker",
    featured: false,
  },
]

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug)
}
