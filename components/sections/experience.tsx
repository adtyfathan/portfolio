"use client"

import * as React from "react"
import Image from "next/image"

import { experienceHeader, experiences } from "@/lib/data/experience"
import { cn } from "@/lib/utils"

import "./experience.css"

/* Editorial Vermilion watercolour ramp matched to the Hero palette:
   [core Vermilion, warm coral body, Hero peach edge] */
const VERMILION_RAMP: [string, string, string] = [
  "#ff4829",
  "#ff7854",
  "#f8dccb",
]
const STRENGTH = 0.78
const RESIDUE = 0.2
const BLEED = 64
const BLEED_X = 40
const MAX_BUFFER_W = 600

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v
}

function smoothstep(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace("#", "").trim()
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]
  const v = parseInt(h.slice(0, 6), 16)
  if (Number.isNaN(v)) return [0, 0, 0]
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255]
}

function rampAt(
  edge: number[],
  body: number[],
  core: number[],
  t: number
): [number, number, number] {
  const u = clamp(t, 0, 1)
  const a = u < 0.5 ? edge : body
  const b = u < 0.5 ? body : core
  const k = u < 0.5 ? u * 2 : (u - 0.5) * 2
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ]
}

function fitFont(
  base: number,
  textWidth: number,
  avail: number,
  min = 18
): number {
  if (!(textWidth > 0) || textWidth <= avail) return base
  return Math.max(min, Math.floor(((base * avail) / textWidth) * 100) / 100)
}

function hash2(x: number, y: number, seed: number): number {
  let h =
    (Math.imul(x | 0, 374761393) +
      Math.imul(y | 0, 668265263) +
      Math.imul(seed | 0, 2246822519)) |
    0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

function valueNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const sx = fx * fx * (3 - 2 * fx)
  const sy = fy * fy * (3 - 2 * fy)
  const a = hash2(ix, iy, seed)
  const b = hash2(ix + 1, iy, seed)
  const c = hash2(ix, iy + 1, seed)
  const d = hash2(ix + 1, iy + 1, seed)
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy
}

function reachOfMonths(months: number): number {
  return clamp(0.36 + (months / 12) * 0.26, 0.38, 0.7)
}

function drynessOfYear(endYear: number, nowYear: number): number {
  return clamp((nowYear - endYear) / 8, 0, 0.55)
}

type Blob = {
  ox: number
  oy: number
  r: number
  w: number
  ph: number
  sp: number
}

type Smear = {
  canvas: HTMLCanvasElement | null
  ctx: CanvasRenderingContext2D | null
  img: ImageData | null
  noise: Float32Array
  hue: Float32Array
  grain: Float32Array
  low: Float32Array
  bw: number
  bh: number
  cssW: number
  cssH: number
  headH: number
  homeX: number
  homeY: number
  bleedX: number
  nameLeft: number
  logoRight: number
  nameW: number
  reach: number
  dry: number
  dim: number
  dimTarget: number
  nameTop: number
  nameH: number
  lastActive: number
  ramp: number[][]
  level: number
  target: number
  cx: number
  cy: number
  tx: number
  ty: number
  pointer: boolean
  blobs: Blob[]
  seed: number
  painted: boolean
}

function makeBlobs(seed: number): Blob[] {
  const r = (i: number) => hash2(i, 7, seed)
  const out: Blob[] = []
  for (let i = 0; i < 7; i++) {
    out.push({
      ox: -1 + (2 * i) / 6 + (r(i) - 0.5) * 0.22,
      oy: (r(i + 20) - 0.5) * 0.9,
      r: 0.72 + r(i + 40) * 0.36 - Math.abs(i - 3) * 0.05,
      w: 0.8 + r(i + 60) * 0.45 + (i === 3 ? 0.25 : 0),
      ph: r(i + 80) * 6.28,
      sp: 0.18 + r(i + 100) * 0.34,
    })
  }
  return out
}

