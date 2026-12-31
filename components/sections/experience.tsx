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

const SCRUB_EASE = 0.14
const DRAG_FRICTION = 0.92
const DRAG_CLICK_THRESHOLD = 6
const VISIBLE_TAG_LIMIT = 2

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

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

interface ExperienceCardProps {
  experience: ExperienceItem
  cardRef: (node: HTMLButtonElement | null) => void
  wasDraggedRef: React.RefObject<boolean>
  onSelect: (experience: ExperienceItem) => void
}

function ExperienceCard({
  experience,
  cardRef,
  wasDraggedRef,
  onSelect,
}: ExperienceCardProps) {
  const visibleTags = experience.technologies.slice(0, VISIBLE_TAG_LIMIT)
  const extraTags = experience.technologies.length - visibleTags.length

  return (
    <button
      ref={cardRef}
      type="button"
      className="exp-card"
      aria-label={`View details for ${experience.role} at ${experience.company}`}
      onClick={() => {
        if (wasDraggedRef.current) return
        onSelect(experience)
      }}
    >
      <span className="exp-card-image">
        <Image
          src={experience.backgroundImage}
          alt={experience.company}
          fill
          sizes="(min-width: 1025px) 24vw, (min-width: 768px) 38vw, 72vw"
          className="exp-card-photo"
          draggable={false}
        />
      </span>

      <span className="exp-card-content">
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
              <span className="exp-card-role">{experience.role}</span>
            </span>
          </span>
        </span>

        <span className="exp-card-bottom">
          <span className="exp-card-scope">{experience.industry}</span>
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
      </span>
    </button>
  )
}

