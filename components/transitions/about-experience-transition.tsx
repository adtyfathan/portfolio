"use client"

import * as React from "react"

import "./about-experience-transition.css"

const ExperienceLeadInContext = React.createContext<number>(0)

export function useExperienceLeadIn(): number {
  return React.useContext(ExperienceLeadInContext)
}

interface TransitionLabel {
  index: string
  title: string
}

export interface AboutExperienceTransitionProps {
  about: React.ReactNode
  experience: React.ReactNode
  /** Tiles across the wider viewport edge (desktop). */
  tiles?: number
  forwardLabel?: TransitionLabel
  backwardLabel?: TransitionLabel
}

interface TileCell {
  cx: number
  cy: number
  normDist: number
}

interface GridGeometry {
  w: number
  h: number
  cw: number
  ch: number
  cells: TileCell[]
}

interface BridgeMetrics {
  svh: number
  heroH: number
  coverPx: number
  uncoverPx: number
  aboutTopPx: number
  fixedAbout: boolean
}

const DEFAULT_FORWARD_LABEL: TransitionLabel = {
  index: "02",
  title: "Experience",
}

const DEFAULT_BACKWARD_LABEL: TransitionLabel = {
  index: "01",
  title: "About",
}

// Phase boundaries across normalized transition progress p in [0, 1]
const COVER_END = 0.4
const UNCOVER_START = 0.6
const WAVE_SPREAD = 0.18
const TILE_WINDOW = 0.22 // WAVE_SPREAD + TILE_WINDOW === COVER_END === 1 - UNCOVER_START
const TILE_MAX_SCALE = 1.06

const LABEL_START = 0.38
const LABEL_END = 0.62

const DESKTOP_RUNWAY_RATIO = 1.5
const MOBILE_RUNWAY_RATIO = 1.1

const DAMPING_LAMBDA = 8.5
const SNAP_THRESHOLD = 0.45
const SETTLE_EPSILON = 0.00025

