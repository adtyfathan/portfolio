"use client"

import * as React from "react"
import Image from "next/image"
import { ExternalLink } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import type { Project } from "@/lib/data/projects"

interface ProjectDetailDialogProps {
  project: Project | null
  onOpenChange: (open: boolean) => void
}

export function ProjectDetailDialog({
  project,
  onOpenChange,
}: ProjectDetailDialogProps) {
  const contentRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (project && contentRef.current) {
      contentRef.current.scrollTop = 0
    }
  }, [project])

  return (
    <Dialog open={Boolean(project)} onOpenChange={onOpenChange}>
      <DialogContent
        ref={contentRef}
        initialFocus={contentRef}
        className="block max-h-[90svh] overflow-y-auto p-6 sm:max-w-2xl"
      >
        {project && (
          <div className="flex flex-col gap-5">
            <DialogHeader className="gap-2 pr-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className="font-mono text-[10px] tracking-widest uppercase"
                >
                  {project.category}
                </Badge>
                <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
                  {project.year} · {project.role}
                </span>
              </div>

              <DialogTitle className="font-heading text-xl font-extrabold tracking-tight sm:text-2xl">
                {project.title}
              </DialogTitle>

              <DialogDescription className="text-sm text-muted-foreground">
                {project.tagline}
              </DialogDescription>
            </DialogHeader>

            <div className="relative aspect-video w-full overflow-hidden border border-border bg-muted">
              <Image
                src={project.image}
                alt={project.title}
                fill
                sizes="(min-width: 768px) 640px, 94vw"
                className="object-cover"
              />
            </div>

            <div className="space-y-2">
              <h4 className="font-mono text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
                Description
              </h4>
              <p className="font-body text-sm/relaxed text-foreground">
                {project.description}
              </p>
            </div>

            <div className="space-y-2.5">
              <h4 className="font-mono text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
                Technical Highlights
              </h4>
              <ul className="space-y-2.5 font-body text-sm/relaxed text-foreground">
                {project.highlights.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span
                      className="mt-2 size-1.5 shrink-0 rounded-full bg-brand"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Separator />

            <div className="space-y-2.5">
              <h4 className="font-mono text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
                Tech Stack
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {project.technologies.map((tech) => (
                  <Badge
                    key={tech}
                    variant="secondary"
                    className="font-mono text-[11px]"
                  >
                    {tech}
                  </Badge>
                ))}
              </div>
            </div>

            <Separator />

            <DialogFooter showCloseButton>
              {project.demoUrl && (
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  }
                >
                  <ExternalLink data-icon="inline-start" />
                  Live Demo
                </Button>
              )}

              <Button
                nativeButton={false}
                render={
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  data-icon="inline-start"
                  aria-hidden="true"
                >
                  <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
                </svg>
                View Source
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
