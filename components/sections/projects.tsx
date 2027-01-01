"use client"

import * as React from "react"
import Image from "next/image"
import { ArrowUpRight, ExternalLink } from "lucide-react"

import { ProjectDetailDialog } from "@/components/projects/project-detail-dialog"
import { WorksWheel } from "@/components/projects/works-wheel"
import { projects, projectsHeader } from "@/lib/data/projects"
import type { Project } from "@/lib/data/projects"
import { cn } from "@/lib/utils"

import "./projects.css"

const pad = (n: number) => String(n).padStart(2, "0")

function useMediaQuery(query: string): boolean {
  const subscribe = React.useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query)
      mql.addEventListener("change", onChange)
      return () => mql.removeEventListener("change", onChange)
    },
    [query]
  )

  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  )
}

export function Projects({
  className,
  sectionId = "projects",
}: {
  className?: string
  sectionId?: string | null
}) {
  const uid = React.useId().replace(/:/g, "")
  const [selectedProject, setSelectedProject] = React.useState<Project | null>(
    null
  )

  const isDesktop = useMediaQuery("(min-width: 1024px)")
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)")

  const showWheel = isDesktop && !reducedMotion
  const headingId = `${uid}-heading`

  return (
    <section
      id={sectionId ?? undefined}
      className={cn("prj-section", className)}
      aria-labelledby={headingId}
    >
      {showWheel ? (
        <WorksWheel
          items={projects}
          eyebrowIndex={projectsHeader.index}
          eyebrowLabel={projectsHeader.eyebrow}
          heading={projectsHeader.heading}
          headingId={headingId}
          label="Works"
          action="View"
          onInspect={setSelectedProject}
        />
      ) : (
        <div className="prj-mobile-shell">
          <div className="prj-wrap">
            <header className="prj-head">
              <p className="prj-eyebrow">
                <span>{projectsHeader.index}</span>
                <span aria-hidden="true" className="prj-sep">
                  /
                </span>
                <span>{projectsHeader.eyebrow}</span>
              </p>
              <h2 id={headingId} className="prj-title">
                {projectsHeader.heading}
              </h2>
            </header>

            <div className="prj-grid">
              {projects.map((project, index) => (
                <article key={project.slug} className="prj-card">
                  <button
                    type="button"
                    className="prj-card-media"
                    onClick={() => setSelectedProject(project)}
                    aria-label={`Inspect ${project.title}`}
                  >
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      sizes="(min-width: 640px) 46vw, 94vw"
                      className="prj-card-img"
                    />
                    <span className="prj-card-badge">
                      <span>{pad(index + 1)}</span>
                      <span className="prj-sep" aria-hidden="true">
                        /
                      </span>
                      <span>{project.category}</span>
                    </span>
                    <span className="prj-card-year">{project.year}</span>
                  </button>

                  <div className="prj-card-content">
                    <div className="prj-card-titles">
                      <h3 className="prj-card-title">{project.shortTitle}</h3>
                      <p className="prj-card-tagline">{project.tagline}</p>
                    </div>

                    <p className="prj-card-summary">{project.summary}</p>

                    <div className="prj-card-footer">
                      <button
                        type="button"
                        className="prj-action-primary"
                        onClick={() => setSelectedProject(project)}
                      >
                        <span>View</span>
                        <ArrowUpRight className="size-3.5" />
                      </button>

                      <div className="prj-card-links">
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="prj-action-secondary"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            className="size-3.5"
                            aria-hidden="true"
                          >
                            <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
                          </svg>
                          <span>GitHub</span>
                        </a>

                        {project.demoUrl && (
                          <a
                            href={project.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="prj-action-secondary"
                          >
                            <ExternalLink className="size-3.5" />
                            <span>Demo</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}

      <ProjectDetailDialog
        project={selectedProject}
        onOpenChange={(open) => {
          if (!open) setSelectedProject(null)
        }}
      />
    </section>
  )
}