const ZERO_METRICS: BridgeMetrics = {
  svh: 0,
  heroH: 0,
  coverPx: 0,
  uncoverPx: 0,
  aboutTopPx: 0,
  fixedAbout: false,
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

// Matches reference/tile-page-transition.tsx SCENE & label curves
const easeScene = (t: number) => cubicBezierY(t, 0.76, 0, 0.24, 1)
const easeLabel = (t: number) => cubicBezierY(t, 0.22, 1, 0.36, 1)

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

function buildGridGeometry(w: number, h: number, tiles: number): GridGeometry {
  const effectiveTiles = w < 640 ? Math.min(tiles, 8) : tiles
  const size = Math.max(w, h) / Math.max(effectiveTiles, 1)
  const cols = Math.max(1, Math.ceil(w / size))
  const rows = Math.max(1, Math.ceil(h / size))
  const cw = w / cols
  const ch = h / rows
  const ox = w * 0.5
  const oy = h * 0.5
  const far = Math.hypot(ox, oy) || 1

  const cells: TileCell[] = new Array(cols * rows)
  for (let row = 0; row < rows; row++) {
    const cy = row * ch + ch * 0.5
    for (let col = 0; col < cols; col++) {
      const cx = col * cw + cw * 0.5
      cells[row * cols + col] = {
        cx,
        cy,
        normDist: Math.hypot(cx - ox, cy - oy) / far,
      }
    }
  }

  return { w, h, cw, ch, cells }
}

function resolveAboutBackgroundColor(): string {
  const rootBg = getComputedStyle(document.documentElement)
    .getPropertyValue("--background")
    .trim()
  if (rootBg) return rootBg
  const bodyBg = getComputedStyle(document.body).backgroundColor
  if (bodyBg && bodyBg !== "rgba(0, 0, 0, 0)" && bodyBg !== "transparent") {
    return bodyBg
  }
  return "#f6f4f0"
}

export function AboutExperienceTransition({
  about,
  experience,
  tiles = 12,
  forwardLabel = DEFAULT_FORWARD_LABEL,
  backwardLabel = DEFAULT_BACKWARD_LABEL,
}: AboutExperienceTransitionProps) {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)", false)
  const isDesktop = useMediaQuery("(min-width: 1025px)", true)

  const svhProbeRef = React.useRef<HTMLDivElement>(null)
  const aboutTrackRef = React.useRef<HTMLDivElement>(null)
  const aboutStickyRef = React.useRef<HTMLDivElement>(null)
  const overlayRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const labelRef = React.useRef<HTMLDivElement>(null)
  const labelIndexRef = React.useRef<HTMLSpanElement>(null)
  const labelTitleRef = React.useRef<HTMLParagraphElement>(null)

  const [measuredMetrics, setMeasuredMetrics] =
    React.useState<BridgeMetrics>(ZERO_METRICS)

  const metrics = reducedMotion ? ZERO_METRICS : measuredMetrics

  const metricsRef = React.useRef(metrics)
  const gridRef = React.useRef<GridGeometry | null>(null)
  const tileColorRef = React.useRef("#f6f4f0")
  const currentPRef = React.useRef(0)
  const lastRenderedPRef = React.useRef(-1)
  const directionRef = React.useRef<"forward" | "backward">("forward")
  const aboutHiddenRef = React.useRef(false)
  const overlayVisibleRef = React.useRef(false)

  // Keep refs updated for rAF without re-binding listeners
  React.useLayoutEffect(() => {
    metricsRef.current = metrics
  }, [metrics])

  // 1. Measure stable 100svh and Hero height for fixed/sticky handoff geometry
  React.useLayoutEffect(() => {
    if (reducedMotion) {
      if (aboutStickyRef.current) {
        aboutStickyRef.current.style.visibility = ""
        aboutStickyRef.current.style.pointerEvents = ""
      }
      aboutHiddenRef.current = false
      return
    }

    const measure = () => {
      const svh = svhProbeRef.current?.offsetHeight || window.innerHeight
      const heroH = aboutStickyRef.current?.offsetHeight || svh
      const runwayRatio = isDesktop ? DESKTOP_RUNWAY_RATIO : MOBILE_RUNWAY_RATIO
      const coverPx = Math.round(svh * runwayRatio)
      const uncoverPx = coverPx
      const fixedAbout = heroH > 0 && heroH <= svh + 2
      const aboutTopPx = fixedAbout ? 0 : Math.min(0, Math.round(svh - heroH))

      setMeasuredMetrics((prev) =>
        prev.svh === svh &&
        prev.heroH === heroH &&
        prev.coverPx === coverPx &&
        prev.uncoverPx === uncoverPx &&
        prev.aboutTopPx === aboutTopPx &&
        prev.fixedAbout === fixedAbout
          ? prev
          : { svh, heroH, coverPx, uncoverPx, aboutTopPx, fixedAbout }
      )
    }

    measure()

    const ro = new ResizeObserver(measure)
    if (aboutStickyRef.current) ro.observe(aboutStickyRef.current)
    window.addEventListener("resize", measure, { passive: true })

    return () => {
      ro.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [isDesktop, reducedMotion])

  // 2. Main scroll-driven damped rAF loop + Canvas 2D renderer
  React.useEffect(() => {
    if (reducedMotion) return

    const canvas = canvasRef.current
    const overlay = overlayRef.current
    if (!canvas || !overlay) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let frameId = 0
    let lastTime = 0

    const syncThemeColor = () => {
      tileColorRef.current = resolveAboutBackgroundColor()
    }

    const syncCanvasSize = () => {
      const w = window.innerWidth
      const h = overlay.clientHeight || window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      gridRef.current = buildGridGeometry(w, h, tiles)
      lastRenderedPRef.current = -1
    }

    const computeTargetProgress = () => {
      const track = aboutTrackRef.current
      const { svh, coverPx, uncoverPx } = metricsRef.current
      const total = coverPx + uncoverPx
      if (!track || total <= 0 || svh <= 0) return 0
      const rect = track.getBoundingClientRect()
      const traveled = svh + coverPx - rect.bottom
      return clamp(traveled / total, 0, 1)
    }

    const applyAboutVisibility = (hide: boolean) => {
      if (aboutHiddenRef.current === hide) return
      aboutHiddenRef.current = hide
      const aboutEl = aboutStickyRef.current
      if (!aboutEl) return
      aboutEl.style.visibility = hide ? "hidden" : ""
      aboutEl.style.pointerEvents = hide ? "none" : ""
    }

    const applyOverlayVisibility = (visible: boolean) => {
      if (overlayVisibleRef.current === visible) return
      overlayVisibleRef.current = visible
      overlay.style.visibility = visible ? "visible" : "hidden"
    }

    const renderFrame = (p: number) => {
      const grid = gridRef.current
      if (!grid) return

      // Latch direction only when rendered progress is outside the visible label window
      if (p <= LABEL_START) {
        directionRef.current = "forward"
      } else if (p >= LABEL_END) {
        directionRef.current = "backward"
      }

      const active = p > 0.0005 && p < 0.9995
      applyOverlayVisibility(active)

      if (!active) {
        if (lastRenderedPRef.current !== -2) {
          ctx.clearRect(0, 0, grid.w, grid.h)
          if (labelRef.current) labelRef.current.style.opacity = "0"
          lastRenderedPRef.current = -2
        }
        return
      }

      ctx.clearRect(0, 0, grid.w, grid.h)
      ctx.fillStyle = tileColorRef.current

      if (p >= COVER_END && p <= UNCOVER_START) {
        // Fast path: 100% solid screen coverage during the hold + label beat
        ctx.fillRect(0, 0, grid.w, grid.h)
      } else {
        const isCover = p < COVER_END
        const { cw, ch, cells } = grid
        const hasRoundRect = typeof ctx.roundRect === "function"

        for (let i = 0; i < cells.length; i++) {
          const cell = cells[i]
          let eased: number
          if (isCover) {
            const raw = clamp(
              (p - cell.normDist * WAVE_SPREAD) / TILE_WINDOW,
              0,
              1
            )
            eased = easeScene(raw)
          } else {
            const raw = clamp(
              (p - (UNCOVER_START + cell.normDist * WAVE_SPREAD)) / TILE_WINDOW,
              0,
              1
            )
            eased = 1 - easeScene(raw)
          }

          if (eased <= 0.002) continue

          const scale = eased * TILE_MAX_SCALE
          const tw = cw * scale
          const th = ch * scale
          const x = cell.cx - tw * 0.5
          const y = cell.cy - th * 0.5
          const radius = Math.min(tw, th) * 0.5 * (1 - eased)

          if (radius <= 0.5 || !hasRoundRect) {
            ctx.fillRect(x, y, tw, th)
          } else {
            ctx.beginPath()
            ctx.roundRect(x, y, tw, th, radius)
            ctx.fill()
          }
        }
      }

      // Editorial label beat synchronized across p in [LABEL_START, LABEL_END]
      const labelEl = labelRef.current
      if (labelEl) {
        if (p <= LABEL_START || p >= LABEL_END) {
          labelEl.style.opacity = "0"
        } else {
          const lt = (p - LABEL_START) / (LABEL_END - LABEL_START)
          let opacity = 1
          let ty = 0

          if (lt < 0.35) {
            const e = easeLabel(lt / 0.35)
            opacity = e
            ty = (1 - e) * 30
          } else if (lt > 0.7) {
            const e = easeLabel((lt - 0.7) / 0.3)
            opacity = 1 - e
            ty = -e * 30
          }

          const activeLabel =
            directionRef.current === "forward" ? forwardLabel : backwardLabel
          if (
            labelIndexRef.current &&
            labelIndexRef.current.textContent !== activeLabel.index
          ) {
            labelIndexRef.current.textContent = activeLabel.index
          }
          if (
            labelTitleRef.current &&
            labelTitleRef.current.textContent !== activeLabel.title
          ) {
            labelTitleRef.current.textContent = activeLabel.title
          }

          labelEl.style.opacity = String(opacity)
          labelEl.style.transform = `translate3d(0, ${ty}%, 0)`
        }
      }

      lastRenderedPRef.current = p
    }

    const step = (now: number) => {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60
      lastTime = now

      const targetP = computeTargetProgress()
      const diff = targetP - currentPRef.current

      if (Math.abs(diff) > SNAP_THRESHOLD) {
        // Large programmatic / scrollbar jump: snap immediately so tiles never linger
        currentPRef.current = targetP
      } else if (Math.abs(diff) < SETTLE_EPSILON) {
        currentPRef.current = targetP
      } else {
        const alpha = 1 - Math.exp(-DAMPING_LAMBDA * dt)
        currentPRef.current += diff * alpha

        // Guard fast flicks across midpoint so underlying DOM swap stays 100% hidden under solid tiles
        if (targetP >= 0.5 && currentPRef.current < COVER_END) {
          currentPRef.current = COVER_END
        } else if (targetP < 0.5 && currentPRef.current > UNCOVER_START) {
          currentPRef.current = UNCOVER_START
        }
      }

      applyAboutVisibility(targetP >= 0.5)

      const needsRender =
        Math.abs(currentPRef.current - lastRenderedPRef.current) > 0.0001 ||
        (overlayVisibleRef.current &&
          (currentPRef.current <= 0.0005 || currentPRef.current >= 0.9995))

      if (needsRender) {
        renderFrame(currentPRef.current)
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

    syncThemeColor()
    syncCanvasSize()
    // Snap initial progress on mount (e.g. page restored mid-scroll or deep-linked)
    const initialP = computeTargetProgress()
    currentPRef.current = initialP
    directionRef.current = initialP >= 0.5 ? "backward" : "forward"
    applyAboutVisibility(initialP >= 0.5)
    renderFrame(initialP)

    // Observe light/dark theme mutations directly on <html> so canvas color is always in sync
    const themeObserver = new MutationObserver(() => {
      syncThemeColor()
      lastRenderedPRef.current = -1
      renderFrame(currentPRef.current)
    })
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style"],
    })

    const onResize = () => {
      syncThemeColor()
      syncCanvasSize()
      wake()
    }

    window.addEventListener("scroll", wake, { passive: true })
    window.addEventListener("resize", onResize, { passive: true })

    return () => {
      cancelAnimationFrame(frameId)
      themeObserver.disconnect()
      window.removeEventListener("scroll", wake)
      window.removeEventListener("resize", onResize)
    }
  }, [
    tiles,
    reducedMotion,
    forwardLabel,
    backwardLabel,
    metrics.svh,
    metrics.heroH,
    metrics.coverPx,
    metrics.uncoverPx,
  ])

  const bridgeStyle = {
    "--tile-overlap-px": `${metrics.svh}px`,
    "--tile-about-top": `${metrics.aboutTopPx}px`,
  } as React.CSSProperties

  const aboutTrackStyle: React.CSSProperties | undefined =
    metrics.fixedAbout && metrics.heroH > 0
      ? { height: metrics.heroH + metrics.coverPx }
      : undefined

  return (
    <div className="tile-bridge" style={bridgeStyle}>
      <div
        ref={svhProbeRef}
        className="tile-bridge-svh-probe"
        aria-hidden="true"
      />

      <div
        ref={aboutTrackRef}
        className="tile-bridge-about-track"
        style={aboutTrackStyle}
      >
        <div id="about" className="tile-bridge-anchor" aria-hidden="true" />
        <div
          ref={aboutStickyRef}
          className={
            metrics.fixedAbout
              ? "tile-bridge-about-sticky is-fixed"
              : "tile-bridge-about-sticky"
          }
        >
          {about}
        </div>
        {!metrics.fixedAbout && metrics.coverPx > 0 ? (
          <div
            className="tile-bridge-spacer"
            style={{ height: metrics.coverPx }}
            aria-hidden="true"
          />
        ) : null}
      </div>

      <ExperienceLeadInContext.Provider value={metrics.uncoverPx}>
        <div className="tile-bridge-exp-track">
          <div className="tile-bridge-exp-sticky">{experience}</div>
          {metrics.uncoverPx > 0 ? (
            <div
              className="tile-bridge-exp-spacer"
              style={{ height: metrics.uncoverPx }}
              aria-hidden="true"
            />
          ) : null}
        </div>
      </ExperienceLeadInContext.Provider>

      {!reducedMotion && (
        <div ref={overlayRef} className="tile-bridge-overlay" aria-hidden="true">
          <canvas ref={canvasRef} className="tile-bridge-canvas" />
          <div ref={labelRef} className="tile-bridge-label">
            <span className="tile-bridge-label-index">
              <span ref={labelIndexRef}>{forwardLabel.index}</span>
              <span>/</span>
            </span>
            <p ref={labelTitleRef} className="tile-bridge-label-title">
              {forwardLabel.title}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
