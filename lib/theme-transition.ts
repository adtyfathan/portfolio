import { flushSync } from "react-dom"

type ThemeTransitionOptions = {
  nextTheme: "light" | "dark"
  setTheme: (theme: string) => void
  origin?: HTMLElement | null
}

function getTransitionOrigin(origin?: HTMLElement | null) {
  if (origin) {
    const style = window.getComputedStyle(origin)
    const rect = origin.getBoundingClientRect()
    const isVisible =
      style.visibility !== "hidden" &&
      style.display !== "none" &&
      rect.width > 0 &&
      rect.height > 0 &&
      rect.bottom > 0 &&
      rect.top < window.innerHeight &&
      rect.right > 0 &&
      rect.left < window.innerWidth

    if (isVisible) {
      return {
        centerX: rect.left + rect.width / 2,
        centerY: rect.top + rect.height / 2,
      }
    }
  }

  return {
    centerX: window.innerWidth / 2,
    centerY: window.innerHeight / 2,
  }
}

export async function toggleThemeWithTransition({
  nextTheme,
  setTheme,
  origin,
}: ThemeTransitionOptions) {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches

  if (
    prefersReducedMotion ||
    typeof document.startViewTransition !== "function"
  ) {
    setTheme(nextTheme)
    return
  }

  const { centerX, centerY } = getTransitionOrigin(origin)
  const maxDistance = Math.hypot(
    Math.max(centerX, window.innerWidth - centerX),
    Math.max(centerY, window.innerHeight - centerY)
  )

  const root = document.documentElement
  root.setAttribute("data-theme-transitioning", "")

  const transition = document.startViewTransition(() => {
    flushSync(() => {
      setTheme(nextTheme)
    })
    root.classList.remove("light", "dark")
    root.classList.add(nextTheme)
    root.style.colorScheme = nextTheme
    void root.offsetHeight
  })

  try {
    await transition.ready
  } catch {
    return
  } finally {
    root.removeAttribute("data-theme-transitioning")
  }

  root.animate(
    {
      clipPath: [
        `circle(0px at ${centerX}px ${centerY}px)`,
        `circle(${maxDistance}px at ${centerX}px ${centerY}px)`,
      ],
    },
    {
      duration: 700,
      easing: "ease-in-out",
      pseudoElement: "::view-transition-new(root)",
    }
  )
}
