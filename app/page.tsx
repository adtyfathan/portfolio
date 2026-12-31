import { Footer } from "@/components/layout/footer"
import { Contact } from "@/components/sections/contact"
import { Experience } from "@/components/sections/experience"
import { Hero } from "@/components/sections/hero"
import { Projects } from "@/components/sections/projects"
import { TechStack } from "@/components/sections/tech-stack"
import { AboutExperienceTransition } from "@/components/transitions/about-experience-transition"

export default function Page() {
  return (
    <>
      <main>
        <AboutExperienceTransition
          about={<Hero sectionId={null} />}
          experience={<Experience />}
        />
        <TechStack />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
