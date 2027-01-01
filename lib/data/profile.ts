export interface HeroNavItem {
  label: string
  href: string
  active?: boolean
}

export type DossierArt = "automation" | "vision" | "quiz" | "geo"

export interface HeroDossier {
  slug: string
  label: string
  title: string
  coverLines: string[]
  topics: string[]
  art: DossierArt
  colors: {
    cover: string
    type: string
    spine: string
  }
  chapter: string
  chapterTitle: string
  text: string
  href: string
}

export interface HeroDispatch {
  eyebrow: string
  greeting: string
  stamp: string
  postmark: string
  seal: string
  sealing: string
  messages: string[]
  counter: string
}

export interface HeroSocialLink {
  label: string
  href: string
  external?: boolean
}

export const profile = {
  fullName: "Aditya Fathan Naufaldi",
  displayName: "Aditya Fathan",
  name: {
    first: "Aditya",
    last: "Fathan",
  },
  brand: {
    name: "About",
    href: "#about",
  },
  status: {
    detail: "Jakarta, ID",
  },
  role: "Fullstack Web Developer",
  location: "Jakarta, Indonesia",
  email: "adtyfathan04@gmail.com",
  phone: "+62 895-2285-2832",
  cvUrl: "/docs/Aditya-Fathan-CV.pdf",
  cvFileName: "Aditya-Fathan-CV.pdf",
  portrait: {
    src: "/images/profile/hero-img.webp",
    alt: "Aditya Fathan Naufaldi",
    width: 1696,
    height: 1743,
  },
} as const

export const heroNav: {
  left: HeroNavItem[]
  right: HeroNavItem[]
} = {
  left: [
    { label: "Experience", href: "#experience" },
    { label: "Stack", href: "#tech-stack" },
  ],
  right: [
    { label: "Projects", href: "#projects" },
    { label: "Contact", href: "#contact" },
  ],
}

export const heroIntro = {
  roles: ["Fullstack", "Mobile", "AI Engineering"],
  headline: ["Building scalable", "web systems &", "smart products."],
  description:
    "Informatics student & Fullstack Web Developer in Jakarta, shipping enterprise ERP systems, real-time apps, and AI tools.",
  secondaryAction: {
    label: "Download CV",
    href: profile.cvUrl,
    download: profile.cvFileName,
  },
} as const

export const heroDossiers: HeroDossier[] = [
  {
    slug: "gana-ai",
    label: "AI Automation",
    title: "Gana AI",
    coverLines: ["Gana", "AI", "Studio"],
    topics: ["Laravel", "AI / LLM"],
    art: "automation",
    colors: {
      cover: "#d3e6f1",
      type: "#182733",
      spine: "#4b83a6",
    },
    chapter: "Case Study 01",
    chapterTitle: "Auto Marketing",
    text: "AI social media automation for Instagram & TikTok generating 1-month content plans, auto-publishing, and real-time anti-gambling moderation.",
    href: "#projects",
  },
  {
    slug: "signify",
    label: "Fullstack + AI",
    title: "Signify",
    coverLines: ["Signify", "Vision", "Web"],
    topics: ["React", "CNN 98%"],
    art: "vision",
    colors: {
      cover: "#e2daf0",
      type: "#241d33",
      spine: "#7c67ad",
    },
    chapter: "Case Study 02",
    chapterTitle: "Sign Vision",
    text: "Gamified sign-language learning web app built with Laravel, React, and a 98%-accuracy Python CNN classifying 26 BISINDO signs live.",
    href: "#projects",
  },
  {
    slug: "devquiz",
    label: "Flagship Build",
    title: "DevQuiz",
    coverLines: ["Dev", "Quiz", "Arena"],
    topics: ["Laravel", "WebSocket"],
    art: "quiz",
    colors: {
      cover: "#f8dccb",
      type: "#2b1d17",
      spine: "#ff4829",
    },
    chapter: "Case Study 03",
    chapterTitle: "Live Arena",
    text: "Real-time multiplayer quiz platform engineered with Laravel, Livewire, WebSockets, and REST APIs for instant room sync.",
    href: "#projects",
  },
  {
    slug: "sigesit",
    label: "Gov Internship",
    title: "SIGESIT",
    coverLines: ["SIGESIT", "Geo", "Store"],
    topics: ["Midtrans", "Chart.js"],
    art: "geo",
    colors: {
      cover: "#d3e3d2",
      type: "#1b281d",
      spine: "#5a8a63",
    },
    chapter: "Case Study 04",
    chapterTitle: "Geospatial",
    text: "Geospatial data purchasing system built at BIG with Laravel, Livewire, verified Midtrans checkout, and Chart.js survey insights.",
    href: "#projects",
  },
]

export const heroDossierCard = {
  href: "#projects",
  open: "Open case study preview for",
  close: "Close and show next project",
  folio: "01",
} as const

export const heroDispatch: HeroDispatch = {
  eyebrow: "Field Notes",
  greeting: "Dear future team,",
  stamp: "Shipped",
  postmark: "JKT",
  seal: "AF",
  sealing: "Dispatched",
  counter: "Note",
  messages: [
    "At Wiratek Solusi Asia, I build NestJS & Next.js ERPs (>1M rows, 90% faster), 8-role RBAC, and <1s WhatsApp AIoT systems.",
    "Built Gana AI to automate 1-month Instagram & TikTok campaigns with auto-publishing and real-time anti-gambling moderation.",
    "Mentored 40+ Web Programming students at UNSOED (95% top results) and built verified Midtrans & 200+ table LMS backends.",
    "From enterprise NestJS & Laravel systems to 98%-accuracy BISINDO CNN models, I ship software that stays fast and dependable.",
  ],
}

export const heroSocials: HeroSocialLink[] = [
  { label: "GitHub", href: "https://github.com/adtyfathan", external: true },
  {
    label: "LinkedIn",
    href: "https://linkedin.com/in/adityafathan",
    external: true,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/adtyfathan",
    external: true,
  },
  { label: "Email", href: `mailto:${profile.email}`, external: false },
]

export const contactHeader = {
  index: "05",
  eyebrow: "Contact",
  heading: "Get in Touch",
} as const

export const contactDetails = {
  timezone: "WIB · UTC+7",
  responseTime: "Usually replies within 24 hours",
} as const

export const footerData = {
  nav: [
    { label: "About", href: "#about" },
    { label: "Experience", href: "#experience" },
    { label: "Tech Stack", href: "#tech-stack" },
    { label: "Projects", href: "#projects" },
    { label: "Contact", href: "#contact" },
  ],
  socials: heroSocials,
  backToTop: {
    label: "Back to top",
    href: "#about",
  },
} as const
