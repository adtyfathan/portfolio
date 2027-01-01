import type { Metadata } from "next"
import { Figtree, Geist_Mono, Inter } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
})

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-figtree",
})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: {
    default: "Aditya Fathan — Fullstack Web Developer",
    template: "%s | Aditya Fathan",
  },
  description:
    "Portfolio of Aditya Fathan Naufaldi — Fullstack Web Developer in Jakarta building enterprise ERP systems, real-time apps, AIoT solutions, and AI-powered products.",
  keywords: [
    "Aditya Fathan",
    "Aditya Fathan Naufaldi",
    "Fullstack Web Developer",
    "Backend Engineer",
    "Next.js",
    "NestJS",
    "Laravel",
    "Python",
    "AI Automation",
    "TypeScript",
    "Portfolio",
  ],
  authors: [{ name: "Aditya Fathan Naufaldi" }],
  openGraph: {
    title: "Aditya Fathan — Fullstack Web Developer",
    description:
      "Fullstack Web Developer based in Jakarta, Indonesia — crafting enterprise ERP backends, real-time applications, and AI-powered web products.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Aditya Fathan — Fullstack Web Developer",
    description:
      "Fullstack Web Developer based in Jakarta, Indonesia — crafting enterprise ERP backends, real-time applications, and AI-powered web products.",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        figtree.variable,
        "font-sans",
        inter.variable
      )}
    >
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