function newSmear(seed: number): Smear {
  return {
    canvas: null,
    ctx: null,
    img: null,
    noise: new Float32Array(0),
    hue: new Float32Array(0),
    grain: new Float32Array(0),
    low: new Float32Array(0),
    bw: 0,
    bh: 0,
    cssW: 0,
    cssH: 0,
    headH: 0,
    homeX: 0,
    homeY: 0,
    bleedX: BLEED_X,
    nameLeft: 0,
    logoRight: 0,
    nameW: 0,
    reach: 0.5,
    dry: 0,
    dim: 1,
    dimTarget: 1,
    nameTop: 0,
    nameH: 0,
    lastActive: 0,
    ramp: [],
    level: 0,
    target: 0,
    cx: 0,
    cy: 0,
    tx: 0,
    ty: 0,
    pointer: false,
    blobs: makeBlobs(seed),
    seed,
    painted: false,
  }
}

function homeOf(s: Smear): [number, number] {
  return [
    s.homeX ? s.bleedX + s.homeX : s.cssW * 0.6,
    BLEED + (s.homeY || s.headH * 0.5),
  ]
}

function sizeSmear(s: Smear, w: number, h: number, headH: number) {
  s.cssW = w + s.bleedX * 2
  s.cssH = h + BLEED * 2
  s.headH = headH || h
  if (!s.canvas) return

  const scale = clamp(s.cssW / MAX_BUFFER_W, 1.5, 3)
  const bw = Math.max(8, Math.round(s.cssW / scale))
  const bh = Math.max(8, Math.round((s.cssH / s.cssW) * bw))

  s.canvas.style.left = `${-s.bleedX}px`
  s.canvas.style.width = `calc(100% + ${s.bleedX * 2}px)`

  if (bw === s.bw && bh === s.bh && s.img) return

  s.bw = bw
  s.bh = bh
  s.canvas.width = bw
  s.canvas.height = bh
  s.ctx = s.canvas.getContext("2d")
  s.img = s.ctx ? s.ctx.createImageData(bw, bh) : null

  const n = bw * bh
  s.noise = new Float32Array(n)
  s.hue = new Float32Array(n)
  s.low = new Float32Array(n)
  s.grain = new Float32Array(n)

  const u = scale / 3
  for (let y = 0; y < bh; y++) {
    for (let x = 0; x < bw; x++) {
      const i = y * bw + x
      const X = x * u
      const Y = y * u
      s.noise[i] =
        0.55 * valueNoise(X / 11, Y / 8, s.seed) +
        0.3 * valueNoise(X / 4, Y / 4, s.seed + 11) +
        0.15 * valueNoise(X / 1.6, Y / 1.6, s.seed + 17)
      s.hue[i] = valueNoise(
        (0.8 * X + 0.6 * Y) / 20,
        (0.8 * Y - 0.6 * X) / 20,
        s.seed + 31
      )
      s.low[i] = valueNoise(X / 40, Y / 40, s.seed + 41)
      s.grain[i] = hash2(x, y, s.seed + 23)
    }
  }
  s.painted = false
}

