"use client"

import * as React from "react"
import Image from "next/image"

import {
  getTechItemsByFilter,
  techCategories,
  techFilters,
  techItems,
  techStackHeader,
} from "@/lib/data/tech-stack"
import type { TechFilterId } from "@/lib/data/tech-stack"
import { cn } from "@/lib/utils"

import "./tech-stack.css"

const LEFT_ANGLE_OFFSET = Math.PI
const RIGHT_ANGLE_OFFSET = 0
const TEXT_SIDE_SCALE = 0.68
const TEXT_CENTER_SCALE = 1
const TEXT_SIDE_OPACITY = 0
const TEXT_CENTER_OPACITY = 1
const CARD_SIDE_SCALE = 0.58
const CARD_CENTER_SCALE = 1
const CARD_SIDE_OPACITY = 0
const CARD_CENTER_OPACITY = 1

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function wrapProgress(value: number): number {
  const wrapped = value % 1
  return wrapped < 0 ? wrapped + 1 : wrapped
}

function shapeFocus(depth: number, start: number, power: number): number {
  const strength = clamp((depth + 1) * 0.5, 0, 1)
  const normalized = clamp((strength - start) / (1 - start), 0, 1)
  return Math.pow(normalized, power)
}

function pad(n: number): string {
  return String(n).padStart(2, "0")
}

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

