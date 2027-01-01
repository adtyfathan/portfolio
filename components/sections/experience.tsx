"use client"

import * as React from "react"
import Image from "next/image"
import { ArrowUpRight } from "lucide-react"

import { ExperienceDetailDialog } from "@/components/experience/experience-detail-dialog"
import { ExperienceMorphBackground } from "@/components/experience/experience-morph-background"
import { useExperienceLeadIn } from "@/components/transitions/about-experience-transition"
import { experienceHeader, experiences } from "@/lib/data/experience"
import type { ExperienceItem } from "@/lib/data/experience"
import { cn } from "@/lib/utils"

import "./experience.css"

const BACKGROUND_IMAGES = experiences.map((item) => item.backgroundImage)

const SEGMENT_VH = 0.85
const HYSTERESIS = 0.015
const PROGRESS_DAMPING = 10
const SETTLE_EPSILON = 0.0004
const VISIBLE_TAG_LIMIT = 2

type SlideState = "before" | "active" | "after"

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

const pad = (value: number) => String(value).padStart(2, "0")

function getSlideState(index: number, activeIndex: number): SlideState {
  if (index < activeIndex) return "before"
  if (index > activeIndex) return "after"
  return "active"
}

function resolveStepIndex(
  progress: number,
  currentIndex: number,
  count: number
): number {
  if (count <= 1) return 0
  const clamped = clamp(progress, 0, 1)
  const rawIndex = Math.min(count - 1, Math.floor(clamped * count))
  if (rawIndex === currentIndex) return currentIndex

  if (rawIndex === currentIndex + 1) {
    const boundary = (currentIndex + 1) / count
    return clamped >= boundary + HYSTERESIS ? rawIndex : currentIndex
  }

  if (rawIndex === currentIndex - 1) {
    const boundary = currentIndex / count
    return clamped <= boundary - HYSTERESIS ? rawIndex : currentIndex
  }

  return rawIndex
}

function useMediaQuery(query: string, serverSnapshot = false): boolean {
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
    () => serverSnapshot
  )
}

function ExperienceCardInfo({ experience }: { experience: ExperienceItem }) {
  const visibleTags = experience.technologies.slice(0, VISIBLE_TAG_LIMIT)
  const extraTags = experience.technologies.length - visibleTags.length

  return (
    <>
      <span className="exp-card-top">
        <span className="exp-card-header">
          <span className="exp-card-logo" aria-hidden="true">
            <Image
              src={experience.logo}
              alt=""
              width={36}
              height={36}
              draggable={false}
            />
          </span>
          <span className="exp-card-heading-group">
            <span className="exp-card-title">{experience.wordmark}</span>
            <span className="exp-card-scope">{experience.industry}</span>
          </span>
        </span>
      </span>

      <span className="exp-card-bottom">
        <span className="exp-card-meta-row">
          <span>{experience.location}</span>
          <span aria-hidden="true">·</span>
          <span>{experience.duration}</span>
        </span>

        <span className="exp-card-footer-bar">
          <span className="exp-card-tags" aria-label="Key technologies">
            {visibleTags.map((tech) => (
              <span key={tech} className="exp-card-tag">
                {tech}
              </span>
            ))}
            {extraTags > 0 ? (
              <span className="exp-card-tag">+{extraTags}</span>
            ) : null}
          </span>

          <span className="exp-card-cta">
            <span>{experience.link ? "Details" : "Inspect"}</span>
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </span>
        </span>
      </span>
    </>
  )
}

