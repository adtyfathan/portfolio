"use client"

import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import type { PointerEvent as ReactPointerEvent, SVGProps } from "react"
import Image from "next/image"
import { ArrowRightIcon, ArrowUpRightIcon, DownloadIcon } from "lucide-react"
import {
  animate,
  AnimatePresence,
  domAnimation,
  LazyMotion,
  m,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react"
import type { MotionStyle, Transition } from "motion/react"

import { ThemeToggle } from "@/components/layout/theme-toggle"
import {
  heroDispatch,
  heroDossierCard,
  heroDossiers,
  heroIntro,
  heroNav,
  heroSocials,
  profile,
} from "@/lib/data/profile"
import type { DossierArt } from "@/lib/data/profile"
import { cn } from "@/lib/utils"

import "./hero.css"

const EASE = [0.16, 1, 0.3, 1] as const
const SWEEP_EASE = [0.76, 0, 0.24, 1] as const

const MOTION = {
  delays: {
    nav: 0,
    first: 0.1,
    last: 0.25,
    portrait: 0.4,
    book: 0.6,
    pad: 0.7,
    intro: 0.8,
    socials: 1.15,
  },
  letterStagger: 0.055,
  depth: { portrait: 12, first: 6, last: 9 },
  letter: {
    perCharacter: 0.055,
    pauseAfterPunctuation: 0.32,
    beforeSeal: 1.4,
    press: 0.8,
    sealHold: 4.8,
  },
  bookTilt: 14,
  bookOpen: 34,
  bookCycle: 3.4,
  spotlight: { radius: 145, readyAfter: 2.1 },
  cursor: { dot: 10, ring: 44, disc: 72, readLabel: "Click" },
} as const

const SPLASH = {
  drawAt: 0.1,
  drawDuration: 0.75,
  floodAt: 0.7,
  floodDuration: 0.65,
  openAt: 1.4,
  openDuration: 0.85,
  fontTimeout: 1.2,
} as const

const MEDIA = {
  finePointer: "(hover: hover) and (pointer: fine)",
  composition: "(min-width: 1024px) and (min-aspect-ratio: 5/4)",
  reducedMotion: "(prefers-reduced-motion: reduce)",
} as const

const IntroContext = createContext(true)
const OnScreenContext = createContext(true)

function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query)
      list.addEventListener("change", onChange)
      return () => list.removeEventListener("change", onChange)
    },
    [query]
  )

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  )
}

function reveal(
  reduceMotion: boolean | null,
  delay: number,
  duration = 1
): Transition {
  return reduceMotion ? { duration: 0 } : { delay, duration, ease: EASE }
}

function AuthorInkFilters(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden
      focusable="false"
      className="absolute"
      {...props}
    >
      <filter id="ea-ink-duotone" colorInterpolationFilters="sRGB">
        <feColorMatrix
          type="matrix"
          values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0"
        />
        <feComponentTransfer>
          <feFuncR type="table" tableValues="0.090 0.25 1 0.965" />
          <feFuncG type="table" tableValues="0.078 0.215 0.282 0.957" />
          <feFuncB type="table" tableValues="0.071 0.195 0.161 0.941" />
        </feComponentTransfer>
      </filter>

      <filter id="ea-ink-outline">
        <feMorphology
          in="SourceAlpha"
          operator="erode"
          radius="2"
          result="inside"
        />
        <feComposite in="SourceGraphic" in2="inside" operator="out" />
      </filter>
    </svg>
  )
}

/* Bespoke pastel editorial SVG covers for the 4 flagship projects */
function CoverQuiz(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 100 139"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      {...props}
    >
      <rect width="100" height="139" fill="#f8dccb" />
      <circle cx="50" cy="96" r="38" fill="#fbe7da" />
      <circle cx="50" cy="96" r="24" fill="#ff9f80" />
      <rect y="96" width="100" height="43" fill="#f3c7ae" />
      <rect x="14" y="104" width="72" height="3.2" rx="1.6" fill="#eab295" />
      <rect x="14" y="112" width="54" height="3.2" rx="1.6" fill="#ff9f80" />
      <rect x="14" y="120" width="38" height="3.2" rx="1.6" fill="#eab295" />
    </svg>
  )
}

function CoverGeo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 100 139"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      {...props}
    >
      <rect width="100" height="139" fill="#d3e3d2" />
      <circle
        cx="64"
        cy="98"
        r="44"
        fill="none"
        stroke="#bcd4bd"
        strokeWidth="2.5"
      />
      <circle
        cx="64"
        cy="98"
        r="31"
        fill="none"
        stroke="#a9c8b1"
        strokeWidth="2.5"
      />
      <circle
        cx="64"
        cy="98"
        r="18"
        fill="#e6efdf"
        stroke="#8fb59a"
        strokeWidth="2"
      />
      <circle cx="64" cy="98" r="5" fill="#ff7457" />
      <rect x="12" y="116" width="34" height="7" rx="1.5" fill="#8fb59a" />
      <rect x="12" y="105" width="24" height="7" rx="1.5" fill="#a9c8b1" />
    </svg>
  )
}

function CoverGrid(props: SVGProps<SVGSVGElement>) {
  const nodes = Array.from({ length: 20 }, (_, index) => ({
    x: 20 + (index % 5) * 15,
    y: 84 + Math.floor(index / 5) * 11,
    active: index === 7 || index === 12 || index === 13,
  }))

  return (
    <svg
      viewBox="0 0 100 139"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      {...props}
    >
      <rect width="100" height="139" fill="#d3e6f1" />
      <path
        d="M50 95 L50 106 L65 106"
        fill="none"
        stroke="#7eb1ce"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {nodes.map((node) => (
        <circle
          key={`${node.x}-${node.y}`}
          cx={node.x}
          cy={node.y}
          r={node.active ? 4.6 : 3.2}
          fill={node.active ? "#ff9f80" : "#a3c8de"}
        />
      ))}
    </svg>
  )
}

