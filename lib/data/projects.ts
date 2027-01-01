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
  /** Extended case-study narrative shown in detail view */
  overview: string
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
      "AI marketing automation platform for Instagram & TikTok generating full 1-month content plans, automated publishing, and real-time anti-gambling comment moderation.",
    overview:
      "Gana AI automates end-to-end social media marketing for businesses on Instagram and TikTok. Combining a Laravel and React web platform with Python AI pipelines, it generates complete 1-month content calendars tailored to each business profile, publishes directly to connected accounts, and guards comment sections against online gambling spam in real time.",
    highlights: [
      "Built an AI content planner for Instagram and TikTok that generates full 1-month calendars (captions, images, videos, and posting schedules) based on business profiles with manual editing support.",
      "Implemented automated scheduling and direct publishing integrated with user social media accounts to maintain consistent posting cadences.",
      "Engineered real-time anti-online-gambling comment moderation that automatically detects and removes gambling-promotion comments immediately after posting.",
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
    tagline: "Gamified BISINDO Sign Language Platform + CNN Vision",
    summary:
      "Gamified sign language learning platform built with Laravel, React, and Python featuring a 98%-accuracy CNN model classifying 26 BISINDO hand signs in real time.",
    overview:
      "Signify makes Indonesian Sign Language (BISINDO) learning engaging and interactive by combining gamification mechanics with applied deep learning. Pairing a React frontend and Laravel backend with a Python CNN inference pipeline, learners practice all 26 hand signs with immediate real-time classification feedback.",
    highlights: [
      "Developed a sign language learning platform using Laravel, React, and Python enhanced with gamification elements to boost learner engagement and retention.",
      "Built and integrated a CNN-based machine learning model capable of detecting and classifying 26 BISINDO hand signs in real time with 98% classification accuracy.",
      "Designed approachable, interactive lesson modules allowing beginners to practice hand gestures independently with instant visual feedback.",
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
    tagline: "Multiplayer Quiz Arena for Developers",
    summary:
      "Real-time multiplayer coding quiz platform supporting 20+ concurrent players per room with live WebSocket sync and 10,000+ external API questions.",
    overview:
      "DevQuiz is a real-time multiplayer web platform built for programmers to create rooms, challenge friends, and compete on live leaderboards. Engineered with Laravel, Livewire, and WebSockets to keep question states, countdown timers, and scores synchronized across every connected client.",
    highlights: [
      "Engineered interactive quiz flows and responsive live rooms using Laravel, Livewire, and Tailwind CSS.",
      "Built real-time multiplayer rooms via WebSockets supporting 20+ concurrent participants simultaneously.",
      "Integrated external quiz APIs to dynamically source and categorize 10,000+ programming questions.",
    ],
    category: "Fullstack",
    year: "2025",
    role: "Fullstack Web Developer",
    technologies: ["Laravel", "Livewire", "Tailwind CSS", "WebSocket", "REST API"],
    image: "/images/projects/devquiz.webp",
    githubUrl: "https://github.com/adtyfathan/DevQuiz",
    featured: true,
  },
  {
    slug: "sigesit",
    title: "SIGESIT — Geospatial Data Purchasing System",
    shortTitle: "SIGESIT",
    tagline: "Geospatial Data Purchasing & Survey Platform",
    summary:
      "Public geospatial dataset storefront developed at Badan Informasi Geospasial with verified Midtrans checkout and Chart.js satisfaction analytics.",
    overview:
      "Built during my Fullstack Web Developer internship at Badan Informasi Geospasial (BIG), SIGESIT digitalizes manual geospatial ordering workflows so researchers and institutions can browse, order, and pay for official datasets while giving administrators real-time public service survey analytics.",
    highlights: [
      "Developed a modern, responsive geospatial dataset purchasing workflow using Laravel, Livewire, and Tailwind CSS.",
      "Integrated Midtrans Payment Gateway for secure, automated, and verified online transactions without manual payment checks.",
      "Created public satisfaction survey visualizations and reporting charts with Chart.js.",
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
    tagline: "K–12 E-Learning Platform Backend",
    summary:
      "Laravel backend CRUD modules and efficient Eloquent ORM workflows integrated into an active 200+ table relational SQL database for Sekolah Digiyok.",
    overview:
      "Engineered during my Backend Web Developer internship at Digiyok, this Learning Management System serves elementary through high-school students (SD, SMP, SMA) with structured course workflows built on top of a large-scale production relational database.",
    highlights: [
      "Implemented structured CRUD operations in Laravel on a SQL database integrated cleanly with 200+ relational tables in a live production system.",
      "Built efficient backend database query pipelines across complex relational models using Eloquent ORM.",
      "Collaborated across the engineering team via Git workflows to ship LMS modules reliably on schedule.",
    ],
    category: "Backend",
    year: "2025",
    role: "Backend Web Developer Intern",
    technologies: ["Laravel", "MySQL", "Eloquent ORM", "SQL", "Git"],
    image: "/images/projects/lms.webp",
    githubUrl: "https://github.com/adtyfathan/lms",
    featured: false,
  },
  {
    slug: "autoboost",
    title: "AutoBoost — Car Sales Platform",
    shortTitle: "AutoBoost",
    tagline: "Sports Car Marketplace & Community",
    summary:
      "Fullstack vehicle marketplace built with MongoDB, Express, and Node.js featuring JWT role-based access control, listings, likes, and comments.",
    overview:
      "AutoBoost connects sports car buyers and sellers in an interactive online marketplace. Designed with a clean MVC Node.js/Express backend, JWT authentication separating admin and buyer permissions, and dynamic social features to boost engagement.",
    highlights: [
      "Implemented JWT authentication on Express.js with role-based access control for admins and buyers.",
      "Architected modular backend routes, controllers, and MongoDB models for safe listing and transaction flows.",
      "Built dynamic user interactions including likes, comments, and profile customization.",
    ],
    category: "Fullstack",
    year: "2024",
    role: "Fullstack Developer",
    technologies: ["MongoDB", "Express.js", "Node.js", "JWT"],
    image: "/images/projects/autoboost.webp",
    githubUrl: "https://github.com/adtyfathan/Auto-Boost",
    featured: false,
  },
  {
    slug: "digitscan",
    title: "DigitScan — Handwritten Digit Detector",
    shortTitle: "DigitScan",
    tagline: "CNN-Powered Digit Classification Web App",
    summary:
      "Flask web application running a TensorFlow/Keras CNN model achieving 98% accuracy across drawing canvas, image upload, and live camera inputs.",
    overview:
      "DigitScan brings deep learning inference to the browser through a lightweight Flask web service. Users can draw digits on an interactive HTML5 canvas, upload handwritten photos, or capture from their device camera for instant classification.",
    highlights: [
      "Trained and tuned a Convolutional Neural Network (CNN) with TensorFlow & Keras reaching 98% accuracy.",
      "Built a multi-input Flask web interface supporting freehand canvas drawing, file upload, and live camera.",
      "Implemented image preprocessing pipelines to normalize stroke thickness, contrast, and centering before inference.",
    ],
    category: "AI / ML",
    year: "2024",
    role: "ML & Fullstack Developer",
    technologies: ["Python", "Flask", "TensorFlow", "Keras", "CNN"],
    image: "/images/projects/digitscan.webp",
    githubUrl: "https://github.com/adtyfathan/DigitScan",
    featured: false,
  },
  {
    slug: "nutralis",
    title: "Nutralis — Food Nutrition Detector",
    shortTitle: "Nutralis",
    tagline: "Mobile Food Recognition & Nutrition Tracker",
    summary:
      "Native Android application built with Kotlin, Firebase, and computer vision APIs to analyze meal nutrition and guide daily dietary decisions.",
    overview:
      "Nutralis helps users make informed dietary choices directly from their phone. Built natively in Kotlin with Firebase cloud sync and computer vision food detection APIs, the app scans meals and breaks down key nutritional insights.",
    highlights: [
      "Built native Android screens and camera scan workflows in Kotlin for fast meal logging.",
      "Integrated computer vision and nutrition APIs to identify food items and estimate macro breakdowns.",
      "Connected Firebase for user authentication and persistent personal nutrition history.",
    ],
    category: "Mobile",
    year: "2024",
    role: "Android Developer",
    technologies: ["Kotlin", "Firebase", "Computer Vision", "REST API"],
    image: "/images/projects/nutralis.webp",
    githubUrl: "https://github.com/adtyfathan/nutralis",
    featured: false,
  },
  {
    slug: "luna",
    title: "LUNA — SME Networking Platform",
    shortTitle: "LUNA",
    tagline: "Business Collaboration Hub for SMEs",
    summary:
      "Fullstack networking web platform built with Laravel, Livewire, and MySQL connecting small and medium enterprises for partnerships and growth.",
    overview:
      "LUNA provides small and medium-sized enterprises with a dedicated space to showcase business profiles, discover compatible partners, and collaborate on joint initiatives through reactive Livewire interfaces backed by MySQL.",
    highlights: [
      "Built reactive business discovery and networking workflows using Laravel, Livewire, and Tailwind CSS.",
      "Designed relational MySQL schemas to organize SME profiles, partnership requests, and community updates.",
      "Delivered clean, mobile-friendly interfaces focused on clarity for non-technical business owners.",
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
    tagline: "Lightweight Browser Pie Chart Builder",
    summary:
      "Zero-dependency browser utility crafted with vanilla HTML, CSS, and JavaScript for generating customizable pie charts ready for presentations.",
    overview:
      "PieGen is a fast, distraction-free client-side visualization tool built purely with standard web technologies. Users enter data slices, customize colors and labels in real time, and produce clean charts for reports and slides.",
    highlights: [
      "Implemented real-time chart rendering and dynamic slice calculations in vanilla JavaScript.",
      "Built an intuitive, zero-setup interface for editing labels, values, and custom color palettes.",
      "Kept the entire utility lightweight with zero runtime frameworks or external build overhead.",
    ],
    category: "Frontend",
    year: "2023",
    role: "Frontend Developer",
    technologies: ["HTML", "CSS", "JavaScript"],
    image: "/images/projects/pie.webp",
    githubUrl: "https://github.com/adtyfathan/Pie-Chart-Maker",
    featured: false,
  },
]

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug)
}
