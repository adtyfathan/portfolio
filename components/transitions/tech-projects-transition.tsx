"use client"

import * as React from "react"
import { AnimatePresence, domAnimation, LazyMotion, m } from "motion/react"
import type { Variants } from "motion/react"

import "./tech-projects-transition.css"

const ProjectsLeadInContext = React.createContext<number>(0)

export function useProjectsLeadIn(): number {
  return React.useContext(ProjectsLeadInContext)
}

export interface TechProjectsTransitionProps {
  techStack: React.ReactNode
  projects: React.ReactNode
  /** Headline rendered with the shutter reveal once full-screen. */
  text?: string
}

interface BridgeMetrics {
  svh: number
  fromH: number
  coverPx: number
  uncoverPx: number
  fromTopPx: number
}

interface ShutterState {
  visible: boolean
  key: number
}

interface CircleOrigin {
  x: number
  y: number
  minR: number
  maxR: number
}

// Phase boundaries across normalized transition progress p in [0, 1]
const COVER_END = 0.26
const UNCOVER_START = 0.74
const SHUTTER_ENTER_FORWARD = 0.12
const SHUTTER_EXIT_FORWARD = 0.72
const SHUTTER_ENTER_BACKWARD = 0.88
const SHUTTER_EXIT_BACKWARD = 0.28
const SHUTTER_HYSTERESIS = 0.015

const DESKTOP_RUNWAY_RATIO = 1.9
const MOBILE_RUNWAY_RATIO = 1.45

const DAMPING_LAMBDA = 8.5
const SNAP_THRESHOLD = 0.45
const SETTLE_EPSILON = 0.00025

const ZERO_METRICS: BridgeMetrics = {
  svh: 0,
  fromH: 0,
  coverPx: 0,
  uncoverPx: 0,
  fromTopPx: 0,
}

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value
}

function cubicBezierY(
  t: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  if (t <= 0) return 0
  if (t >= 1) return 1

  const cx = 3 * x1
  const bx = 3 * (x2 - x1) - cx
  const ax = 1 - cx - bx
  const cy = 3 * y1
  const by = 3 * (y2 - y1) - cy
  const ay = 1 - cy - by

  const sampleX = (u: number) => ((ax * u + bx) * u + cx) * u
  const sampleY = (u: number) => ((ay * u + by) * u + cy) * u
  const sampleDX = (u: number) => (3 * ax * u + 2 * bx) * u + cx

  let u = t
  for (let i = 0; i < 6; i++) {
    const err = sampleX(u) - t
    if (Math.abs(err) < 1e-5) break
    const dx = sampleDX(u)
    if (Math.abs(dx) < 1e-6) break
    u -= err / dx
  }

  if (u < 0 || u > 1 || Number.isNaN(u)) {
    let lo = 0
    let hi = 1
    u = t
    for (let i = 0; i < 12; i++) {
      const x = sampleX(u)
      if (Math.abs(x - t) < 1e-5) break
      if (x < t) lo = u
      else hi = u
      u = (lo + hi) * 0.5
    }
  }

  return sampleY(clamp(u, 0, 1))
}

const easeScene = (t: number) => cubicBezierY(t, 0.76, 0, 0.24, 1)

function maxCornerDistance(ox: number, oy: number, w: number, h: number): number {
  const dx = Math.max(ox, w - ox)
  const dy = Math.max(oy, h - oy)
  return Math.hypot(dx, dy) + 4
}