export function TechStack({
  className,
  sectionId = "tech-stack",
}: {
  className?: string
  sectionId?: string | null
}) {
  const uid = React.useId().replace(/:/g, "")
  const [filter, setFilter] = React.useState<TechFilterId>("core")

  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)")
  const isDesktop = useMediaQuery("(min-width: 1024px)")

  const activeItems = React.useMemo(
    () => getTechItemsByFilter(filter),
    [filter]
  )

  const sectionRef = React.useRef<HTMLElement | null>(null)
  const trackRef = React.useRef<HTMLDivElement | null>(null)
  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const leftColRef = React.useRef<HTMLDivElement | null>(null)
  const rightColRef = React.useRef<HTMLDivElement | null>(null)
  const leftNodesRef = React.useRef<(HTMLDivElement | null)[]>([])
  const rightNodesRef = React.useRef<(HTMLDivElement | null)[]>([])

  const handleFilterChange = (nextFilter: TechFilterId) => {
    setFilter(nextFilter)
    if (trackRef.current) {
      const rect = trackRef.current.getBoundingClientRect()
      if (rect.top < 0) {
        window.scrollTo({
          top: window.scrollY + rect.top,
          behavior: reducedMotion ? "auto" : "smooth",
        })
      }
    }
  }

  /* Zero-dependency CSS sticky + rAF smoothed circular split-roll loop */
  React.useEffect(() => {
    if (reducedMotion || !isDesktop) return
    const track = trackRef.current
    const stage = stageRef.current
    const section = sectionRef.current
    if (!track || !stage || !section) return

    const total = activeItems.length
    if (!total) return

    let rafId = 0
    let lastTime = 0
    let current = 0
    let target = 0

    const readTarget = () => {
      const rect = track.getBoundingClientRect()
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight)
      return clamp(-rect.top / scrollable, 0, 1)
    }

    const paint = (progress: number) => {
      const width = window.innerWidth
      const stageH = stage.clientHeight || window.innerHeight * 0.8
      const factor = clamp(Math.min(width / 1440, stageH / 700), 0.74, 1.06)

      const rx = 370 * factor
      const ry = 345 * factor
      const colShift = 355 * factor
      const cardSize = Math.round(160 * clamp(factor * 1.04, 0.78, 1.02))

      section.style.setProperty("--ts-card-size", `${cardSize}px`)
      if (leftColRef.current) {
        leftColRef.current.style.transform = `translateX(${-colShift}px)`
      }
      if (rightColRef.current) {
        rightColRef.current.style.transform = `translateX(${colShift}px)`
      }

      const scrollIndex = progress * Math.max(1, total - 1)

      for (let i = 0; i < total; i++) {
        const localProgress = wrapProgress(0.75 - (i - scrollIndex) / total)

        /* Left arc: titles counter-rotate into center focus at angle = PI/2 */
        const leftNode = leftNodesRef.current[i]
        if (leftNode) {
          const angle = localProgress * Math.PI * 2 + LEFT_ANGLE_OFFSET
          const x = Math.sin(angle) * rx
          const y = Math.cos(angle) * ry
          const focus = shapeFocus(Math.sin(angle), 0.35, 1.9)
          const scale = lerp(TEXT_SIDE_SCALE, TEXT_CENTER_SCALE, focus)
          const opacity = lerp(TEXT_SIDE_OPACITY, TEXT_CENTER_OPACITY, focus)
          const zIndex = Math.round(lerp(1, 30, focus))

          leftNode.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`
          leftNode.style.opacity = opacity.toFixed(3)
          leftNode.style.zIndex = String(zIndex)
        }

        /* Right arc: icon cards counter-rotate into center focus at angle = 3*PI/2 */
        const rightNode = rightNodesRef.current[i]
        if (rightNode) {
          const angle = localProgress * Math.PI * 2 + RIGHT_ANGLE_OFFSET
          const x = Math.sin(angle) * rx
          const y = Math.cos(angle) * ry
          const focus = shapeFocus(-Math.sin(angle), 0.35, 2.0)
          const scale = lerp(CARD_SIDE_SCALE, CARD_CENTER_SCALE, focus)
          const opacity = lerp(CARD_SIDE_OPACITY, CARD_CENTER_OPACITY, focus)
          const zIndex = Math.round(lerp(1, 40, focus))

          rightNode.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`
          rightNode.style.opacity = opacity.toFixed(3)
          rightNode.style.zIndex = String(zIndex)
        }
      }
    }

    const tick = (now: number) => {
      rafId = 0
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016
      lastTime = now

      const k = 1 - Math.exp(-dt / 0.14)
      current += (target - current) * k

      if (Math.abs(target - current) < 1e-4) {
        current = target
        paint(current)
        lastTime = 0
        return
      }

      paint(current)
      rafId = requestAnimationFrame(tick)
    }

    const kick = () => {
      if (!rafId) rafId = requestAnimationFrame(tick)
    }

    const onScroll = () => {
      target = readTarget()
      kick()
    }

    const onResize = () => {
      target = readTarget()
      current = target
      paint(current)
    }

    target = readTarget()
    current = target
    paint(current)

    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onResize)

    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onResize)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [activeItems, reducedMotion, isDesktop])

  const headingId = `${uid}-heading`
  const trackHeightSvh = 100 + Math.max(activeItems.length - 1, 3) * 32

  const renderFilters = (ariaLabel: string) => (
    <div className="ts-filters" role="group" aria-label={ariaLabel}>
      {techFilters.map((tab) => {
        const active = filter === tab.id
        return (
          <button
            key={tab.id}
            type="button"
            className="ts-filter-btn"
            aria-pressed={active}
            onClick={() => handleFilterChange(tab.id)}
          >
            {active && <span className="ts-filter-dot" aria-hidden="true" />}
            <span>{tab.label}</span>
            <span className="ts-filter-count">{pad(tab.count)}</span>
          </button>
        )
      })}
    </div>
  )

  return (
    <section
      id={sectionId ?? undefined}
      ref={sectionRef}
      className={cn("ts-section", className)}
      aria-labelledby={headingId}
      data-reduced={reducedMotion ? "true" : "false"}
    >
      {/* Desktop Sticky Circular Split-Roll */}
      <div
        ref={trackRef}
        className="ts-roll-track"
        style={{ height: `${trackHeightSvh}svh` }}
      >
        <div className="ts-roll-sticky" data-transition-stage="tech">
          <div className="ts-wrap">
            <header className="ts-head">
              <div>
                <p className="ts-eyebrow">
                  <span>{techStackHeader.index}</span>
                  <span aria-hidden="true" className="ts-eyebrow-sep">
                    /
                  </span>
                  <span>{techStackHeader.eyebrow}</span>
                </p>
                <h2 id={headingId} className="ts-title">
                  {techStackHeader.heading}
                </h2>
              </div>
              {renderFilters("Filter tech stack orbit by category")}
            </header>
          </div>

          <div ref={stageRef} className="ts-roll-stage" aria-hidden="true">
            <div className="ts-axis-guide">
              <span className="ts-axis-line" />
              <span className="ts-axis-dot" data-transition-origin="tech-dot" />
              <span className="ts-axis-line" />
            </div>

            <div ref={leftColRef} className="ts-column">
              <div className="ts-arc">
                {activeItems.map((item, index) => (
                  <div
                    key={`${filter}-${item.id}`}
                    ref={(el) => {
                      leftNodesRef.current[index] = el
                    }}
                    className="ts-left-item"
                  >
                    <span className="ts-left-meta">
                      <span>{pad(index + 1)}</span>
                      <span className="ts-left-meta-dot">/</span>
                      <span>{item.categoryLabel}</span>
                    </span>
                    <span className="ts-left-name">{item.name}</span>
                    <span className="ts-left-tagline">{item.tagline}</span>
                  </div>
                ))}
              </div>
            </div>

            <div ref={rightColRef} className="ts-column">
              <div className="ts-arc">
                {activeItems.map((item, index) => (
                  <div
                    key={`${filter}-${item.id}`}
                    ref={(el) => {
                      rightNodesRef.current[index] = el
                    }}
                    className="ts-right-item"
                  >
                    <div className="ts-card">
                      <span className="ts-card-index">{pad(index + 1)}</span>
                      {item.icon ? (
                        <Image
                          src={item.icon}
                          alt={item.name}
                          width={80}
                          height={80}
                          loading="eager"
                          className="ts-card-img"
                          draggable={false}
                        />
                      ) : (
                        <span className="ts-monogram">
                          {item.monogram}
                          <span className="ts-monogram-dot">.</span>
                        </span>
                      )}
                      <span className="ts-card-badge" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & Reduced-Motion Header */}
      <div className="ts-wrap ts-mobile-head">
        <header className="ts-head">
          <div>
            <p className="ts-eyebrow">
              <span>{techStackHeader.index}</span>
              <span aria-hidden="true" className="ts-eyebrow-sep">
                /
              </span>
              <span>{techStackHeader.eyebrow}</span>
            </p>
            <h2 className="ts-title">{techStackHeader.heading}</h2>
          </div>
        </header>
      </div>

      {/* Full Categorized Tech Directory (always scannable & touch-friendly) */}
      <div className="ts-directory">
        <div className="ts-wrap">
          <div className="ts-directory-head">
            <p className="ts-directory-label">Complete Stack Index</p>
            <p className="ts-directory-count">
              {`${techItems.length} Technologies · ${techCategories.length} Domains`}
            </p>
          </div>

          <div className="ts-grid">
            {techCategories.map((category) => {
              const items = techItems.filter(
                (item) => item.category === category.id
              )

              return (
                <div key={category.id} className="ts-cat-col">
                  <div className="ts-cat-head">
                    <h3 className="ts-cat-title">
                      <span className="ts-cat-num">{category.number}</span>
                      <span>{category.label}</span>
                    </h3>
                    <span className="ts-cat-total">{pad(items.length)}</span>
                  </div>

                  <ul className="ts-cat-list">
                    {items.map((item) => (
                      <li key={item.id} className="ts-tile">
                        <span className="ts-tile-icon" aria-hidden="true">
                          {item.icon ? (
                            <Image
                              src={item.icon}
                              alt=""
                              width={24}
                              height={24}
                              className="size-full object-contain"
                            />
                          ) : (
                            <span className="ts-tile-monogram">
                              {item.monogram}
                            </span>
                          )}
                        </span>
                        <span className="ts-tile-info">
                          <span className="ts-tile-name">{item.name}</span>
                          <span className="ts-tile-tag">{item.tagline}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