function CoverVision(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 100 139"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      {...props}
    >
      <rect width="100" height="139" fill="#e2daf0" />
      <circle cx="78" cy="86" r="26" fill="#ede7f7" />
      <path
        d="M22 108 L44 92 L62 104 L78 86"
        fill="none"
        stroke="#b4a6d8"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g fill="#7c67ad">
        <circle cx="22" cy="108" r="3.4" />
        <circle cx="44" cy="92" r="3.4" />
        <circle cx="62" cy="104" r="3.4" />
      </g>
      <circle cx="78" cy="86" r="5" fill="#ff7457" />
    </svg>
  )
}

const COVER_ART: Record<DossierArt, typeof CoverQuiz> = {
  quiz: CoverQuiz,
  geo: CoverGeo,
  grid: CoverGrid,
  vision: CoverVision,
}

type InkButtonProps = {
  label: string
  icon?: "right" | "up-right"
  href?: string
  disabled?: boolean
  onClick?: () => void
  className?: string
}

function InkButton({
  label,
  icon = "right",
  href,
  disabled = false,
  onClick,
  className,
}: InkButtonProps) {
  const Arrow = icon === "up-right" ? ArrowUpRightIcon : ArrowRightIcon
  const classes = cn(
    "ea-cta",
    icon === "up-right" && "ea-cta-diagonal",
    className
  )

  const content = (
    <>
      <span className="ea-cta-label">{label}</span>
      <span aria-hidden className="ea-cta-mark">
        <Arrow className="ea-cta-arrow ea-cta-arrow-out" strokeWidth={2} />
        <Arrow className="ea-cta-arrow ea-cta-arrow-in" strokeWidth={2} />
      </span>
    </>
  )

  if (href) {
    return (
      <a href={href} className={classes}>
        {content}
      </a>
    )
  }

  return (
    <button
      type="button"
      className={classes}
      disabled={disabled}
      onClick={onClick}
    >
      {content}
    </button>
  )
}

function measureKerning(element: HTMLElement, text: string) {
  const context = document.createElement("canvas").getContext("2d")
  if (!context) return []

  const style = getComputedStyle(element)
  const shown =
    style.textTransform === "uppercase" ? text.toUpperCase() : text

  context.font = `${style.fontWeight} 100px ${style.fontFamily}`
  const width = (value: string) => context.measureText(value).width

  return [...shown].map((letter, index) => {
    const next = shown[index + 1]
    return next ? (width(letter + next) - width(letter) - width(next)) / 100 : 0
  })
}

type MaskedWordProps = {
  text: string
  delay: number
  from: "below" | "above"
  reverse?: boolean
}

function MaskedWord({ text, delay, from, reverse = false }: MaskedWordProps) {
  const [kerning, setKerning] = useState<number[]>([])
  const wordRef = useRef<HTMLSpanElement>(null)
  const reduceMotion = useReducedMotion()
  const started = useContext(IntroContext)

  const letters = [...text]
  const offset = from === "below" ? "105%" : "-105%"

  useEffect(() => {
    let active = true

    document.fonts.ready.then(() => {
      if (active && wordRef.current) {
        setKerning(measureKerning(wordRef.current, text))
      }
    })

    return () => {
      active = false
    }
  }, [text])

  return (
    <span ref={wordRef} aria-hidden className="inline-block whitespace-nowrap">
      {letters.map((letter, index) => {
        const order = reverse ? letters.length - 1 - index : index

        return (
          <span
            key={`${letter}-${index}`}
            className="ea-letter-mask inline-block"
            style={
              kerning[index]
                ? { marginRight: `${kerning[index]}em` }
                : undefined
            }
          >
            <m.span
              className="inline-block"
              initial={{ transform: `translateY(${offset})` }}
              animate={started ? { transform: "translateY(0%)" } : undefined}
              transition={reveal(
                reduceMotion,
                delay + order * MOTION.letterStagger,
                1.05
              )}
            >
              {letter}
            </m.span>
          </span>
        )
      })}
    </span>
  )
}

type CursorMode = "dot" | "link" | "read"
const TRAIL_SPRING = { stiffness: 420, damping: 34, mass: 0.5 }

function modeFor(target: EventTarget | null): CursorMode {
  if (!(target instanceof Element)) return "dot"
  if (target.closest(".ea-book-frame")) return "read"
  if (target.closest("a, button")) return "link"
  return "dot"
}

