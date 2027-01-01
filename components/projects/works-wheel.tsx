"use client"

// Sticky scroll-driven 3D portfolio wheel adapted faithfully from
// reference/works-wheel.tsx.
//
// At rest (turn = 0) the work sits in a ring around a title, each card tangent
// to the circle. Scrolling through the sticky track blows the ring open into a
// bowed vertical drum: the front card lies flat at full size while neighbours
// rotate away in perspective and run off the top and bottom of the frame.
// A single rAF pass writes transforms straight to the DOM at 60fps.

import * as React from "react"
import Image from "next/image"

import { useProjectsLeadIn } from "@/components/transitions/tech-projects-transition"
import type { Project } from "@/lib/data/projects"
import { cn } from "@/lib/utils"

import "./works-wheel.css"

export interface WorksWheelProps {
  items: Project[]
  /** Section eyebrow metadata rendered in the top-left editorial corner */
  eyebrowIndex: string
  eyebrowLabel: string
  heading: string
  headingId: string
  /** Sits in the middle of the resting ring. */
  label?: string
  /** Label on the front card's hover affordance. */
  action?: string
  /** Called when the active front card is clicked to inspect details. */
  onInspect: (project: Project) => void
  className?: string
}

/* Exact reference geometry & motion constants */
const CARD_H = 0.38
const CARD_MAX_W = 0.34
const CARD_RATIO = 1.45
const STEP = 40
const DRUM = 2.22
const LENS = 2.7
const RING_R = 1.14
const BOW = 1.82
const TITLE = 0.124
const INDEX = 0.054
const CULL = 1.6

const SETTLE = 140
const EASE = 0.12
/** Brief scroll dwell at both ends so the resting ring and last project hold cleanly. */
const DWELL = 0.05

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const rad = (deg: number) => (deg * Math.PI) / 180
const pad = (n: number) => String(n).padStart(2, "0")

const bowAt = (drumDeg: number, bow: number) =>
  -bow * (1 - Math.cos(rad(drumDeg)))

function place(
  ringDeg: number,
  drumDeg: number,
  ringR: number,
  drumR: number,
  bow: number,
  m: number
) {
  return (
    `translateX(${m * bowAt(drumDeg, bow)}px)` +
    ` rotateZ(${(1 - m) * ringDeg}deg) translateY(${-(1 - m) * ringR}px)` +
    ` rotateX(${m * drumDeg}deg) translateZ(${m * drumR}px)`
  )
}

type Stage = { w: number; h: number }

