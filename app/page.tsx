import { Footer } from "@/components/layout/footer"
import { Contact } from "@/components/sections/contact"
import { Experience } from "@/components/sections/experience"
import { Hero } from "@/components/sections/hero"
import { Projects } from "@/components/sections/projects"
import { TechStack } from "@/components/sections/tech-stack"

export default function Page() {
  return (
    <>
      <main>
        <Hero />
        <Experience />
        <TechStack />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