function InkCursor() {
  const [mode, setMode] = useState<CursorMode>("dot")
  const rootRef = useRef<HTMLDivElement>(null)
  const modeRef = useRef<CursorMode>("dot")

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const visible = useMotionValue(0)
  const trailX = useSpring(x, TRAIL_SPRING)
  const trailY = useSpring(y, TRAIL_SPRING)

  const { dot, ring, disc, readLabel } = MOTION.cursor

  useEffect(() => {
    const hero = rootRef.current?.parentElement
    if (!hero) return

    const handleMove = (event: PointerEvent) => {
      const rect = hero.getBoundingClientRect()
      const next = modeFor(event.target)

      x.set(event.clientX - rect.left)
      y.set(event.clientY - rect.top)
      visible.set(1)

      if (next !== modeRef.current) {
        modeRef.current = next
        setMode(next)
      }
    }

    const handleLeave = () => visible.set(0)

    hero.addEventListener("pointermove", handleMove, { passive: true })
    hero.addEventListener("pointerleave", handleLeave)

    return () => {
      hero.removeEventListener("pointermove", handleMove)
      hero.removeEventListener("pointerleave", handleLeave)
    }
  }, [x, y, visible])

  return (
    <div
      ref={rootRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-[60] overflow-hidden"
    >
      <m.div
        className="absolute top-0 left-0"
        style={{ x: trailX, y: trailY, opacity: visible }}
      >
        <m.div
          className="ea-border-accent absolute rounded-full border-[1.5px]"
          style={{ width: ring, height: ring, left: -ring / 2, top: -ring / 2 }}
          initial={{ transform: "scale(0.2)", opacity: 0 }}
          animate={
            mode === "link"
              ? { transform: "scale(1)", opacity: 1 }
              : { transform: "scale(0.2)", opacity: 0 }
          }
          transition={{ duration: 0.35, ease: EASE }}
        />
        <m.div
          className="ea-bg-accent absolute grid place-items-center rounded-full text-[11px] font-medium tracking-[0.18em] text-[#f6f4f0] uppercase"
          style={{ width: disc, height: disc, left: -disc / 2, top: -disc / 2 }}
          initial={{ transform: "scale(0)", opacity: 0 }}
          animate={
            mode === "read"
              ? { transform: "scale(1)", opacity: 1 }
              : { transform: "scale(0)", opacity: 0 }
          }
          transition={{ duration: 0.4, ease: EASE }}
        >
          {readLabel}
        </m.div>
      </m.div>

      <m.div
        className="absolute top-0 left-0"
        style={{ x, y, opacity: visible }}
      >
        <m.div
          className="ea-bg-accent ea-ring-page absolute rounded-full ring-2"
          style={{ width: dot, height: dot, left: -dot / 2, top: -dot / 2 }}
          animate={{
            transform:
              mode === "dot"
                ? "scale(1)"
                : mode === "link"
                  ? "scale(0.5)"
                  : "scale(0)",
          }}
          transition={{ duration: 0.3, ease: EASE }}
        />
      </m.div>
    </div>
  )
}

const FLOOD = { fromRadius: 70, toRadius: 760 }

function InkSplash({ onOpen }: { onOpen: () => void }) {
  const [tracing, setTracing] = useState(false)
  const [done, setDone] = useState(false)
  const openedRef = useRef(false)

  const clipId = useId()
  const wipeId = useId()
  const hole = useMotionValue(0)
  const holeEdge = useTransform(hole, (value) => value - 1)
  const maskImage = useMotionTemplate`radial-gradient(circle ${hole}px at 50% 50%, transparent ${holeEdge}px, #000 ${hole}px)`

  const open = useCallback(() => {
    if (openedRef.current) return

    openedRef.current = true
    onOpen()

    const radius = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 24
    animate(hole, radius, {
      duration: SPLASH.openDuration,
      ease: SWEEP_EASE,
    }).then(() => setDone(true))
  }, [hole, onOpen])

  useEffect(() => {
    let active = true
    const timeout = new Promise((resolve) =>
      window.setTimeout(resolve, SPLASH.fontTimeout * 1000)
    )

    Promise.race([document.fonts.ready, timeout]).then(() => {
      if (active) setTracing(true)
    })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!tracing) return
    const timer = window.setTimeout(open, SPLASH.openAt * 1000)
    return () => window.clearTimeout(timer)
  }, [tracing, open])

  useEffect(() => {
    if (done) return

    const root = document.documentElement
    const previous = root.style.overflow

    root.style.overflow = "hidden"
    window.addEventListener("keydown", open)

    return () => {
      root.style.overflow = previous
      window.removeEventListener("keydown", open)
    }
  }, [done, open])

  if (done) return null

  return (
    <m.div
      aria-hidden
      className="ea-splash ea-bg-splash fixed top-0 left-0 z-50 flex h-svh w-full flex-col"
      style={{ maskImage, WebkitMaskImage: maskImage }}
      onPointerDown={open}
    >
      <div className="ea-wrap flex h-19 shrink-0 items-center">
        <m.p
          className="ea-text-splash-muted flex gap-[0.6em] text-[11px] font-medium tracking-[0.2em] uppercase"
          initial={{ opacity: 0 }}
          animate={tracing ? { opacity: 1 } : undefined}
          transition={{ delay: 0.2, duration: 0.8 }}
        >
          {heroIntro.roles.map((role, index) => (
            <Fragment key={role}>
              {index > 0 && <span className="ea-text-accent">/</span>}
              <span>{role}</span>
            </Fragment>
          ))}
        </m.p>
      </div>

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <svg
          viewBox="0 23 1000 414"
          className="ea-splash-name ea-font-display font-black"
        >
          <defs>
            <clipPath id={wipeId}>
              <m.rect
                x={0}
                y={0}
                width={1000}
                height={440}
                style={{ originX: 0 }}
                initial={{ scaleX: 0 }}
                animate={tracing ? { scaleX: 1 } : undefined}
                transition={{
                  delay: SPLASH.drawAt,
                  duration: SPLASH.drawDuration,
                  ease: EASE,
                }}
              />
            </clipPath>
            <clipPath id={clipId}>
              <m.circle
                cx={0}
                cy={230}
                r={FLOOD.fromRadius}
                initial={{ x: -260, scale: 1 }}
                animate={
                  tracing
                    ? { x: 500, scale: FLOOD.toRadius / FLOOD.fromRadius }
                    : undefined
                }
                transition={{
                  delay: SPLASH.floodAt,
                  duration: SPLASH.floodDuration,
                  ease: SWEEP_EASE,
                }}
              />
            </clipPath>
          </defs>

          <g
            clipPath={`url(#${wipeId})`}
            filter="url(#ea-ink-outline)"
            textAnchor="middle"
          >
            <text
              x={500}
              y={240}
              fontSize={248}
              letterSpacing="0.02em"
              fill="var(--color-ea-accent)"
            >
              {profile.name.first.toUpperCase()}
            </text>
            <text
              x={500}
              y={416}
              fontSize={196}
              letterSpacing="0.02em"
              fill="var(--color-ea-splash-text)"
            >
              {profile.name.last.toUpperCase()}
            </text>
          </g>

          <g clipPath={`url(#${clipId})`} textAnchor="middle">
            <text
              x={500}
              y={240}
              fontSize={248}
              letterSpacing="0.02em"
              fill="var(--color-ea-accent)"
            >
              {profile.name.first.toUpperCase()}
            </text>
            <text
              x={500}
              y={416}
              fontSize={196}
              letterSpacing="0.02em"
              fill="var(--color-ea-splash-text)"
            >
              {profile.name.last.toUpperCase()}
            </text>
          </g>
        </svg>
      </div>
    </m.div>
  )
}