function paintSmear(
  s: Smear,
  time: number,
  ramp: number[][],
  strength: number,
  dark: boolean,
  faint = false
) {
  const ctx = s.ctx
  const img = s.img
  if (!ctx || !img || ramp.length < 3) return

  const data = img.data
  data.fill(0)

  const level = s.level
  if (level > 0.002) {
    const bw = s.bw
    const bh = s.bh
    const sc = s.cssW / bw
    const grow = 1 - Math.pow(1 - clamp(level, 0, 1), 3)
    const narrow = s.cssW < 560
    const span =
      clamp((s.nameW || s.cssW * 0.3) * s.reach, 60, 320) * (0.5 + 0.5 * grow)
    const R =
      clamp(s.headH * (narrow ? 0.95 : 1.12), 70, 200) * (0.55 + 0.45 * grow)
    const dry = s.dry
    const fade =
      smoothstep(0, 0.35, level) * strength * (1 - dry * (dark ? 0.08 : 0.45))
    const tooth = 0.76 + dry * 0.6
    const [edge, body, core] = ramp
    const n = s.blobs.length
    const bx = new Float32Array(n)
    const by = new Float32Array(n)
    const br = new Float32Array(n)

    let x0 = bw
    let x1 = 0
    let y0 = bh
    let y1 = 0
    const SQ = 1.65

    for (let k = 0; k < n; k++) {
      const b = s.blobs[k]
      const px =
        s.cx + b.ox * span + Math.sin(time * b.sp + b.ph) * R * 0.12
      const py =
        s.cy + b.oy * R * 0.4 + Math.cos(time * b.sp * 0.8 + b.ph) * R * 0.06
      const rr = (b.r * R) / sc
      bx[k] = px / sc
      by[k] = py / sc
      br[k] = rr * rr
      x0 = Math.min(x0, bx[k] - rr)
      x1 = Math.max(x1, bx[k] + rr)
      y0 = Math.min(y0, by[k] - rr / SQ)
      y1 = Math.max(y1, by[k] + rr / SQ)
    }

    const hasTextBounds = s.nameW > 0
    const rightAvail = hasTextBounds
      ? Math.max(0, s.cssW - (s.bleedX + s.nameLeft + s.nameW))
      : 0
    const gap =
      hasTextBounds && s.logoRight > 0
        ? Math.max(0, s.nameLeft - s.logoRight)
        : 0
    const logoMargin = gap > 0 ? Math.max(8, gap * 0.34) : 0
    const padX = hasTextBounds
      ? Math.min(Math.max(0, gap - logoMargin), rightAvail)
      : 0
    const leftBound = hasTextBounds
      ? (s.bleedX + s.nameLeft - padX) / sc
      : 0
    const rightBound = hasTextBounds
      ? Math.min(bw - 1, (s.bleedX + s.nameLeft + s.nameW + padX) / sc)
      : bw - 1
    const featherX = hasTextBounds
      ? Math.min(padX * 0.68, Math.max(s.bleedX - 4, 28)) / sc
      : 0
    const xs = Math.max(0, Math.floor(Math.max(x0, leftBound)))
    const xe = Math.min(bw - 1, Math.ceil(Math.min(x1, rightBound)))
    const ys = Math.max(0, Math.floor(y0))
    const ye = Math.min(bh - 1, Math.ceil(y1))

    const bandTop = s.nameH ? s.nameTop - s.nameH * 0.3 : 0
    const bandBottom = s.nameH ? s.nameTop + s.nameH * 1.02 : s.headH - 6
    const top = (BLEED + Math.max(0, bandTop)) / sc
    const bottom = (BLEED + bandBottom) / sc
    const feather = Math.min(36, (bandBottom - bandTop) * 0.4) / sc
    const side = Math.max(s.bleedX - 4, 28) / sc

    for (let y = ys; y <= ye; y++) {
      const env =
        smoothstep(top, top + feather, y) *
        (1 - smoothstep(bottom - feather, bottom, y))
      if (env <= 0) continue

      for (let x = xs; x <= xe; x++) {
        let f = 0
        for (let k = 0; k < n; k++) {
          const dx = x - bx[k]
          const dy = (y - by[k]) * SQ
          const d2 = dx * dx + dy * dy
          if (d2 < br[k]) {
            const q = 1 - d2 / br[k]
            f += q * q * s.blobs[k].w
          }
        }
        const horizEnv =
          hasTextBounds && featherX > 0
            ? smoothstep(leftBound, leftBound + featherX, x) *
              (1 - smoothstep(rightBound - featherX, rightBound, x))
            : smoothstep(0, side, x) *
              (1 - smoothstep(bw - 1 - side, bw - 1, x))
        f *= env * horizEnv
        if (f < 0.04) continue

        const i = y * bw + x
        const fe =
          f * (1 - tooth / 2 + tooth * s.noise[i]) + (s.low[i] - 0.5) * 0.24
        const wash = dark
          ? smoothstep(0.2, 0.34, fe)
          : smoothstep(0.2, 0.6, fe)
        const rim =
          smoothstep(0.2, 0.3, fe) * (1 - smoothstep(0.3, 0.5, fe))
        const depth = clamp(
          smoothstep(0.3, 1.55, fe) +
            (s.hue[i] - 0.5) * 0.6 +
            rim * (0.55 + dry * 0.4),
          0,
          1
        )
        const c = rampAt(
          edge,
          body,
          core,
          dark && faint ? 0.7 + depth * 0.3 : depth
        )
        if (dry > 0 && !dark) {
          const grey = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11
          for (let q = 0; q < 3; q++) c[q] += (grey - c[q]) * dry * 0.15
        }
        const g = s.grain[i]
        const shade = 1 - rim * (0.07 + dry * 0.2) + (g - 0.5) * 0.05
        const a =
          (wash * (0.86 + 0.14 * depth) + rim * 0.1) *
          (0.9 + 0.1 * g * (1 + dry)) *
          fade
        const j = i * 4
        data[j] = c[0] * shade
        data[j + 1] = c[1] * shade
        data[j + 2] = c[2] * shade
        data[j + 3] = a > 1 ? 255 : a * 255
      }
    }
  }

  ctx.putImageData(img, 0, 0)
  s.painted = level > 0.002
}