export function Experience({ className }: { className?: string }) {
  const uid = React.useId().replace(/:/g, "")
  const headingId = `${uid}-heading`

  const rootRef = React.useRef<HTMLElement>(null)
  const bgContainerRef = React.useRef<HTMLDivElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const trackRef = React.useRef<HTMLDivElement>(null)
  const cardRefs = React.useRef<(HTMLButtonElement | null)[]>([])

  const isDesktop = useMediaQuery("(min-width: 1025px)", true)
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)", false)
  const leadInPx = useExperienceLeadIn()
  const leadInRef = React.useRef(leadInPx)

  React.useLayoutEffect(() => {
    leadInRef.current = leadInPx
  }, [leadInPx])

  const [runwayScrollPx, setRunwayScrollPx] = React.useState(0)
  const [activeBgIndex, setActiveBgIndex] = React.useState(0)
  const [isDragging, setIsDragging] = React.useState(false)
  const [selectedExperience, setSelectedExperience] =
    React.useState<ExperienceItem | null>(null)

  const activeBgIndexRef = React.useRef(0)
  const scrollDistanceRef = React.useRef(0)
  const currentXRef = React.useRef(0)
  const dragXRef = React.useRef(0)
  const dragVelocityRef = React.useRef(0)
  const dragPointerRef = React.useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    moved: false,
  })
  const wasDraggedRef = React.useRef(false)

  // 1. Keep --exp-vw aligned to actual clientWidth (excluding scrollbar)
  React.useEffect(() => {
    const syncVw = () => {
      const clientWidth =
        document.documentElement.clientWidth || window.innerWidth
      if (rootRef.current) {
        rootRef.current.style.setProperty("--exp-vw", `${clientWidth}px`)
      }
    }

    syncVw()
    window.addEventListener("resize", syncVw, { passive: true })
    return () => window.removeEventListener("resize", syncVw)
  }, [])

  // 2. Measure desktop horizontal runway travel distance
  React.useLayoutEffect(() => {
    if (!isDesktop) {
      scrollDistanceRef.current = 0
      return
    }

    const track = trackRef.current
    if (!track) return

    const measure = () => {
      const vw = document.documentElement.clientWidth || window.innerWidth
      const distance = Math.max(0, Math.round(track.offsetWidth - vw))
      scrollDistanceRef.current = distance
      setRunwayScrollPx((prev) => (prev === distance ? prev : distance))
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(track)
    window.addEventListener("resize", measure, { passive: true })

    return () => {
      ro.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [isDesktop])

  // 3. Desktop rAF choreography: track scrub, morph background index,
  //    and entry/exit vertical parallax
  React.useEffect(() => {
    if (!isDesktop) {
      if (bgContainerRef.current) bgContainerRef.current.style.transform = ""
      return
    }

    let frame = 0

    const tick = () => {
      frame = requestAnimationFrame(tick)

      const root = rootRef.current
      const track = trackRef.current
      if (!root || !track) return

      const rect = root.getBoundingClientRect()
      const vw = document.documentElement.clientWidth || window.innerWidth
      const vh = window.innerHeight
      const maxScroll = scrollDistanceRef.current

      const targetX = clamp(-rect.top - leadInRef.current, 0, maxScroll)
      const diff = targetX - currentXRef.current
      if (reducedMotion || Math.abs(diff) < 0.08) {
        currentXRef.current = targetX
      } else {
        currentXRef.current += diff * SCRUB_EASE
      }

      const currentX = currentXRef.current
      track.style.transform = `translate3d(${-currentX}px, 0, 0)`

      // Trigger full-bleed morph background transition as each card crosses 55% vw
      const triggerX = vw * 0.55
      let nextActive = 0
      for (let i = 0; i < experiences.length; i++) {
        const card = cardRefs.current[i]
        if (!card) continue
        if (card.offsetLeft - currentX <= triggerX) {
          nextActive = i
        }
      }
      if (nextActive !== activeBgIndexRef.current) {
        activeBgIndexRef.current = nextActive
        setActiveBgIndex(nextActive)
      }

      // Vertical parallax on background wrapper (entry & exit)
      if (!reducedMotion) {
        const entryProgress = clamp((vh - rect.top) / Math.max(vh, 1), 0, 1)
        const exitProgress = clamp((vh - rect.bottom) / Math.max(vh, 1), 0, 1)
        const parallaxY = (entryProgress - 1) * 50 + exitProgress * 50
        if (bgContainerRef.current) {
          bgContainerRef.current.style.transform = `translate3d(0, ${parallaxY}%, 0)`
        }
      } else if (bgContainerRef.current) {
        bgContainerRef.current.style.transform = ""
      }
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [isDesktop, reducedMotion])

  // 4. Mobile / Tablet (<= 1024px): inertia horizontal pointer drag + morph bg sync
  React.useEffect(() => {
    if (isDesktop) return

    const getMinX = () => {
      const el = trackRef.current
      if (!el) return 0
      const vw = document.documentElement.clientWidth || window.innerWidth
      return Math.min(0, vw - el.scrollWidth)
    }

    const syncMobileBg = (dragX: number, minX: number) => {
      const vw = document.documentElement.clientWidth || window.innerWidth
      const progress = minX < 0 ? clamp(dragX / minX, 0, 1) : 0
      const focusX = vw * (0.2 + progress * 0.6)
      let closestIndex = 0
      let closestDist = Infinity

      for (let i = 0; i < experiences.length; i++) {
        const card = cardRefs.current[i]
        if (!card) continue
        const cardCenter = card.offsetLeft + card.offsetWidth * 0.5 + dragX
        const dist = Math.abs(cardCenter - focusX)
        if (dist < closestDist) {
          closestDist = dist
          closestIndex = i
        }
      }

      if (closestIndex !== activeBgIndexRef.current) {
        activeBgIndexRef.current = closestIndex
        setActiveBgIndex(closestIndex)
      }
    }

    const track = trackRef.current
    if (track) {
      dragXRef.current = 0
      dragVelocityRef.current = 0
      track.style.transform = "translate3d(0px, 0, 0)"
      syncMobileBg(0, getMinX())
    }

    let inertiaFrame = 0
    const stepInertia = () => {
      const el = trackRef.current
      if (!el || dragPointerRef.current.active) {
        inertiaFrame = 0
        return
      }

      if (Math.abs(dragVelocityRef.current) < 0.25) {
        dragVelocityRef.current = 0
        inertiaFrame = 0
        return
      }

      const minX = getMinX()
      const next = clamp(dragXRef.current + dragVelocityRef.current, minX, 0)
      if (next === minX || next === 0) {
        dragVelocityRef.current = 0
      } else {
        dragVelocityRef.current *= DRAG_FRICTION
      }
      dragXRef.current = next
      el.style.transform = `translate3d(${next}px, 0, 0)`
      syncMobileBg(next, minX)
      inertiaFrame = requestAnimationFrame(stepInertia)
    }

    const list = listRef.current
    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 && event.pointerType === "mouse") return
      cancelAnimationFrame(inertiaFrame)
      inertiaFrame = 0
      dragVelocityRef.current = 0
      wasDraggedRef.current = false
      dragPointerRef.current = {
        active: true,
        pointerId: event.pointerId,
        startX: event.clientX,
        lastX: event.clientX,
        lastTime: performance.now(),
        moved: false,
      }
      list?.setPointerCapture?.(event.pointerId)
      setIsDragging(true)
    }

    const onPointerMove = (event: PointerEvent) => {
      const st = dragPointerRef.current
      if (!st.active || st.pointerId !== event.pointerId) return
      const dx = event.clientX - st.lastX
      const now = performance.now()
      const dt = Math.max(now - st.lastTime, 1)

      if (
        !st.moved &&
        Math.abs(event.clientX - st.startX) > DRAG_CLICK_THRESHOLD
      ) {
        st.moved = true
        wasDraggedRef.current = true
      }

      const minX = getMinX()
      dragXRef.current = clamp(dragXRef.current + dx, minX, 0)
      dragVelocityRef.current = (dx / dt) * 16.67
      st.lastX = event.clientX
      st.lastTime = now

      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${dragXRef.current}px, 0, 0)`
      }
      syncMobileBg(dragXRef.current, minX)
    }

    const endDrag = (event: PointerEvent) => {
      const st = dragPointerRef.current
      if (!st.active || st.pointerId !== event.pointerId) return
      st.active = false
      list?.releasePointerCapture?.(event.pointerId)
      setIsDragging(false)

      if (!reducedMotion && Math.abs(dragVelocityRef.current) >= 0.25) {
        inertiaFrame = requestAnimationFrame(stepInertia)
      }
      window.setTimeout(() => {
        wasDraggedRef.current = false
      }, 0)
    }

    const onResize = () => {
      const minX = getMinX()
      dragXRef.current = clamp(dragXRef.current, minX, 0)
      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${dragXRef.current}px, 0, 0)`
      }
      syncMobileBg(dragXRef.current, minX)
    }

    if (list) {
      list.addEventListener("pointerdown", onPointerDown)
      list.addEventListener("pointermove", onPointerMove)
      list.addEventListener("pointerup", endDrag)
      list.addEventListener("pointercancel", endDrag)
    }
    window.addEventListener("resize", onResize, { passive: true })

    return () => {
      cancelAnimationFrame(inertiaFrame)
      if (list) {
        list.removeEventListener("pointerdown", onPointerDown)
        list.removeEventListener("pointermove", onPointerMove)
        list.removeEventListener("pointerup", endDrag)
        list.removeEventListener("pointercancel", endDrag)
      }
      window.removeEventListener("resize", onResize)
    }
  }, [isDesktop, reducedMotion])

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
            activeIndex={activeBgIndex}
            reducedMotion={reducedMotion}
            duration={1200}
          />
        </div>

        {/* Dark editorial scrim over photography */}
        <div className="exp-bg-scrim" aria-hidden="true" />

        {/* Layer 1: Top-left screen-blended texture */}
        <div className="exp-texture" aria-hidden="true" />

        {/* Layer 2: Top & bottom theme-matched gradient overlays for seamless section transitions */}
        <div className="exp-edge-fade exp-edge-fade--top" aria-hidden="true" />
        <div
          className="exp-edge-fade exp-edge-fade--bottom"
          aria-hidden="true"
        />

        {/* Layer 3: Editorial intro + horizontal experience cards */}
        <div className="exp-content">
          <header className="exp-intro-mobile">
            <p className="exp-eyebrow">
              <span>{experienceHeader.index}</span>
              <span aria-hidden="true" className="exp-eyebrow-sep">
                /
              </span>
              <span>{experienceHeader.eyebrow}</span>
            </p>
            <h2 className="exp-heading">{experienceHeader.heading}</h2>
            <p className="exp-intro-copy">{experienceHeader.intro}</p>
            <p className="exp-hint" aria-hidden="true">
              <span className="exp-hint-dot" />
              <span>Drag to explore · Tap card for details</span>
            </p>
          </header>

          <div
            ref={listRef}
            className="exp-list"
            data-dragging={isDragging ? "true" : undefined}
          >
            <div ref={trackRef} className="exp-track">
              <header className="exp-intro-desktop">
                <p className="exp-eyebrow">
                  <span>{experienceHeader.index}</span>
                  <span aria-hidden="true" className="exp-eyebrow-sep">
                    /
                  </span>
                  <span>{experienceHeader.eyebrow}</span>
                </p>
                <h2 id={headingId} className="exp-heading">
                  {experienceHeader.heading}
                </h2>
                <p className="exp-intro-copy">{experienceHeader.intro}</p>
                <p className="exp-hint" aria-hidden="true">
                  <span className="exp-hint-dot" />
                  <span>Scroll to explore · Click card for details</span>
                </p>
              </header>

              {experiences.map((experience, index) => (
                <ExperienceCard
                  key={experience.id}
                  experience={experience}
                  cardRef={(node) => {
                    cardRefs.current[index] = node
                  }}
                  wasDraggedRef={wasDraggedRef}
                  onSelect={setSelectedExperience}
                />
              ))}
            </div>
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