function NavLink({
  label,
  href,
  active = false,
  step,
}: {
  label: string
  href: string
  active?: boolean
  step: number
}) {
  const reduceMotion = useReducedMotion()
  const started = useContext(IntroContext)

  return (
    <m.li
      initial={{ opacity: 0, transform: "translateY(8px)" }}
      animate={
        started ? { opacity: 1, transform: "translateY(0px)" } : undefined
      }
      transition={reveal(
        reduceMotion,
        MOTION.delays.nav + 0.15 + step * 0.08,
        0.8
      )}
    >
      <a
        href={href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "ea-nav-link inline-flex min-h-10 items-center gap-2 font-medium uppercase",
          active ? "ea-text-accent" : "ea-text-ink"
        )}
      >
        <span className="ea-roll">
          <span>{label}</span>
          <span aria-hidden>{label}</span>
        </span>
      </a>
    </m.li>
  )
}

function HeroNavbar() {
  const reduceMotion = useReducedMotion()
  const started = useContext(IntroContext)
  const { left, right, cta } = heroNav

  return (
    <header className="ea-wrap">
      <nav aria-label="Main" className="ea-nav">
        <a
          href={profile.brand.href}
          className="ea-nav-logo ea-font-display ea-text-accent overflow-y-clip leading-none font-black tracking-[-0.045em] uppercase"
        >
          <m.span
            className="block"
            initial={{ transform: "translateY(105%)" }}
            animate={started ? { transform: "translateY(0%)" } : undefined}
            transition={reveal(reduceMotion, MOTION.delays.nav, 0.9)}
          >
            {profile.brand.name}
          </m.span>
        </a>

        <m.p
          className="ea-nav-status"
          initial={{ opacity: 0 }}
          animate={started ? { opacity: 1 } : undefined}
          transition={reveal(reduceMotion, MOTION.delays.nav + 0.5, 0.8)}
        >
          <span aria-hidden className="ea-nav-status-dot" />
          {profile.status.label}
          <span aria-hidden className="ea-text-accent">
            ·
          </span>
          <span className="ea-text-ink">{profile.status.detail}</span>
        </m.p>

        <ul className="ea-nav-left">
          {left.map((link, index) => (
            <NavLink
              key={link.label}
              {...link}
              step={left.length - 1 - index}
            />
          ))}
        </ul>

        <ul className="ea-nav-right">
          {right.map((link, index) => (
            <NavLink key={link.label} {...link} step={index} />
          ))}
        </ul>

        <m.div
          className="ea-nav-actions"
          initial={{ opacity: 0, transform: "translateY(8px)" }}
          animate={
            started ? { opacity: 1, transform: "translateY(0px)" } : undefined
          }
          transition={reveal(
            reduceMotion,
            MOTION.delays.nav + 0.15 + right.length * 0.08,
            0.8
          )}
        >
          <ThemeToggle />
          <InkButton label={cta.label} href={cta.href} icon="up-right" />
        </m.div>
      </nav>
    </header>
  )
}

const WRITTEN = {
  hidden: {
    opacity: 0,
    transform: "translateY(0.45em)",
    clipPath: "inset(0% 0% 100% 0%)",
  },
  shown: {
    opacity: 1,
    transform: "translateY(0em)",
    clipPath: "inset(-20% -5% -35% -5%)",
  },
}

function HeroIntro() {
  const reduceMotion = useReducedMotion()
  const started = useContext(IntroContext)
  const start = MOTION.delays.intro

  return (
    <div className="ea-intro">
      <m.p
        className="ea-intro-roles ea-text-ink font-medium uppercase"
        initial={WRITTEN.hidden}
        animate={started ? WRITTEN.shown : undefined}
        transition={reveal(reduceMotion, start, 0.9)}
      >
        {heroIntro.roles.map((role, index) => (
          <Fragment key={role}>
            {index > 0 && (
              <span aria-hidden className="ea-text-accent">
                /
              </span>
            )}
            <span>{role}</span>
          </Fragment>
        ))}
      </m.p>

      <p className="ea-intro-headline ea-text-ink font-medium">
        {heroIntro.headline.map((line, index) => (
          <m.span
            key={line}
            className="block"
            initial={WRITTEN.hidden}
            animate={started ? WRITTEN.shown : undefined}
            transition={reveal(reduceMotion, start + 0.1 + index * 0.09, 1)}
          >
            {line}
          </m.span>
        ))}
      </p>

      <m.hr
        className="ea-intro-rule ea-bg-accent origin-left border-0"
        initial={{ transform: "scaleX(0)" }}
        animate={started ? { transform: "scaleX(1)" } : undefined}
        transition={reveal(reduceMotion, start + 0.45, 0.9)}
      />

      <m.p
        className="ea-intro-description ea-text-muted font-light"
        initial={{ opacity: 0, transform: "translateY(10px)" }}
        animate={
          started ? { opacity: 1, transform: "translateY(0px)" } : undefined
        }
        transition={reveal(reduceMotion, start + 0.55, 0.9)}
      >
        {heroIntro.description}
      </m.p>

      <m.div
        className="ea-intro-actions"
        initial={{ opacity: 0, transform: "translateY(10px)" }}
        animate={
          started ? { opacity: 1, transform: "translateY(0px)" } : undefined
        }
        transition={reveal(reduceMotion, start + 0.7, 0.85)}
      >
        <a
          href={heroIntro.secondaryAction.href}
          download={heroIntro.secondaryAction.download}
          className="ea-link ea-action-link"
        >
          <span>{heroIntro.secondaryAction.label}</span>
          <DownloadIcon className="size-3.5" strokeWidth={2.1} aria-hidden />
        </a>
      </m.div>
    </div>
  )
}