export function Experience({ className }: { className?: string }) {
  const uid = React.useId().replace(/:/g, "")
  const [openIndex, setOpenIndex] = React.useState<number | null>(0)
  const [hovered, setHovered] = React.useState<number | null>(null)
  const [focused, setFocused] = React.useState<number | null>(null)
  const [enter, setEnter] = React.useState<"pending" | "done">("pending")

  const rootRef = React.useRef<HTMLElement | null>(null)
  const smears = React.useRef<Smear[]>([])
  const rowEls = React.useRef<(HTMLLIElement | null)[]>([])
  const nameEls = React.useRef<(HTMLSpanElement | null)[]>([])
  const textEls = React.useRef<(HTMLSpanElement | null)[]>([])
  const logoEls = React.useRef<(HTMLSpanElement | null)[]>([])
  const loop = React.useRef({
    raf: 0,
    last: 0,
    frame: 0,
    clock: 0,
    visible: true,
    reduced: false,
    dark: false,
  })

  const ensureSmear = React.useCallback((i: number): Smear => {
    if (!smears.current[i]) smears.current[i] = newSmear(i * 7919 + 101)
    return smears.current[i]
  }, [])

  const kick = React.useCallback(() => {
    const st = loop.current
    if (st.raf || typeof window === "undefined") return

    const tick = (now: number) => {
      st.raf = 0
      const dt = st.last ? Math.min(0.05, (now - st.last) / 1000) : 0.016
      st.last = now
      st.frame++

      let alive = false
      let moving = false
      let breathing = false

      for (const s of smears.current) {
        if (!s || !s.ctx) continue
        const prevLevel = s.level
        const prevX = s.cx
        const prevY = s.cy

        if (st.reduced) {
          if (s.dim !== s.dimTarget) s.painted = false
          s.dim = s.dimTarget
          s.level = s.target
          s.cx = s.tx
          s.cy = s.ty
        } else {
          const tau = s.target > s.level ? 0.3 : 0.2
          s.level += (s.target - s.level) * (1 - Math.exp(-dt / tau))
          if (Math.abs(s.target - s.level) < 0.002) s.level = s.target

          const prevDim = s.dim
          s.dim += (s.dimTarget - s.dim) * (1 - Math.exp(-dt / 0.2))
          if (Math.abs(s.dimTarget - s.dim) < 0.002) s.dim = s.dimTarget
          if (s.dim !== prevDim) s.painted = false

          const k = 1 - Math.exp(-dt / 0.26)
          s.cx += (s.tx - s.cx) * k
          s.cy += (s.ty - s.cy) * k
        }

        const changed =
          Math.abs(s.level - prevLevel) > 1e-4 ||
          Math.abs(s.cx - prevX) > 0.05 ||
          Math.abs(s.cy - prevY) > 0.05
        if (changed) moving = true

        const active = s.level > 0.002 || s.target > 0
        const breathes = active && !st.reduced && now - s.lastActive < 3000
        if (breathes) breathing = true
        if (active) alive = true

        if (active || s.painted) {
          if (
            changed ||
            !s.painted ||
            (breathes && st.frame % 2 === 0) ||
            !active
          ) {
            paintSmear(
              s,
              st.clock,
              s.ramp,
              (st.dark ? Math.min(1, STRENGTH * 1.1) : STRENGTH) * s.dim,
              st.dark,
              s.dim < 0.6
            )
          }
        }
      }

      if (breathing) st.clock += dt
      const keepGoing = st.visible && alive && (moving || breathing)
      if (keepGoing) st.raf = requestAnimationFrame(tick)
      else st.last = 0
    }

    st.raf = requestAnimationFrame(tick)
  }, [])

  /* Sync pigment ramp & dark-surface tuning whenever <html> theme class changes */
  React.useEffect(() => {
    const st = loop.current
    st.reduced =
      typeof matchMedia !== "undefined" &&
      matchMedia("(prefers-reduced-motion: reduce)").matches

    const base = VERMILION_RAMP.map(hexToRgb)

    const update = () => {
      st.dark = document.documentElement.classList.contains("dark")
      const nowYear = new Date().getFullYear()

      experiences.forEach((item, i) => {
        const s = ensureSmear(i)
        s.ramp = st.dark
          ? [
              base[2].map((v, j) => v * 0.65 + base[1][j] * 0.35),
              base[1],
              base[0],
            ]
          : [base[2], base[1], base[0]]
        s.reach = reachOfMonths(item.tenureMonths)
        s.dry = drynessOfYear(item.endYear, nowYear)
        s.painted = false
      })
      kick()
    }

    update()

    const mo = new MutationObserver(update)
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    })
    return () => mo.disconnect()
  }, [ensureSmear, kick])

  /* Update wash intensity targets based on open, hovered, and focused row */
  React.useEffect(() => {
    experiences.forEach((_, i) => {
      const s = ensureSmear(i)
      const pointed = i === hovered || i === focused
      const elsewhere =
        (hovered !== null && hovered !== i) ||
        (focused !== null && focused !== i)
      const isOpen = i === openIndex
      const rest = Math.min(0.5, RESIDUE * (0.55 + s.dry * 0.75))
      const next = pointed || isOpen ? 1 : RESIDUE > 0 ? 0.75 : 0
      const dim = pointed ? 1 : isOpen ? (elsewhere ? 0.22 : 1) : rest

      if (next !== s.target || dim !== s.dimTarget) {
        s.lastActive = performance.now()
      }
      s.target = next
      s.dimTarget = dim
      if (!s.pointer) [s.tx, s.ty] = homeOf(s)
    })
    kick()
  }, [openIndex, hovered, focused, ensureSmear, kick])

  /* Measure wordmarks & size canvas buffers cleanly on resize */
  React.useEffect(() => {
    const root = rootRef.current
    if (!root || typeof ResizeObserver === "undefined") return

    const fit = () => {
      nameEls.current.forEach((el) => {
        if (!el || !el.parentElement) return
        el.style.fontSize = ""
        const base = parseFloat(getComputedStyle(el).fontSize) || 64
        const size = fitFont(base, el.scrollWidth, el.parentElement.clientWidth)
        if (size !== base) el.style.fontSize = `${size}px`
      })
    }

    const sizeRow = (i: number) => {
      const li = rowEls.current[i]
      if (!li) return
      const s = ensureSmear(i)
      const head = li.querySelector(".pel-trigger") as HTMLElement | null
      const first = !s.cssW

      s.bleedX = clamp(
        Math.floor(
          li.getBoundingClientRect().left - root.getBoundingClientRect().left
        ) - 4,
        0,
        BLEED_X
      )
      sizeSmear(
        s,
        li.clientWidth,
        li.offsetHeight,
        head ? head.offsetHeight : li.offsetHeight
      )

      const tm = textEls.current[i]
      const lm = logoEls.current[i]
      if (tm) {
        const lr = li.getBoundingClientRect()
        const tr = tm.getBoundingClientRect()
        const nextLeft = tr.left - lr.left
        const nextLogoRight = lm ? lm.getBoundingClientRect().right - lr.left : 0
        if (
          nextLeft !== s.nameLeft ||
          nextLogoRight !== s.logoRight ||
          tr.width !== s.nameW
        ) {
          s.painted = false
        }
        s.nameLeft = nextLeft
        s.logoRight = nextLogoRight
        s.homeX = s.nameLeft + tr.width / 2
        s.nameTop = tr.top - lr.top
        s.nameH = tr.height
        s.homeY = s.nameTop + tr.height * 0.5
        s.nameW = tr.width
      }
      if (first || !s.pointer) {
        ;[s.tx, s.ty] = homeOf(s)
        if (first) {
          s.cx = s.tx
          s.cy = s.ty
        }
      }
    }

    const ro = new ResizeObserver((entries) => {
      for (const e of entries) {
        if (e.target === root) {
          fit()
          rowEls.current.forEach((_, i) => sizeRow(i))
        } else {
          const i = rowEls.current.indexOf(e.target as HTMLLIElement)
          if (i > -1) sizeRow(i)
        }
      }
      kick()
    })

    ro.observe(root)
    rowEls.current.forEach((li) => li && ro.observe(li))
    fit()
    rowEls.current.forEach((_, i) => sizeRow(i))
    document.fonts?.ready
      .then(() => {
        fit()
        rowEls.current.forEach((_, i) => sizeRow(i))
        kick()
      })
      .catch(() => {})
    kick()

    return () => ro.disconnect()
  }, [ensureSmear, kick])

  /* Reveal entrance & pause pigment loop when off screen or tab hidden */
  React.useEffect(() => {
    const root = rootRef.current
    const st = loop.current
    if (!root || typeof IntersectionObserver === "undefined") return

    const io = new IntersectionObserver(
      ([entry]) => {
        st.visible = entry.isIntersecting
        if (entry.isIntersecting) {
          setEnter("done")
          kick()
        }
      },
      { threshold: 0.05 }
    )
    io.observe(root)

    const vis = () => {
      st.visible = document.visibilityState === "visible"
      if (st.visible) kick()
    }
    document.addEventListener("visibilitychange", vis)

    return () => {
      io.disconnect()
      document.removeEventListener("visibilitychange", vis)
    }
  }, [kick])

  React.useEffect(() => {
    const st = loop.current
    return () => {
      if (st.raf) cancelAnimationFrame(st.raf)
      st.raf = 0
    }
  }, [])

  const toggle = (i: number) => {
    const s = ensureSmear(i)
    s.pointer = false
    ;[s.tx, s.ty] = homeOf(s)
    setOpenIndex((current) => (current === i ? null : i))
  }

  const onMove = React.useCallback(
    (i: number, e: React.PointerEvent) => {
      if (e.pointerType === "touch") return
      const li = rowEls.current[i]
      if (!li) return

      const s = ensureSmear(i)
      const r = li.getBoundingClientRect()
      const hx = homeOf(s)[0]
      const w = s.nameW || s.cssW * 0.3

      s.tx = clamp(
        hx + (e.clientX - r.left + s.bleedX - hx) * 0.35,
        hx - w * 0.18,
        hx + w * 0.12
      )
      s.lastActive = e.timeStamp

      const y0 = s.nameH ? s.nameTop + s.nameH * 0.3 : s.headH * 0.35
      const y1 = s.nameH ? s.nameTop + s.nameH * 0.7 : s.headH * 0.7
      s.ty = BLEED + clamp(e.clientY - r.top, y0, y1)

      if (s.level < 0.05) {
        s.cx = s.tx
        s.cy = s.ty
      }
      s.pointer = true
      kick()
    },
    [ensureSmear, kick]
  )

  const onLeave = (i: number) => {
    const s = ensureSmear(i)
    s.pointer = false
    ;[s.tx, s.ty] = homeOf(s)
    setHovered((h) => (h === i ? null : h))
  }

  const headingId = `${uid}-heading`

  return (
    <section
      id="experience"
      ref={(el) => {
        rootRef.current = el
      }}
      className={cn("pel-root", className)}
      aria-labelledby={headingId}
      data-enter={enter}
    >
      <div className="pel-wrap">
        <header className="pel-head">
          <p className="pel-eyebrow">
            <span>{experienceHeader.index}</span>
            <span aria-hidden className="pel-eyebrow-sep">
              /
            </span>
            <span>{experienceHeader.eyebrow}</span>
          </p>
          <h2 id={headingId} className="pel-title">
            {experienceHeader.heading}
          </h2>
          <p className="pel-intro">{experienceHeader.intro}</p>
        </header>

        <ol className="pel-list">
          {experiences.map((item, i) => {
            const isOpen = openIndex === i
            const lit = isOpen || hovered === i || focused === i
            const btnId = `${uid}-b${i}`
            const panelId = `${uid}-p${i}`

            return (
              <li
                key={item.id}
                ref={(el) => {
                  rowEls.current[i] = el
                }}
                className="pel-row"
                data-open={isOpen ? "true" : "false"}
                data-lit={lit ? "true" : "false"}
                style={{ "--i": i + 1 } as React.CSSProperties}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "touch") setHovered(i)
                  onMove(i, e)
                }}
                onPointerMove={(e) => onMove(i, e)}
                onPointerLeave={() => onLeave(i)}
              >
                <canvas
                  className="pel-ink"
                  aria-hidden="true"
                  ref={(el) => {
                    const s = ensureSmear(i)
                    if (el && s.canvas !== el) {
                      s.canvas = el
                      s.ctx = null
                      s.img = null
                      s.bw = 0
                      s.bh = 0
                      if (s.cssW) sizeSmear(s, s.cssW, s.cssH, s.headH)
                    }
                  }}
                />

                <h3 className="pel-h">
                  <button
                    type="button"
                    id={btnId}
                    className="pel-trigger"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(i)}
                    onFocus={(e) => {
                      if (e.currentTarget.matches(":focus-visible")) {
                        ensureSmear(i).lastActive = performance.now()
                        setFocused(i)
                      }
                    }}
                    onBlur={() => setFocused((f) => (f === i ? null : f))}
                  >
                    <span className="pel-left">
                      <span className="pel-when">
                        <span>({item.duration})</span>
                        <span className="pel-x" aria-hidden="true" />
                      </span>
                      <span className="pel-role">{item.role}</span>
                    </span>

                    <span className="pel-namecell">
                      <span
                        className="pel-name"
                        ref={(el) => {
                          nameEls.current[i] = el
                        }}
                      >
                        <span
                          className="pel-logo"
                          aria-hidden="true"
                          ref={(el) => {
                            logoEls.current[i] = el
                          }}
                        >
                          <Image
                            src={item.logo}
                            alt=""
                            width={112}
                            height={112}
                          />
                        </span>
                        <span
                          className="pel-wordmark"
                          ref={(el) => {
                            textEls.current[i] = el
                          }}
                        >
                          {item.wordmark}
                        </span>
                      </span>
                    </span>
                  </button>
                </h3>

                <div
                  id={panelId}
                  className="pel-panel"
                  role="region"
                  aria-labelledby={btnId}
                  aria-hidden={!isOpen}
                >
                  <div className="pel-clip">
                    <div className="pel-body">
                      <dl className="pel-meta">
                        {item.company !== item.wordmark && (
                          <>
                            <dt className="pel-label">Org</dt>
                            <dd>{item.company}</dd>
                          </>
                        )}
                        <dt className="pel-label">Role</dt>
                        <dd>{item.role}</dd>
                        <dt className="pel-label">Location</dt>
                        <dd>{item.location}</dd>
                        <dt className="pel-label">Focus</dt>
                        <dd>{item.industry}</dd>
                        {item.link && (
                          <>
                            <dt className="pel-label">Work</dt>
                            <dd>
                              <a
                                href={item.link.href}
                                tabIndex={isOpen ? undefined : -1}
                              >
                                {item.link.label}
                              </a>
                            </dd>
                          </>
                        )}
                      </dl>

                      <div className="pel-copy">
                        {item.summary.map((paragraph, idx) => (
                          <p key={idx}>{paragraph}</p>
                        ))}

                        <ul className="pel-tags" aria-label="Technologies">
                          {item.technologies.map((tech) => (
                            <li key={tech}>{tech}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
