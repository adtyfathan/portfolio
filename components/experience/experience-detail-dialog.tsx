"use client"

import * as React from "react"
import Image from "next/image"
import { ArrowUpRight, Briefcase, Calendar, MapPin } from "lucide-react"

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
import type { ExperienceItem } from "@/lib/data/experience"

interface ExperienceDetailDialogProps {
  experience: ExperienceItem | null
  onOpenChange: (open: boolean) => void
}

export function ExperienceDetailDialog({
  experience,
  onOpenChange,
}: ExperienceDetailDialogProps) {
  const contentRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (experience && contentRef.current) {
      contentRef.current.scrollTop = 0
    }
  }, [experience])

  const handleLinkClick = (href: string) => {
    onOpenChange(false)
    if (href.startsWith("#")) {
      const target = document.querySelector(href)
      if (target) {
        window.requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: "smooth" })
        })
      }
    }
  }

  return (
    <Dialog open={Boolean(experience)} onOpenChange={onOpenChange}>
      <DialogContent
        ref={contentRef}
        initialFocus={contentRef}
        className="block max-h-[90svh] overflow-y-auto p-6 sm:max-w-2xl"
      >
        {experience && (
          <div className="flex flex-col gap-5">
            <DialogHeader className="gap-3 pr-8">
              <div className="flex items-center gap-3">
                <div className="relative flex size-10 shrink-0 items-center justify-center">
                  <Image
                    src={experience.logo}
                    alt={`${experience.company} logo`}
                    width={40}
                    height={40}
                    className="size-full object-contain"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="outline"
                    className="font-mono text-[10px] tracking-widest uppercase"
                  >
                    {experience.type === "work"
                      ? "Work Experience"
                      : "Organization"}
                  </Badge>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
                    <Calendar className="size-3" aria-hidden="true" />
                    {experience.duration}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <DialogTitle className="font-heading text-xl font-extrabold tracking-tight sm:text-2xl">
                  {experience.company}
                </DialogTitle>
                <DialogDescription className="text-sm font-medium text-muted-foreground">
                  {experience.role}
                </DialogDescription>
              </div>
            </DialogHeader>

            <div className="relative aspect-video w-full overflow-hidden border border-border bg-muted">
              <Image
                src={experience.backgroundImage}
                alt={experience.company}
                fill
                sizes="(min-width: 768px) 640px, 94vw"
                className="object-cover"
              />
            </div>

            <div className="grid gap-3 border border-border bg-muted/40 p-3.5 sm:grid-cols-2">
              <div className="space-y-1">
                <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
                  <MapPin className="size-3 text-brand" aria-hidden="true" />
                  Location
                </p>
                <p className="font-body text-sm font-medium text-foreground">
                  {experience.location}
                </p>
              </div>

              <div className="space-y-1">
                <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
                  <Briefcase className="size-3 text-brand" aria-hidden="true" />
                  Focus
                </p>
                <p className="font-body text-sm font-medium text-foreground">
                  {experience.industry}
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <h4 className="font-mono text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
                Description
              </h4>
              <ul className="space-y-2.5 font-body text-sm/relaxed text-foreground">
                {experience.summary.map((paragraph, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span
                      className="mt-2 size-1.5 shrink-0 rounded-full bg-brand"
                      aria-hidden="true"
                    />
                    <span>{paragraph}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Separator />

            <div className="space-y-2.5">
              <h4 className="font-mono text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
                Technologies & Skills
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {experience.technologies.map((tech) => (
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
              {experience.link && (
                <Button
                  nativeButton={false}
                  render={
                    <a
                      href={experience.link.href}
                      onClick={(event) => {
                        if (experience.link?.href.startsWith("#")) {
                          event.preventDefault()
                          handleLinkClick(experience.link.href)
                        } else {
                          onOpenChange(false)
                        }
                      }}
                    />
                  }
                >
                  <span>{experience.link.label}</span>
                  <ArrowUpRight data-icon="inline-end" />
                </Button>
              )}
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