function SocialLinks() {
  const reduceMotion = useReducedMotion()
  const started = useContext(IntroContext)
  const enter = (step: number) =>
    reveal(reduceMotion, MOTION.delays.socials + step * 0.07, 0.8)

  return (
    <ul
      aria-label="Social links"
      className="ea-socials ea-text-ink flex items-center gap-2.5 text-[14px] lg:gap-2 lg:text-[13px]"
    >
      {heroSocials.map((link, index) => (
        <Fragment key={link.label}>
          {index > 0 && (
            <m.li
              aria-hidden
              className="ea-text-accent"
              initial={{ opacity: 0 }}
              animate={started ? { opacity: 1 } : undefined}
              transition={enter(index * 2 - 1)}
            >
              /
            </m.li>
          )}
          <m.li
            initial={{ opacity: 0, transform: "translateY(8px)" }}
            animate={
              started
                ? { opacity: 1, transform: "translateY(0px)" }
                : undefined
            }
            transition={enter(index * 2)}
          >
            <a
              href={link.href}
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noreferrer" : undefined}
              className="ea-link inline-flex min-h-10 items-center"
            >
              {link.label}
            </a>
          </m.li>
        </Fragment>
      ))}
    </ul>
  )
}

type Stage = "typing" | "pressing" | "sealing"