export function WorksWheel({
  items,
  eyebrowIndex,
  eyebrowLabel,
  heading,
  headingId,
  label = "Works",
  action = "View",
  onInspect,
  className,
}: WorksWheelProps) {
  const trackRef = React.useRef<HTMLDivElement>(null)
  const stageRef = React.useRef<HTMLDivElement>(null)
  const wheelRef = React.useRef<HTMLDivElement>(null)
  const cardRefs = React.useRef<(HTMLButtonElement | null)[]>([])
  const labelRef = React.useRef<HTMLDivElement>(null)
  const titleRef = React.useRef<HTMLDivElement>(null)

  const turn = React.useRef(0)
  const target = React.useRef(0)
  const settling = React.useRef(0)

  const [active, setActive] = React.useState(0)
  const [inDrum, setInDrum] = React.useState(false)
  const [stage, setStage] = React.useState<Stage>({ w: 0, h: 0 })

  const leadInPx = useProjectsLeadIn()
  const leadInRef = React.useRef(leadInPx)

  React.useLayoutEffect(() => {
    leadInRef.current = leadInPx
  }, [leadInPx])

  const count = items.length
  const last = Math.max(count - 1, 0)
  const maxTurn = last + 1
  const trackHeightSvh = 100 + (count + 1) * 52

  React.useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const read = () => setStage({ w: el.clientWidth, h: el.clientHeight })
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const metrics = React.useMemo(() => {
    const { w, h } = stage
    const cardW = Math.min(h * CARD_H * CARD_RATIO, w * CARD_MAX_W)
    const cardH = cardW / CARD_RATIO
    const drumR = cardH * DRUM
    const ringR = cardH * RING_R
    const ringScale = count
      ? clamp((((2 * Math.PI * ringR) / count) * 0.82) / (cardW || 1), 0.16, 1)
      : 1
    return {
      cardW,
      cardH,
      ringR,
      ringScale,
      drumR,
      bow: cardH * BOW,
      depth: cardH * LENS,
      title: cardH * TITLE,
      index: cardH * INDEX,
    }
  }, [stage, count])

  const readScrollTurn = React.useCallback(() => {
    const track = trackRef.current
    if (!track || maxTurn <= 0) return 0
    const rect = track.getBoundingClientRect()
    const leadIn = leadInRef.current
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight - leadIn)
    const progress = clamp((-rect.top - leadIn) / scrollable, 0, 1)
    const mapped = clamp((progress - DWELL) / (1 - 2 * DWELL), 0, 1)
    return mapped * maxTurn
  }, [maxTurn])

  const scrollToTurn = React.useCallback(
    (nextTurn: number) => {
      const track = trackRef.current
      if (!track || maxTurn <= 0) return
      const clampedTurn = clamp(nextTurn, 0, maxTurn)
      const progress =
        clampedTurn <= 0
          ? 0
          : clampedTurn >= maxTurn
            ? 1
            : DWELL + (clampedTurn / maxTurn) * (1 - 2 * DWELL)
      const trackTop = track.getBoundingClientRect().top + window.scrollY
      const leadIn = leadInRef.current
      const scrollable = Math.max(
        1,
        track.offsetHeight - window.innerHeight - leadIn
      )
      window.scrollTo({
        top: trackTop + leadIn + progress * scrollable,
        behavior: "smooth",
      })
    },
    [maxTurn]
  )

  /* Sync target from sticky scroll position and settle onto nearest card on pause */
  React.useEffect(() => {
    const syncImmediate = () => {
      const next = readScrollTurn()
      target.current = next
      turn.current = next
    }

    const onScroll = () => {
      target.current = readScrollTurn()
      window.clearTimeout(settling.current)
      settling.current = window.setTimeout(() => {
        target.current = Math.round(target.current)
      }, SETTLE)
    }

    syncImmediate()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", syncImmediate)

    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", syncImmediate)
      window.clearTimeout(settling.current)
    }
  }, [readScrollTurn, leadInPx])

  /* Single rAF pass — identical transform math & easing to reference/works-wheel.tsx */
  React.useEffect(() => {
    if (!stage.h || !count) return
    let frame = 0
    const { ringR, ringScale, drumR, bow } = metrics

    const draw = () => {
      frame = requestAnimationFrame(draw)
      const gap = target.current - turn.current
      if (Math.abs(gap) < 0.0005) turn.current = target.current
      else turn.current += gap * EASE

      const t = turn.current
      const m = clamp(t, 0, 1)
      const pos = Math.max(0, t - 1)

      if (wheelRef.current) {
        wheelRef.current.style.transform = `translateZ(${-m * drumR}px)`
      }

      for (let i = 0; i < count; i++) {
        const d = i - pos
        const drumDeg = d * STEP
        const card = cardRefs.current[i]
        if (card) {
          card.style.transform = place(
            d * (360 / count),
            drumDeg,
            ringR,
            drumR,
            bow,
            m
          )
          const culled = m > 0.5 && Math.abs(d) > CULL
          card.style.opacity = culled ? "0" : "1"
          card.style.pointerEvents = culled ? "none" : "auto"
          card.style.zIndex = String(Math.round(100 - Math.abs(d) * 2))
        }
        const face = card?.firstElementChild as HTMLElement | null
        if (face) face.style.transform = `scale(${lerp(ringScale, 1, m)})`
      }

      if (labelRef.current) labelRef.current.style.opacity = String(1 - m)
      if (titleRef.current) titleRef.current.style.opacity = String(m)

      const near = clamp(Math.round(pos), 0, last)
      setActive((prev) => (prev === near ? prev : near))
      const drumVisible = m >= 0.45
      setInDrum((prev) => (prev === drumVisible ? prev : drumVisible))
    }

    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [metrics, stage.h, count, last])

  const activeItem = items[active] ?? items[0]
  if (!activeItem) return null

  return (
    <div
      ref={trackRef}
      className={cn("ww-track", className)}
      style={{
        height:
          leadInPx > 0
            ? `calc(${trackHeightSvh}svh + ${leadInPx}px)`
            : `${trackHeightSvh}svh`,
      }}
    >
      <div className="ww-sticky" data-transition-stage="projects">
        <header className="ww-corner-head">
          <p className="ww-eyebrow">
            <span>{eyebrowIndex}</span>
            <span aria-hidden="true" className="ww-sep">
              /
            </span>
            <span>{eyebrowLabel}</span>
          </p>
          <h2 id={headingId} className="ww-heading">
            {heading}
          </h2>
        </header>

        <div
          ref={stageRef}
          tabIndex={0}
          role="listbox"
          aria-label={heading}
          aria-activedescendant={`works-wheel-${activeItem.slug}`}
          className="ww-stage"
          style={{ perspective: `${metrics.depth}px` }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              scrollToTurn(Math.round(target.current) + 1)
              event.preventDefault()
            } else if (event.key === "ArrowUp") {
              scrollToTurn(Math.round(target.current) - 1)
              event.preventDefault()
            } else if (event.key === "Enter" || event.key === " ") {
              if (inDrum) onInspect(activeItem)
              else scrollToTurn(1)
              event.preventDefault()
            }
          }}
        >
          <div ref={wheelRef} className="ww-wheel">
            {items.map((item, i) => {
              const isFront = inDrum && i === active
              return (
                <button
                  key={item.slug}
                  id={`works-wheel-${item.slug}`}
                  type="button"
                  role="option"
                  aria-selected={isFront}
                  aria-label={
                    isFront ? `Inspect ${item.title}` : `Jump to ${item.shortTitle}`
                  }
                  ref={(node) => {
                    cardRefs.current[i] = node
                  }}
                  onClick={() => {
                    if (isFront) onInspect(item)
                    else scrollToTurn(i + 1)
                  }}
                  className="ww-card group"
                  style={{
                    width: metrics.cardW,
                    height: metrics.cardH,
                    marginLeft: -metrics.cardW / 2,
                    marginTop: -metrics.cardH / 2,
                  }}
                >
                  <span className="ww-card-face">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="(min-width: 1024px) 36vw, 90vw"
                      draggable={false}
                      className="size-full object-cover"
                    />
                    {action && isFront ? (
                      <span className="ww-card-action">
                        <svg
                          viewBox="0 0 12 12"
                          className="size-2.5"
                          aria-hidden="true"
                        >
                          <path
                            d="M3 9 9 3M4 3h5v5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        {action}
                      </span>
                    ) : null}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Resting Ring Center Label */}
        <div
          ref={labelRef}
          className="ww-ring-label"
          style={{ fontSize: metrics.title }}
        >
          <span>
            {label}
            <span
              className="ww-dot"
              data-transition-origin="projects-dot"
              aria-hidden="true"
            >
              .
            </span>
          </span>
        </div>

        {/* Minimal Left Project Title & Meta (fades in with drum) */}
        <div ref={titleRef} className="ww-front-info">
          <p className="ww-front-meta">
            <span>{pad(active + 1)}</span>
            <span className="ww-sep" aria-hidden="true">
              /
            </span>
            <span>{activeItem.category}</span>
            <span className="ww-meta-dot" aria-hidden="true">
              ·
            </span>
            <span>{activeItem.year}</span>
          </p>
          <p className="ww-front-title" style={{ fontSize: metrics.title }}>
            {activeItem.shortTitle}
          </p>
          <p className="ww-front-tagline">{activeItem.tagline}</p>
        </div>

        {/* Right Project Index */}
        <ol className="ww-index" style={{ fontSize: metrics.index }}>
          {items.map((item, i) => {
            const isSelected = inDrum && i === active
            return (
              <li key={item.slug}>
                <button
                  type="button"
                  onClick={() => scrollToTurn(i + 1)}
                  className={cn(
                    "ww-index-btn",
                    isSelected && "ww-index-btn-active"
                  )}
                >
                  {isSelected && (
                    <span className="ww-index-dot" aria-hidden="true" />
                  )}
                  <span>{item.shortTitle}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}

export default WorksWheel