function measureDotOrigin(
  container: HTMLElement | null,
  stageSelector: string,
  dotSelector: string,
  w: number,
  h: number,
  isGlyphDot: boolean,
  measureCtx: CanvasRenderingContext2D | null
): CircleOrigin {
  const fallbackX = w * 0.5
  const fallbackY = h * 0.5
  const fallback: CircleOrigin = {
    x: fallbackX,
    y: fallbackY,
    minR: 0,
    maxR: maxCornerDistance(fallbackX, fallbackY, w, h),
  }

  if (!container) return fallback
  const stage = container.querySelector<HTMLElement>(stageSelector)
  const dot = container.querySelector<HTMLElement>(dotSelector)
  if (!stage || !dot) return fallback

  const stageRect = stage.getBoundingClientRect()
  const dotRect = dot.getBoundingClientRect()
  if (
    stageRect.width <= 0 ||
    stageRect.height <= 0 ||
    dotRect.width <= 0 ||
    dotRect.height <= 0
  ) {
    return fallback
  }

  const x = dotRect.left + dotRect.width * 0.5 - stageRect.left
  let y = dotRect.top + dotRect.height * 0.5 - stageRect.top
  let minR = Math.max(dotRect.width, dotRect.height) * 0.5

  if (isGlyphDot) {
    const cs = getComputedStyle(dot)
    const fontSize = parseFloat(cs.fontSize) || 0
    let measured = false

    if (measureCtx && fontSize > 0) {
      measureCtx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
      const metrics = measureCtx.measureText(".")
      const fAsc = metrics.fontBoundingBoxAscent
      const fDesc = metrics.fontBoundingBoxDescent
      const aAsc = metrics.actualBoundingBoxAscent
      const aDesc = metrics.actualBoundingBoxDescent

      if (
        Number.isFinite(fAsc) &&
        Number.isFinite(fDesc) &&
        fAsc + fDesc > 0 &&
        Number.isFinite(aAsc) &&
        Number.isFinite(aDesc) &&
        aAsc + aDesc > 0
      ) {
        const halfLeading = (dotRect.height - (fAsc + fDesc)) * 0.5
        const baselineY = dotRect.top + halfLeading + fAsc
        const glyphCenterY = baselineY - (aAsc - aDesc) * 0.5
        y = glyphCenterY - stageRect.top
        minR = Math.max(aAsc + aDesc, dotRect.width * 0.65) * 0.45
        measured = true
      }
    }

    if (!measured) {
      y = dotRect.top + dotRect.height * 0.68 - stageRect.top
      minR = Math.max(2, fontSize * 0.08)
    }
  }

  return {
    x,
    y,
    minR,
    maxR: maxCornerDistance(x, y, w, h),
  }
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

type ShutterTone = "light" | "dark"

function tokenizeHeadline(
  text: string
): Array<{ char: string; tone: ShutterTone }> {
  const worksStart = text.toLowerCase().indexOf("works")
  const worksEnd = worksStart >= 0 ? worksStart + 5 : -1

  return Array.from(text).map((char, i) => {
    if (worksStart >= 0 && i >= worksStart && i < worksEnd) {
      return { char, tone: "dark" }
    }
    return { char, tone: "light" }
  })
}

const SHUTTER_CONTAINER_VARIANTS: Variants = {
  hidden: {},
  visible: {},
  exit: {},
}

const SHUTTER_MAIN_VARIANTS: Variants = {
  hidden: { opacity: 0, filter: "blur(10px)" },
  visible: (i: number) => ({
    opacity: 1,
    filter: "blur(0px)",
    transition: {
      delay: i * 0.03 + 0.14,
      duration: 0.48,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
  exit: (i: number) => ({
    opacity: 0,
    filter: "blur(10px)",
    transition: {
      delay: i * 0.025 + 0.08,
      duration: 0.36,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
}

const SHUTTER_TOP_SLICE_VARIANTS: Variants = {
  hidden: { x: "-100%", opacity: 0 },
  visible: (i: number) => ({
    x: "100%",
    opacity: [0, 1, 0],
    transition: { duration: 0.48, delay: i * 0.03, ease: "easeInOut" },
  }),
  exit: (i: number) => ({
    x: ["100%", "-100%"],
    opacity: [0, 1, 0],
    transition: { duration: 0.42, delay: i * 0.025, ease: "easeInOut" },
  }),
}

const SHUTTER_MID_SLICE_VARIANTS: Variants = {
  hidden: { x: "100%", opacity: 0 },
  visible: (i: number) => ({
    x: "-100%",
    opacity: [0, 1, 0],
    transition: { duration: 0.48, delay: i * 0.03 + 0.07, ease: "easeInOut" },
  }),
  exit: (i: number) => ({
    x: ["-100%", "100%"],
    opacity: [0, 1, 0],
    transition: { duration: 0.42, delay: i * 0.025 + 0.06, ease: "easeInOut" },
  }),
}

const SHUTTER_BOT_SLICE_VARIANTS: Variants = {
  hidden: { x: "-100%", opacity: 0 },
  visible: (i: number) => ({
    x: "100%",
    opacity: [0, 1, 0],
    transition: { duration: 0.48, delay: i * 0.03 + 0.14, ease: "easeInOut" },
  }),
  exit: (i: number) => ({
    x: ["100%", "-100%"],
    opacity: [0, 1, 0],
    transition: { duration: 0.42, delay: i * 0.025 + 0.12, ease: "easeInOut" },
  }),
}

function ShutterHeadline({ text }: { text: string }) {
  const tokens = React.useMemo(() => tokenizeHeadline(text), [text])

  return (
    <m.p
      className="circle-bridge-shutter"
      variants={SHUTTER_CONTAINER_VARIANTS}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      {tokens.map(({ char, tone }, i) => {
        const isSpace = char === " "
        const displayChar = isSpace ? "\u00A0" : char
        const mainToneClass =
          tone === "dark" ? " circle-bridge-shutter-main--dark" : ""
        const outerSliceClass =
          tone === "light"
            ? "circle-bridge-shutter-slice--dark"
            : "circle-bridge-shutter-slice--light"
        const middleSliceClass =
          tone === "light"
            ? "circle-bridge-shutter-slice--light"
            : "circle-bridge-shutter-slice--dark"

        return (
          <span key={i} className="circle-bridge-shutter-char">
            <m.span
              custom={i}
              variants={SHUTTER_MAIN_VARIANTS}
              className={`circle-bridge-shutter-main${mainToneClass}`}
            >
              {displayChar}
            </m.span>

            {!isSpace && (
              <>
                <m.span
                  aria-hidden="true"
                  custom={i}
                  variants={SHUTTER_TOP_SLICE_VARIANTS}
                  className={`circle-bridge-shutter-slice ${outerSliceClass}`}
                  style={{ clipPath: "polygon(0 0, 100% 0, 100% 35%, 0 35%)" }}
                >
                  {char}
                </m.span>

                <m.span
                  aria-hidden="true"
                  custom={i}
                  variants={SHUTTER_MID_SLICE_VARIANTS}
                  className={`circle-bridge-shutter-slice ${middleSliceClass}`}
                  style={{
                    clipPath: "polygon(0 35%, 100% 35%, 100% 65%, 0 65%)",
                  }}
                >
                  {char}
                </m.span>

                <m.span
                  aria-hidden="true"
                  custom={i}
                  variants={SHUTTER_BOT_SLICE_VARIANTS}
                  className={`circle-bridge-shutter-slice ${outerSliceClass}`}
                  style={{
                    clipPath: "polygon(0 65%, 100% 65%, 100% 100%, 0 100%)",
                  }}
                >
                  {char}
                </m.span>
              </>
            )}
          </span>
        )
      })}
    </m.p>
  )
}

export function TechProjectsTransition({
  techStack,
  projects,
  text = "The Works.",
}: TechProjectsTransitionProps) {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)", false)
  const isDesktop = useMediaQuery("(min-width: 1024px)", true)

  const svhProbeRef = React.useRef<HTMLDivElement>(null)
  const fromTrackRef = React.useRef<HTMLDivElement>(null)
  const fromStickyRef = React.useRef<HTMLDivElement>(null)
  const toTrackRef = React.useRef<HTMLDivElement>(null)
  const overlayRef = React.useRef<HTMLDivElement>(null)
  const surfaceRef = React.useRef<HTMLDivElement>(null)

  const [measuredMetrics, setMeasuredMetrics] =
    React.useState<BridgeMetrics>(ZERO_METRICS)
  const [shutter, setShutter] = React.useState<ShutterState>({
    visible: false,
    key: 0,
  })

  const metrics = reducedMotion ? ZERO_METRICS : measuredMetrics

  const metricsRef = React.useRef(metrics)
  const fromOriginRef = React.useRef<CircleOrigin>({
    x: 0,
    y: 0,
    minR: 0,
    maxR: 0,
  })
  const toOriginRef = React.useRef<CircleOrigin>({
    x: 0,
    y: 0,
    minR: 0,
    maxR: 0,
  })
  const currentPRef = React.useRef(0)
  const lastRenderedPRef = React.useRef(-1)
  const directionRef = React.useRef<"forward" | "backward">("forward")
  const fromHiddenRef = React.useRef(false)
  const overlayVisibleRef = React.useRef(false)
  const shutterVisibleRef = React.useRef(false)

  React.useLayoutEffect(() => {
    metricsRef.current = metrics
  }, [metrics])

  // 1. Measure stable 100svh and outgoing TechStack height for sticky handoff
  React.useLayoutEffect(() => {
    if (reducedMotion) {
      if (fromStickyRef.current) {
        fromStickyRef.current.style.visibility = ""
        fromStickyRef.current.style.pointerEvents = ""
      }
      fromHiddenRef.current = false
      return
    }

    const measure = () => {
      const svh = svhProbeRef.current?.offsetHeight || window.innerHeight
      const fromH = fromStickyRef.current?.offsetHeight || svh
      const runwayRatio = isDesktop ? DESKTOP_RUNWAY_RATIO : MOBILE_RUNWAY_RATIO
      const coverPx = Math.round(svh * runwayRatio)
      const uncoverPx = coverPx
      const fromTopPx = Math.min(0, Math.round(svh - fromH))

      setMeasuredMetrics((prev) =>
        prev.svh === svh &&
        prev.fromH === fromH &&
        prev.coverPx === coverPx &&
        prev.uncoverPx === uncoverPx &&
        prev.fromTopPx === fromTopPx
          ? prev
          : { svh, fromH, coverPx, uncoverPx, fromTopPx }
      )
    }

    measure()

    const ro = new ResizeObserver(measure)
    if (fromStickyRef.current) ro.observe(fromStickyRef.current)
    window.addEventListener("resize", measure, { passive: true })

    return () => {
      ro.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [isDesktop, reducedMotion])

  // 2. Scroll-driven damped rAF loop + CSS clip-path circle choreography
  React.useEffect(() => {
    if (reducedMotion) return

    const overlay = overlayRef.current
    const surface = surfaceRef.current
    if (!overlay || !surface) return

    let frameId = 0
    let lastTime = 0
    let disposed = false
    const measureCanvas = document.createElement("canvas")
    const measureCtx = measureCanvas.getContext("2d")

    const syncViewportGeometry = () => {
      const w = window.innerWidth
      const h = overlay.clientHeight || window.innerHeight
      fromOriginRef.current = measureDotOrigin(
        fromTrackRef.current,
        '[data-transition-stage="tech"]',
        '[data-transition-origin="tech-dot"]',
        w,
        h,
        false,
        measureCtx
      )
      toOriginRef.current = measureDotOrigin(
        toTrackRef.current,
        '[data-transition-stage="projects"]',
        '[data-transition-origin="projects-dot"]',
        w,
        h,
        true,
        measureCtx
      )
      lastRenderedPRef.current = -1
    }

    const computeTargetProgress = () => {
      const track = fromTrackRef.current
      const { svh, coverPx, uncoverPx } = metricsRef.current
      const total = coverPx + uncoverPx
      if (!track || total <= 0 || svh <= 0) return 0
      const rect = track.getBoundingClientRect()
      const traveled = svh + coverPx - rect.bottom
      return clamp(traveled / total, 0, 1)
    }

    const applyFromVisibility = (hide: boolean) => {
      if (fromHiddenRef.current === hide) return
      fromHiddenRef.current = hide
      const fromEl = fromStickyRef.current
      if (!fromEl) return
      fromEl.style.visibility = hide ? "hidden" : ""
      fromEl.style.pointerEvents = hide ? "none" : ""
    }

    const applyOverlayVisibility = (visible: boolean) => {
      if (overlayVisibleRef.current === visible) return
      overlayVisibleRef.current = visible
      overlay.style.visibility = visible ? "visible" : "hidden"
    }

    const syncShutterState = (p: number) => {
      const currentlyVisible = shutterVisibleRef.current
      const dir = directionRef.current
      let nextVisible: boolean

      if (currentlyVisible) {
        nextVisible =
          dir === "forward"
            ? p >= SHUTTER_ENTER_FORWARD - SHUTTER_HYSTERESIS &&
              p < SHUTTER_EXIT_FORWARD
            : p <= SHUTTER_ENTER_BACKWARD + SHUTTER_HYSTERESIS &&
              p > SHUTTER_EXIT_BACKWARD
      } else {
        nextVisible =
          dir === "forward"
            ? p >= SHUTTER_ENTER_FORWARD &&
              p < SHUTTER_EXIT_FORWARD - SHUTTER_HYSTERESIS
            : p <= SHUTTER_ENTER_BACKWARD &&
              p > SHUTTER_EXIT_BACKWARD + SHUTTER_HYSTERESIS
      }

      if (nextVisible === currentlyVisible) return
      shutterVisibleRef.current = nextVisible
      setShutter((prev) => ({
        visible: nextVisible,
        key: nextVisible ? prev.key + 1 : prev.key,
      }))
    }

    const renderFrame = (p: number, allowReactSync: boolean) => {
      const fromOrigin = fromOriginRef.current
      const toOrigin = toOriginRef.current
      if (fromOrigin.maxR <= 0 || toOrigin.maxR <= 0) return

      const active = p > 0.0005 && p < 0.9995
      const enteringActive = active && !overlayVisibleRef.current
      if (enteringActive) {
        syncViewportGeometry()
      }
      applyOverlayVisibility(active)

      const activeFrom = fromOriginRef.current
      const activeTo = toOriginRef.current

      if (!active) {
        if (lastRenderedPRef.current !== -2) {
          surface.style.clipPath =
            p < 0.5
              ? `circle(${activeFrom.minR.toFixed(1)}px at ${activeFrom.x.toFixed(1)}px ${activeFrom.y.toFixed(1)}px)`
              : `circle(${activeTo.minR.toFixed(1)}px at ${activeTo.x.toFixed(1)}px ${activeTo.y.toFixed(1)}px)`
          lastRenderedPRef.current = -2
        }
        if (allowReactSync) syncShutterState(p)
        return
      }

      if (p < COVER_END) {
        const eased = easeScene(clamp(p / COVER_END, 0, 1))
        const radius =
          activeFrom.minR + eased * (activeFrom.maxR - activeFrom.minR)
        surface.style.clipPath = `circle(${radius.toFixed(1)}px at ${activeFrom.x.toFixed(1)}px ${activeFrom.y.toFixed(1)}px)`
      } else if (p <= UNCOVER_START) {
        surface.style.clipPath = "none"
      } else {
        const eased = easeScene(
          clamp((p - UNCOVER_START) / (1 - UNCOVER_START), 0, 1)
        )
        const radius =
          activeTo.minR + (1 - eased) * (activeTo.maxR - activeTo.minR)
        surface.style.clipPath = `circle(${radius.toFixed(1)}px at ${activeTo.x.toFixed(1)}px ${activeTo.y.toFixed(1)}px)`
      }

      if (allowReactSync) syncShutterState(p)
      lastRenderedPRef.current = p
    }

    const step = (now: number) => {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60
      lastTime = now

      const targetP = computeTargetProgress()
      const diff = targetP - currentPRef.current

      if (diff > 0.0005) {
        directionRef.current = "forward"
      } else if (diff < -0.0005) {
        directionRef.current = "backward"
      }

      if (Math.abs(diff) > SNAP_THRESHOLD) {
        currentPRef.current = targetP
      } else if (Math.abs(diff) < SETTLE_EPSILON) {
        currentPRef.current = targetP
      } else {
        const alpha = 1 - Math.exp(-DAMPING_LAMBDA * dt)
        currentPRef.current += diff * alpha

        // Guard fast flicks across midpoint so DOM swap stays hidden under full-screen fill
        if (targetP >= 0.5 && currentPRef.current < COVER_END) {
          currentPRef.current = COVER_END
        } else if (targetP < 0.5 && currentPRef.current > UNCOVER_START) {
          currentPRef.current = UNCOVER_START
        }
      }

      applyFromVisibility(targetP >= 0.5)

      const needsRender =
        Math.abs(currentPRef.current - lastRenderedPRef.current) > 0.0001 ||
        (overlayVisibleRef.current &&
          (currentPRef.current <= 0.0005 || currentPRef.current >= 0.9995))

      if (needsRender) {
        renderFrame(currentPRef.current, true)
      } else {
        syncShutterState(currentPRef.current)
      }

      if (Math.abs(targetP - currentPRef.current) >= SETTLE_EPSILON) {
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

    syncViewportGeometry()
    const initialP = computeTargetProgress()
    currentPRef.current = initialP
    directionRef.current = initialP >= 0.5 ? "backward" : "forward"
    applyFromVisibility(initialP >= 0.5)
    renderFrame(initialP, false)
    wake()

    const onResize = () => {
      syncViewportGeometry()
      wake()
    }

    document.fonts?.ready.then(() => {
      if (disposed) return
      syncViewportGeometry()
      wake()
    })

    window.addEventListener("scroll", wake, { passive: true })
    window.addEventListener("resize", onResize, { passive: true })

    return () => {
      disposed = true
      cancelAnimationFrame(frameId)
      window.removeEventListener("scroll", wake)
      window.removeEventListener("resize", onResize)
    }
  }, [
    reducedMotion,
    metrics.svh,
    metrics.fromH,
    metrics.coverPx,
    metrics.uncoverPx,
  ])

  const bridgeStyle = {
    "--circle-overlap-px": `${metrics.svh}px`,
    "--circle-from-top": `${metrics.fromTopPx}px`,
  } as React.CSSProperties

  return (
    <div className="circle-bridge" style={bridgeStyle}>
      <div
        ref={svhProbeRef}
        className="circle-bridge-svh-probe"
        aria-hidden="true"
      />

      <div ref={fromTrackRef} className="circle-bridge-from-track">
        <div id="tech-stack" className="circle-bridge-anchor" aria-hidden="true" />
        <div ref={fromStickyRef} className="circle-bridge-from-sticky">
          {techStack}
        </div>
        {metrics.coverPx > 0 ? (
          <div
            className="circle-bridge-spacer"
            style={{ height: metrics.coverPx }}
            aria-hidden="true"
          />
        ) : null}
      </div>

      <ProjectsLeadInContext.Provider value={metrics.uncoverPx}>
        <div ref={toTrackRef} className="circle-bridge-to-track">
          <div
            id="projects"
            className="circle-bridge-anchor"
            style={{ top: metrics.uncoverPx }}
            aria-hidden="true"
          />
          <div className="circle-bridge-to-sticky">{projects}</div>
          {metrics.uncoverPx > 0 ? (
            <div
              className="circle-bridge-to-spacer"
              style={{ height: metrics.uncoverPx }}
              aria-hidden="true"
            />
          ) : null}
        </div>
      </ProjectsLeadInContext.Provider>

      {!reducedMotion && (
        <div
          ref={overlayRef}
          className="circle-bridge-overlay"
          aria-hidden="true"
        >
          <div ref={surfaceRef} className="circle-bridge-surface">
            <LazyMotion features={domAnimation}>
              <AnimatePresence mode="wait">
                {shutter.visible ? (
                  <ShutterHeadline key={shutter.key} text={text} />
                ) : null}
              </AnimatePresence>
            </LazyMotion>
          </div>
        </div>
      )}
    </div>
  )
}