function tomorrowLabel() {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

function pad(value: number) {
  return String(value).padStart(2, "0")
}

function Envelope({ date }: { date: string }) {
  const reduceMotion = useReducedMotion()
  const timing = (delay: number, duration: number) =>
    reduceMotion ? { duration: 0 } : { delay, duration, ease: EASE }

  return (
    <span aria-hidden className="ea-envelope">
      <m.span
        className="ea-envelope-letter"
        initial={{ transform: "translateY(-78%)" }}
        animate={{ transform: "translateY(6%)" }}
        transition={timing(0.2, 1.05)}
      />
      <span className="ea-envelope-side ea-envelope-left" />
      <span className="ea-envelope-side ea-envelope-right" />
      <span className="ea-envelope-bottom" />
      <m.span
        className="ea-envelope-flap"
        initial={{ transform: "rotateX(180deg)", opacity: 0 }}
        animate={{ transform: "rotateX(0deg)", opacity: 1 }}
        transition={timing(1.2, 0.95)}
      >
        <span className="ea-envelope-flap-shape" />
      </m.span>
      <m.span
        className="ea-wax-seal ea-font-display"
        initial={{ transform: "scale(2.2)", opacity: 0 }}
        animate={{ transform: "scale(1)", opacity: 1 }}
        transition={timing(2.25, 0.55)}
      >
        {heroDispatch.seal}
      </m.span>
      <m.span
        className="ea-postmark"
        initial={{ transform: "scale(1.7) rotate(-34deg)", opacity: 0 }}
        animate={{ transform: "scale(1) rotate(-12deg)", opacity: 1 }}
        transition={timing(2.75, 0.55)}
      >
        <span>{heroDispatch.postmark}</span>
        <span className="ea-postmark-date">{date}</span>
      </m.span>
    </span>
  )
}

function EngineeringDispatch() {
  const [index, setIndex] = useState(0)
  const [typed, setTyped] = useState(0)
  const [stage, setStage] = useState<Stage>("typing")
  const waitedRef = useRef({ step: "", ms: 0 })

  const reduceMotion = useReducedMotion()
  const started = useContext(IntroContext)
  const onScreen = useContext(OnScreenContext)

  const timing = MOTION.letter
  const total = heroDispatch.messages.length
  const message = heroDispatch.messages[index]
  const shown = reduceMotion ? message : message.slice(0, typed)
  const finished = shown.length === message.length
  const swap = reduceMotion ? { duration: 0 } : { duration: 0.75, ease: EASE }

  useEffect(() => {
    if (!started || reduceMotion || !onScreen) return

    let delay: number
    let step: () => void

    if (stage === "typing" && typed < message.length) {
      const previous = message[typed - 1] ?? ""
      delay =
        timing.perCharacter +
        (/[,.—]/.test(previous) ? timing.pauseAfterPunctuation : 0)
      step = () => setTyped((count) => count + 1)
    } else if (stage === "typing") {
      delay = timing.beforeSeal
      step = () => setStage("pressing")
    } else if (stage === "pressing") {
      delay = timing.press
      step = () => setStage("sealing")
    } else {
      delay = timing.sealHold
      step = () => {
        setIndex((current) => (current + 1) % total)
        setTyped(0)
        setStage("typing")
      }
    }

    const key = `${index}:${stage}:${typed}`
    const waited = waitedRef.current.step === key ? waitedRef.current.ms : 0
    const begun = performance.now() - waited
    const timer = window.setTimeout(step, Math.max(0, delay * 1000 - waited))

    return () => {
      waitedRef.current = { step: key, ms: performance.now() - begun }
      window.clearTimeout(timer)
    }
  }, [started, reduceMotion, onScreen, index, stage, typed, message, timing, total])

  const stampDate = stage === "sealing" ? tomorrowLabel() : ""

  return (
    <m.section
      aria-label={heroDispatch.eyebrow}
      className="ea-pad"
      initial={{ clipPath: "inset(0% 0% 0% 100%)" }}
      animate={started ? { clipPath: "inset(-10% -10% 0% -10%)" } : undefined}
      transition={reveal(reduceMotion, MOTION.delays.pad, 1.15)}
    >
      <p className="sr-only">{`${heroDispatch.greeting} ${heroDispatch.messages[0]}`}</p>

      <div aria-hidden className="ea-pad-inner">
        <AnimatePresence mode="wait" initial={false}>
          {stage !== "sealing" ? (
            <m.div
              key={`sheet-${index}`}
              className="ea-letter-sheet"
              initial={{
                opacity: 0,
                transform: "translateY(28px) rotate(-1.4deg)",
              }}
              animate={{
                opacity: 1,
                transform: "translateY(0px) rotate(-1.4deg)",
              }}
              exit={{
                opacity: 0,
                transform: "translateY(40px) scale(0.94) rotate(-1.4deg)",
              }}
              transition={swap}
            >
              <p className="ea-letter-eyebrow">{heroDispatch.eyebrow}</p>
              <span
                className={cn(
                  "ea-letter-stamp",
                  finished && "is-ready",
                  stage === "pressing" && "is-pressed"
                )}
              >
                {heroDispatch.stamp}
              </span>
              <p className="ea-letter-greeting">{heroDispatch.greeting}</p>
              <p className="ea-letter-field">
                {shown}
                {stage === "typing" && !reduceMotion && (
                  <span className="ea-letter-caret" />
                )}
              </p>
              <p className="ea-letter-meta">
                {heroDispatch.counter} {pad(index + 1)} / {pad(total)}
              </p>
            </m.div>
          ) : (
            <m.div
              key={`envelope-${index}`}
              className="ea-letter-envelope-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, x: "70%", rotate: 8 }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { duration: 0.9, ease: [0.6, 0, 0.35, 1] }
              }
            >
              <p className="ea-letter-eyebrow">
                {heroDispatch.sealing} · {stampDate}
              </p>
              <Envelope date={stampDate} />
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </m.section>
  )
}

const TURN_SPRING = { stiffness: 160, damping: 20, mass: 0.7 }
const OPEN_SPRING = { stiffness: 90, damping: 17, mass: 0.9 }
const REST = { rotateY: -24, rotateX: 6 }

function FeaturedProjectDossier() {
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const [cycled, setCycled] = useState(false)
  const [hovered, setHovered] = useState(false)

  const swapRef = useRef<number | null>(null)
  const shownRef = useRef<{ index: number; ms: number } | null>(null)

  const reduceMotion = useReducedMotion()
  const started = useContext(IntroContext)
  const onScreen = useContext(OnScreenContext)
  const finePointer = useMediaQuery(MEDIA.finePointer)

  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const peek = useMotionValue(0)
  const openness = useMotionValue(0)

  const springX = useSpring(pointerX, TURN_SPRING)
  const springY = useSpring(pointerY, TURN_SPRING)
  const springPeek = useSpring(peek, TURN_SPRING)
  const springOpen = useSpring(openness, OPEN_SPRING)

  const rotateY = useTransform(
    [springX, springOpen],
    ([x, o]: number[]) => (REST.rotateY + x * MOTION.bookTilt) * (1 - o) + x * 3 * o
  )
  const rotateX = useTransform(
    [springY, springOpen],
    ([y, o]: number[]) =>
      (REST.rotateX - y * MOTION.bookTilt * 0.5) * (1 - o) - y * 2 * o
  )
  const shiftX = useTransform(springOpen, (value) => `${value * 50}%`)
  const scale = useTransform(springOpen, (value) => 1 + value * 0.2)
  const shadowScale = useTransform(springOpen, (value) => 1 + value * 1.1)
  const coverRotate = useTransform(
    [springPeek, springOpen],
    ([p, o]: number[]) => -Math.max(p * MOTION.bookOpen, o * 178)
  )

  const turnActive = finePointer && !reduceMotion
  const { delays } = MOTION
  const total = heroDossiers.length
  const project = heroDossiers[index]
  const CoverArt = COVER_ART[project.art]

  const coverStyle = {
    rotateY,
    rotateX,
    x: shiftX,
    scale,
    "--ea-cover": project.colors.cover,
    "--ea-cover-type": project.colors.type,
    "--ea-spine": project.colors.spine,
  } as MotionStyle

  const closeDossier = useCallback(() => {
    setOpen(false)
    openness.set(0)
  }, [openness])

  useEffect(() => {
    if (!open) return

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDossier()
    }

    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [open, closeDossier])

  useEffect(() => {
    return () => {
      if (swapRef.current) window.clearTimeout(swapRef.current)
    }
  }, [])

  const handleClick = () => {
    peek.set(0)

    if (!open) {
      setOpen(true)
      if (reduceMotion) springOpen.jump(1)
      openness.set(1)
      return
    }

    closeDossier()
    if (reduceMotion) springOpen.jump(0)

    swapRef.current = window.setTimeout(
      () => {
        setCycled(true)
        setIndex((current) => (current + 1) % total)
      },
      reduceMotion ? 0 : 650
    )
  }

  useEffect(() => {
    if (!started || hovered || open || reduceMotion || !onScreen) return

    const shown = shownRef.current?.index === index ? shownRef.current.ms : 0
    const begun = performance.now() - shown

    const timer = window.setTimeout(
      () => {
        setCycled(true)
        setIndex((current) => (current + 1) % total)
      },
      Math.max(0, MOTION.bookCycle * 1000 - shown)
    )

    return () => {
      shownRef.current = { index, ms: performance.now() - begun }
      window.clearTimeout(timer)
    }
  }, [started, hovered, open, reduceMotion, onScreen, index, total])

  useEffect(() => {
    shownRef.current = null
  }, [hovered, open])

  const handlePointerEnter = () => {
    setHovered(true)
    if (turnActive && !open) peek.set(1)
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!turnActive) return
    const rect = event.currentTarget.getBoundingClientRect()
    pointerX.set(((event.clientX - rect.left) / rect.width) * 2 - 1)
    pointerY.set(((event.clientY - rect.top) / rect.height) * 2 - 1)
  }

  const handlePointerLeave = () => {
    setHovered(false)
    pointerX.set(0)
    pointerY.set(0)
    peek.set(0)
  }

  return (
    <figure className="ea-book">
      <m.button
        type="button"
        aria-expanded={open}
        aria-label={`${open ? heroDossierCard.close : heroDossierCard.open} ${project.title}`}
        className="ea-book-frame block w-full overflow-hidden"
        initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
        animate={started ? { clipPath: "inset(0% 0% 0% 0%)" } : undefined}
        transition={reveal(reduceMotion, delays.book, 1.05)}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
      >
        <span aria-hidden className="ea-book-stage">
          <m.span className="ea-book-shadow" style={{ scaleX: shadowScale }} />

          <AnimatePresence initial={false}>
            <m.span
              key={index}
              className="ea-book-slot"
              initial={{ transform: "translateX(100%)" }}
              animate={{ transform: "translateX(0%)" }}
              exit={{ transform: "translateX(-100%)" }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { duration: 0.9, ease: [0.65, 0, 0.35, 1] }
              }
            >
              <m.span
                className="ea-book-3d"
                style={coverStyle}
                initial={cycled ? false : { y: "18%", opacity: 0 }}
                animate={started ? { y: "0%", opacity: 1 } : undefined}
                transition={reveal(reduceMotion, delays.book + 0.35, 1.1)}
              >
                <span className="ea-book-back" />
                <span className="ea-book-edge" />
                <span className="ea-book-spine">
                  <span>{project.title}</span>
                </span>
                <span className="ea-book-page">
                  <span className="ea-book-page-text">{project.text}</span>
                  <span className="ea-book-folio">{pad(index + 1)}</span>
                </span>
                <span className="ea-book-hinge">
                  <m.span
                    className="ea-book-cover"
                    style={{ rotateY: coverRotate }}
                  >
                    <span className="ea-book-cover-front">
                      <CoverArt className="ea-book-art" />
                      <span className="ea-book-title ea-font-display">
                        {project.coverLines.map((line) => (
                          <span key={line} className="block">
                            {line}
                          </span>
                        ))}
                      </span>
                      <span className="ea-book-byline">
                        <span>{profile.displayName}</span>
                      </span>
                    </span>
                    <span className="ea-book-cover-inside">
                      <span className="ea-book-page-chapter">
                        {project.chapter}
                      </span>
                      <span className="ea-book-inside-title ea-font-display">
                        {project.chapterTitle}
                      </span>
                    </span>
                  </m.span>
                </span>
              </m.span>
            </m.span>
          </AnimatePresence>
        </span>
      </m.button>

      <p className="sr-only" aria-live="polite">
        {open
          ? `${project.title}. ${project.chapter}: ${project.chapterTitle}. ${project.text}`
          : ""}
      </p>

      <figcaption className="ea-book-caption flex items-center gap-3">
        <m.span
          className="ea-book-label ea-text-ink mr-auto text-[15px] font-medium whitespace-nowrap"
          initial={{ opacity: 0, transform: "translateX(-12px)" }}
          animate={
            started ? { opacity: 1, transform: "translateX(0px)" } : undefined
          }
          transition={reveal(reduceMotion, delays.book + 0.45, 0.8)}
        >
          <m.span
            key={index}
            className="block"
            initial={{ opacity: 0, transform: "translateY(6px)" }}
            animate={{ opacity: 1, transform: "translateY(0px)" }}
          >
            {project.label}
          </m.span>
        </m.span>

        <m.span
          className="ea-book-topics ea-text-muted text-[13px] whitespace-nowrap"
          initial={{ opacity: 0 }}
          animate={started ? { opacity: 1 } : undefined}
          transition={reveal(reduceMotion, delays.book + 0.6, 0.8)}
        >
          <m.span
            key={index}
            className="block"
            initial={{ opacity: 0, transform: "translateY(6px)" }}
            animate={{ opacity: 1, transform: "translateY(0px)" }}
          >
            {project.topics.map((topic, position) => (
              <Fragment key={topic}>
                {position > 0 && (
                  <span aria-hidden className="ea-text-accent">
                    {" / "}
                  </span>
                )}
                {topic}
              </Fragment>
            ))}
          </m.span>
        </m.span>

        <m.a
          href={project.href}
          aria-label={`View ${project.title} in projects`}
          className="ea-book-arrow relative shrink-0 rounded-full after:absolute after:-inset-2"
          initial={{ transform: "scale(0) rotate(-90deg)" }}
          animate={
            started
              ? { transform: "scale(1) rotate(0deg)" }
              : undefined
          }
          transition={reveal(reduceMotion, delays.book + 0.7, 0.7)}
        >
          <span className="ea-cta-mark ea-cta-diagonal">
            <ArrowUpRightIcon
              aria-hidden
              className="ea-cta-arrow ea-cta-arrow-out"
              strokeWidth={2}
            />
            <ArrowUpRightIcon
              aria-hidden
              className="ea-cta-arrow ea-cta-arrow-in"
              strokeWidth={2}
            />
          </span>
        </m.a>
      </figcaption>
    </figure>
  )
}

const DEPTH_SPRING = { stiffness: 50, damping: 18, mass: 0.9 }
const SPOT_SPRING = { stiffness: 380, damping: 36, mass: 0.6 }

function HeroSectionInner() {
  const [opened, setOpened] = useState(false)
  const [spotReady, setSpotReady] = useState(false)
  const [onScreen, setOnScreen] = useState(true)

  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const spotOpenRef = useRef(false)

  const reduceMotion = useReducedMotion()
  const finePointer = useMediaQuery(MEDIA.finePointer)
  const composition = useMediaQuery(MEDIA.composition)
  const prefersReduced = useMediaQuery(MEDIA.reducedMotion)

  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const depthX = useSpring(pointerX, DEPTH_SPRING)
  const depthY = useSpring(pointerY, DEPTH_SPRING)

  const firstX = useTransform(depthX, (value) => value * -MOTION.depth.first)
  const firstY = useTransform(
    depthY,
    (value) => value * -MOTION.depth.first * 0.4
  )
  const lastX = useTransform(depthX, (value) => value * -MOTION.depth.last)
  const lastY = useTransform(
    depthY,
    (value) => value * -MOTION.depth.last * 0.3
  )
  const portraitX = useTransform(
    depthX,
    (value) => value * MOTION.depth.portrait
  )

  const spotX = useMotionValue(0)
  const spotY = useMotionValue(0)
  const spotRadius = useMotionValue(0)
  const spotCentreX = useSpring(spotX, SPOT_SPRING)
  const spotCentreY = useSpring(spotY, SPOT_SPRING)
  const spotXVar = useMotionTemplate`${spotCentreX}px`
  const spotYVar = useMotionTemplate`${spotCentreY}px`
  const spotRadiusVar = useMotionTemplate`${spotRadius}px`

  const { delays, spotlight } = MOTION
  const depthActive = finePointer && !reduceMotion
  const spotActive = depthActive && composition && spotReady
  const started = opened || prefersReduced
  const cursorActive = finePointer && !prefersReduced

  const spotStyle = {
    "--ea-spot-x": spotXVar,
    "--ea-spot-y": spotYVar,
    "--ea-spot-r": spotRadiusVar,
  } as MotionStyle

  useEffect(() => {
    if (!started) return
    const timer = window.setTimeout(
      () => setSpotReady(true),
      spotlight.readyAfter * 1000
    )
    return () => window.clearTimeout(timer)
  }, [started, spotlight.readyAfter])

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    let visible = true
    const update = () => setOnScreen(visible && !document.hidden)

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })

    observer.observe(section)
    document.addEventListener("visibilitychange", update)

    return () => {
      observer.disconnect()
      document.removeEventListener("visibilitychange", update)
    }
  }, [])

  const handleSplashOpen = useCallback(() => setOpened(true), [])

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!depthActive) return

    pointerX.set((event.clientX / window.innerWidth) * 2 - 1)
    pointerY.set((event.clientY / window.innerHeight) * 2 - 1)

    if (!spotActive || !canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    if (!spotOpenRef.current) {
      spotOpenRef.current = true
      if (spotRadius.get() < 1) {
        spotCentreX.jump(x)
        spotCentreY.jump(y)
      }
      animate(spotRadius, spotlight.radius, { duration: 0.6, ease: EASE })
    }

    spotX.set(x)
    spotY.set(y)
  }

  const handlePointerLeave = () => {
    pointerX.set(0)
    pointerY.set(0)
    spotOpenRef.current = false
    animate(spotRadius, 0, { duration: 0.45, ease: EASE })
  }

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-label={profile.fullName}
      className={cn("ea-hero relative w-full", cursorActive && "ea-has-cursor")}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <AuthorInkFilters />
      {cursorActive && <InkCursor />}
      {!prefersReduced && <InkSplash onOpen={handleSplashOpen} />}

      <IntroContext.Provider value={started}>
        <HeroNavbar />

        <div className="ea-wrap ea-stage">
          <m.div ref={canvasRef} className="ea-canvas" style={spotStyle}>
            <div className="ea-figure">
              <div className="ea-layer ea-layer-name ea-layer-base">
                <h1 className="ea-name ea-font-display font-black uppercase">
                  <span className="sr-only">
                    {`${profile.fullName} — ${profile.role}`}
                  </span>

                  <m.span
                    className="ea-name-first ea-text-accent"
                    style={{ x: firstX, y: firstY }}
                  >
                    <MaskedWord
                      text={profile.name.first}
                      delay={delays.first}
                      from="below"
                    />
                  </m.span>
                  <m.span
                    className="ea-name-last ea-text-ink"
                    style={{ x: lastX, y: lastY }}
                  >
                    <MaskedWord
                      text={profile.name.last}
                      delay={delays.last}
                      from="above"
                      reverse
                    />
                  </m.span>
                </h1>
              </div>

              {spotActive && (
                <div
                  aria-hidden
                  className="ea-layer ea-layer-name ea-layer-ink"
                >
                  <div className="ea-name ea-font-display font-black uppercase">
                    <m.span
                      className="ea-name-first ea-ink-first"
                      style={{ x: firstX, y: firstY }}
                    >
                      {profile.name.first}
                    </m.span>
                    <m.span
                      className="ea-name-last ea-ink-last"
                      style={{ x: lastX, y: lastY }}
                    >
                      {profile.name.last}
                    </m.span>
                  </div>
                </div>
              )}

              <div className="ea-layer ea-layer-portrait ea-layer-base">
                <m.div
                  className="ea-portrait origin-bottom"
                  style={{ x: portraitX }}
                  initial={{
                    clipPath: "inset(100% 0% 0% 0%)",
                    scale: 1.06,
                  }}
                  animate={
                    started
                      ? { clipPath: "inset(0% 0% 0% 0%)", scale: 1 }
                      : undefined
                  }
                  transition={reveal(reduceMotion, delays.portrait, 1.3)}
                >
                  <Image
                    src={profile.portrait.src}
                    alt={profile.portrait.alt}
                    fill
                    priority
                    sizes="(max-width: 1023px) 85vw, 48vw"
                    className="object-contain object-bottom"
                  />
                </m.div>
              </div>

              {spotActive && (
                <div
                  aria-hidden
                  className="ea-layer ea-layer-portrait ea-layer-ink"
                >
                  <m.div className="ea-portrait" style={{ x: portraitX }}>
                    <Image
                      src={profile.portrait.src}
                      alt=""
                      fill
                      sizes="(max-width: 1023px) 85vw, 48vw"
                      className="ea-ink-portrait object-contain object-bottom"
                    />
                  </m.div>
                </div>
              )}
            </div>

            <HeroIntro />
            <OnScreenContext.Provider value={onScreen}>
              <EngineeringDispatch />
              <FeaturedProjectDossier />
            </OnScreenContext.Provider>
            <SocialLinks />
          </m.div>
        </div>
      </IntroContext.Provider>
    </section>
  )
}

export function Hero() {
  return (
    <LazyMotion features={domAnimation}>
      <HeroSectionInner />
    </LazyMotion>
  )
}
