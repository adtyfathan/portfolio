"use client"

import { useCallback, useRef, useSyncExternalStore } from "react"
import { Moon, Sun } from "lucide-react"
import {
  AnimatePresence,
  domAnimation,
  LazyMotion,
  m,
  useReducedMotion,
} from "motion/react"
import { useTheme } from "next-themes"

import { toggleThemeWithTransition } from "@/lib/theme-transition"
import { cn } from "@/lib/utils"

const emptySubscribe = () => () => {}

export function ThemeToggle({ className }: { className?: string }) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const { resolvedTheme, setTheme } = useTheme()
  const reduceMotion = useReducedMotion()
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  const isDark = mounted && resolvedTheme === "dark"

  const onToggle = useCallback(() => {
    void toggleThemeWithTransition({
      nextTheme: isDark ? "light" : "dark",
      setTheme,
      origin: buttonRef.current,
    })
  }, [isDark, setTheme])

  const iconTransition = { duration: reduceMotion ? 0 : 0.33 }

  return (
    <LazyMotion features={domAnimation}>
      <button
        ref={buttonRef}
        type="button"
        onClick={onToggle}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        title="Toggle theme (D)"
        data-theme-toggle=""
        className={cn("ea-theme-toggle", className)}
      >
        {mounted ? (
          <AnimatePresence mode="wait" initial={false}>
            {isDark ? (
              <m.span
                key="sun-icon"
                initial={{ opacity: 0, scale: 0.55, rotate: 25 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0 }}
                transition={iconTransition}
                className="inline-flex items-center justify-center"
              >
                <Sun className="size-4" strokeWidth={1.85} aria-hidden />
              </m.span>
            ) : (
              <m.span
                key="moon-icon"
                initial={{ opacity: 0, scale: 0.55, rotate: -25 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0 }}
                transition={iconTransition}
                className="inline-flex items-center justify-center"
              >
                <Moon className="size-4" strokeWidth={1.85} aria-hidden />
              </m.span>
            )}
          </AnimatePresence>
        ) : (
          <span className="size-4" aria-hidden />
        )}
      </button>
    </LazyMotion>
  )
}