export function Experience({ className }: { className?: string }) {
  const uid = React.useId().replace(/:/g, "")
  const headingId = `${uid}-heading`

  const rootRef = React.useRef<HTMLElement>(null)
  const svhProbeRef = React.useRef<HTMLDivElement>(null)
  const bgContainerRef = React.useRef<HTMLDivElement>(null)
  const progressBarRef = React.useRef<HTMLDivElement>(null)
  const mobileItemRefs = React.useRef<(HTMLElement | null)[]>([])

  const isDesktop = useMediaQuery("(min-width: 1025px)", true)
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)", false)
  const leadInPx = useExperienceLeadIn()
  const leadInRef = React.useRef(leadInPx)

  React.useLayoutEffect(() => {
    leadInRef.current = leadInPx
  }, [leadInPx])

  const [runwayScrollPx, setRunwayScrollPx] = React.useState(0)
  const [activeIndex, setActiveIndex] = React.useState(0)
  const [selectedExperience, setSelectedExperience] =
    React.useState<ExperienceItem | null>(null)

  const runwayScrollRef = React.useRef(0)
  const activeIndexRef = React.useRef(0)
  const currentProgressRef = React.useRef(0)

  // 1. Measure desktop vertical scroll runway (N equal dwell segments)
  React.useLayoutEffect(() => {
    if (!isDesktop) {
      runwayScrollRef.current = 0
      return
    }

    const measure = () => {
      const svh = svhProbeRef.current?.offsetHeight || window.innerHeight
      const distance = Math.max(
        1,
        Math.round(svh * SEGMENT_VH * experiences.length)
      )
      runwayScrollRef.current = distance
      setRunwayScrollPx((prev) => (prev === distance ? prev : distance))
    }

    measure()
    window.addEventListener("resize", measure, { passive: true })
    return () => window.removeEventListener("resize", measure)
  }, [isDesktop])

  // 2. Desktop on-demand rAF scroll choreography: Dwell & Smooth Switch + parallax
  React.useEffect(() => {
    if (!isDesktop) {
      if (bgContainerRef.current) bgContainerRef.current.style.transform = ""
      return
    }

    let frameId = 0
    let lastTime = 0

    const readScroll = () => {
      const root = rootRef.current
      if (!root) return { rect: null, progress: 0 }
      const rect = root.getBoundingClientRect()
      const maxScroll = runwayScrollRef.current
      const rawScroll = -rect.top - leadInRef.current
      const progress = maxScroll > 0 ? clamp(rawScroll / maxScroll, 0, 1) : 0
      return { rect, progress }
    }

    const applyVisuals = (
      progress: number,
      rect: DOMRect | null,
      immediate: boolean
    ) => {
      if (immediate) {
        currentProgressRef.current = progress
      }

      const progressEl = progressBarRef.current
      if (progressEl) {
        progressEl.style.setProperty(
          "--exp-progress",
          currentProgressRef.current.toFixed(4)
        )
      }

      const bgEl = bgContainerRef.current
      if (!bgEl) return
      if (!reducedMotion && rect) {
        const vh = window.innerHeight
        const entryProgress = clamp((vh - rect.top) / Math.max(vh, 1), 0, 1)
        const exitProgress = clamp((vh - rect.bottom) / Math.max(vh, 1), 0, 1)
        const parallaxY = (entryProgress - 1) * 50 + exitProgress * 50
        bgEl.style.transform = `translate3d(0, ${parallaxY.toFixed(2)}%, 0)`
      } else {
        bgEl.style.transform = ""
      }
    }

    const step = (now: number) => {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60
      lastTime = now

      const { rect, progress: targetProgress } = readScroll()

      const nextIndex = resolveStepIndex(
        targetProgress,
        activeIndexRef.current,
        experiences.length
      )
      if (nextIndex !== activeIndexRef.current) {
        activeIndexRef.current = nextIndex
        setActiveIndex(nextIndex)
      }

      const diff = targetProgress - currentProgressRef.current
      if (reducedMotion || Math.abs(diff) < SETTLE_EPSILON) {
        currentProgressRef.current = targetProgress
      } else {
        const alpha = 1 - Math.exp(-PROGRESS_DAMPING * dt)
        currentProgressRef.current += diff * alpha
      }

      applyVisuals(targetProgress, rect, false)

      if (Math.abs(targetProgress - currentProgressRef.current) >= SETTLE_EPSILON) {
        frameId = requestAnimationFrame(step)
      } else {
        frameId = 0
        lastTime = 0
      }
    }

    const wake = () => {
      if (frameId === 0) {
        lastTime = 0
        frameId = requestAnimationFrame(step)
      }
    }

    // Sync initial state immediately (handles reload mid-scroll or #experience jump)
    const initial = readScroll()
    const initialIndex = resolveStepIndex(
      initial.progress,
      activeIndexRef.current,
      experiences.length
    )
    if (initialIndex !== activeIndexRef.current) {
      activeIndexRef.current = initialIndex
      setActiveIndex(initialIndex)
    }
    applyVisuals(initial.progress, initial.rect, true)

    window.addEventListener("scroll", wake, { passive: true })
    window.addEventListener("resize", wake, { passive: true })

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener("scroll", wake)
      window.removeEventListener("resize", wake)
    }
  }, [isDesktop, reducedMotion, runwayScrollPx])

  // 3. Mobile / Tablet (<= 1024px): sync full-bleed morph background with visible card
  React.useEffect(() => {
    if (isDesktop) return
    if (typeof IntersectionObserver === "undefined") return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const indexAttr = (entry.target as HTMLElement).dataset.expIndex
          const idx = indexAttr ? Number(indexAttr) : -1
          if (idx >= 0 && idx < experiences.length && idx !== activeIndexRef.current) {
            activeIndexRef.current = idx
            setActiveIndex(idx)
          }
        }
      },
      {
        rootMargin: "-35% 0px -35% 0px",
        threshold: 0.01,
      }
    )

    for (const node of mobileItemRefs.current) {
      if (node) observer.observe(node)
    }

    return () => observer.disconnect()
  }, [isDesktop])

  const handleStepSelect = React.useCallback(
    (index: number) => {
      const root = rootRef.current
      const maxScroll = runwayScrollRef.current
      if (!isDesktop || !root || maxScroll <= 0) {
        activeIndexRef.current = index
        setActiveIndex(index)
        return
      }

      const count = experiences.length
      const targetP = index === 0 ? 0.02 : (index + 0.35) / count
      const sectionTop = window.scrollY + root.getBoundingClientRect().top
      const targetY = Math.round(
        sectionTop + leadInRef.current + targetP * maxScroll
      )

      window.scrollTo({
        top: targetY,
        behavior: reducedMotion ? "auto" : "smooth",
      })
    },
    [isDesktop, reducedMotion]
  )

  const activeExperience = experiences[activeIndex] ?? experiences[0]

  const rootStyle: React.CSSProperties = {
    height:
      isDesktop && runwayScrollPx > 0
        ? `calc(100svh + ${leadInPx + runwayScrollPx}px)`
        : undefined,
  }

  return (
    <section
      ref={rootRef}
      aria-labelledby={headingId}
      className={cn("exp-root", className)}
      style={rootStyle}
    >
      <div ref={svhProbeRef} className="exp-svh-probe" aria-hidden="true" />
      <h2 id={headingId} className="sr-only">
        {experienceHeader.heading}
      </h2>
      <div
        id="experience"
        className="exp-anchor"
        style={{ top: leadInPx }}
        aria-hidden="true"
      />

      <div className="exp-stage">
        {/* Layer 0: Full-bleed WebGL morphing background */}
        <div ref={bgContainerRef} className="exp-bg" aria-hidden="true">
          <ExperienceMorphBackground
            images={BACKGROUND_IMAGES}
            activeIndex={activeIndex}
            reducedMotion={reducedMotion}
            duration={1050}
            axis="horizontal"
          />
        </div>

        {/* Dark editorial scrim over photography */}
        <div className="exp-bg-scrim" aria-hidden="true" />

        {/* Layer 1: Top-left screen-blended texture */}
        <div className="exp-texture" aria-hidden="true" />

        {/* Layer 2: Theme-matched top & bottom gradient overlays */}
        <div className="exp-edge-fade exp-edge-fade--top" aria-hidden="true" />
        <div
          className="exp-edge-fade exp-edge-fade--bottom"
          aria-hidden="true"
        />

        {/* Layer 3: Pinned Split Stage (Desktop) & Vertical Stack (Mobile) */}
        <div className="exp-shell">
          {/* Desktop Fixed Split-Stage */}
          <div className="exp-split">
            {/* Left Side: Brief explanation of active experience + step navigation */}
            <div className="exp-left">
              <div className="exp-story-stack">
                {experiences.map((experience, index) => {
                  const isActive = index === activeIndex
                  const state = getSlideState(index, activeIndex)

                  return (
                    <article
                      key={experience.id}
                      className="exp-story"
                      data-state={state}
                      aria-hidden={!isActive}
                      inert={!isActive}
                    >
                      <div className="exp-story-meta">
                        <span className="exp-story-type">
                          {experience.type === "work"
                            ? "Work Experience"
                            : "Organization"}
                        </span>
                        <span className="exp-story-dot" aria-hidden="true" />
                        <span className="exp-story-duration">
                          {experience.duration}
                        </span>
                      </div>

                      <div className="exp-story-titles">
                        <h3 className="exp-story-company">
                          {experience.company}
                        </h3>
                        <p className="exp-story-role">{experience.role}</p>
                      </div>

                      <div className="exp-story-summary">
                        {experience.summary.map((paragraph, pIndex) => (
                          <p key={pIndex}>{paragraph}</p>
                        ))}
                      </div>
                    </article>
                  )
                })}
              </div>

              <div className="exp-nav">
                <div
                  ref={progressBarRef}
                  className="exp-progress-track"
                  aria-hidden="true"
                >
                  <div className="exp-progress-fill" />
                </div>

                <nav
                  className="exp-step-list"
                  aria-label="Experience timeline navigation"
                >
                  {experiences.map((experience, index) => {
                    const isActive = index === activeIndex
                    return (
                      <button
                        key={experience.id}
                        type="button"
                        className="exp-step-btn"
                        data-active={isActive ? "true" : undefined}
                        aria-current={isActive ? "step" : undefined}
                        onClick={() => handleStepSelect(index)}
                      >
                        <span className="exp-step-index">{pad(index + 1)}</span>
                        <span className="exp-step-label">
                          {experience.wordmark}
                        </span>
                      </button>
                    )
                  })}
                </nav>
              </div>
            </div>

            {/* Right Side: Fixed-position Image + Compact Info Card */}
            <div className="exp-right">
              <button
                type="button"
                className="exp-card"
                aria-label={`View full details for ${activeExperience.role} at ${activeExperience.company}`}
                onClick={() => setSelectedExperience(activeExperience)}
              >
                <span className="exp-card-media">
                  {experiences.map((experience, index) => {
                    const state = getSlideState(index, activeIndex)
                    return (
                      <span
                        key={experience.id}
                        className="exp-card-photo-layer"
                        data-state={state}
                        aria-hidden={index !== activeIndex}
                      >
                        <Image
                          src={experience.backgroundImage}
                          alt={experience.company}
                          fill
                          sizes="(min-width: 1025px) 32vw, 90vw"
                          className="exp-card-photo"
                          draggable={false}
                        />
                      </span>
                    )
                  })}
                </span>

                <span className="exp-card-content">
                  <span className="exp-card-body-stack">
                    {experiences.map((experience, index) => {
                      const isActive = index === activeIndex
                      const state = getSlideState(index, activeIndex)

                      return (
                        <span
                          key={experience.id}
                          className="exp-card-slide"
                          data-state={state}
                          aria-hidden={!isActive}
                        >
                          <ExperienceCardInfo experience={experience} />
                        </span>
                      )
                    })}
                  </span>
                </span>
              </button>
            </div>
          </div>

          {/* Mobile / Tablet Vertical Editorial Stack */}
          <div className="exp-mobile-list">
            {experiences.map((experience, index) => (
              <article
                key={experience.id}
                ref={(node) => {
                  mobileItemRefs.current[index] = node
                }}
                data-exp-index={index}
                className="exp-mobile-item"
              >
                <div className="exp-mobile-story">
                  <div className="exp-story-meta">
                    <span className="exp-mobile-index">{pad(index + 1)}</span>
                    <span className="exp-story-dot" aria-hidden="true" />
                    <span className="exp-story-type">
                      {experience.type === "work"
                        ? "Work Experience"
                        : "Organization"}
                    </span>
                    <span className="exp-story-dot" aria-hidden="true" />
                    <span className="exp-story-duration">
                      {experience.duration}
                    </span>
                  </div>

                  <div className="exp-story-titles">
                    <h3 className="exp-story-company">{experience.company}</h3>
                    <p className="exp-story-role">{experience.role}</p>
                  </div>

                  <div className="exp-story-summary">
                    {experience.summary.map((paragraph, pIndex) => (
                      <p key={pIndex}>{paragraph}</p>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  className="exp-card exp-card--mobile"
                  aria-label={`View full details for ${experience.role} at ${experience.company}`}
                  onClick={() => setSelectedExperience(experience)}
                >
                  <span className="exp-card-media exp-card-media--mobile">
                    <Image
                      src={experience.backgroundImage}
                      alt={experience.company}
                      fill
                      sizes="(min-width: 768px) 84vw, 94vw"
                      className="exp-card-photo"
                      draggable={false}
                    />
                  </span>

                  <span className="exp-card-content exp-card-content--mobile">
                    <ExperienceCardInfo experience={experience} />
                  </span>
                </button>
              </article>
            ))}
          </div>
        </div>
      </div>

      <ExperienceDetailDialog
        experience={selectedExperience}
        onOpenChange={(open) => {
          if (!open) setSelectedExperience(null)
        }}
      />
    </section>
  )
}
