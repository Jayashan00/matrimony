/**
 * MOVEMENT
 * --------
 * Small building blocks for the animations: things that fade in as you scroll,
 * numbers that count up, falling petals, a row that glides by itself, and a
 * 3D tilt that follows the pointer. All of them stay still for visitors whose
 * device asks for reduced motion.
 */
import { createElement, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '../lib/utils'

export const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** True once the element has scrolled into view (and stays true). */
export function useInView<T extends Element>(threshold = 0.15) {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    if (!('IntersectionObserver' in window)) {
      setSeen(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold, rootMargin: '0px 0px -6% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [seen, threshold])
  return [ref, seen] as const
}

/** Fades and slides its content in the first time it is scrolled to. */
export function Reveal({
  children,
  className,
  delay = 0,
  from,
  as = 'div',
}: {
  children: ReactNode
  className?: string
  delay?: number
  from?: 'left' | 'right' | 'zoom'
  as?: 'div' | 'li' | 'section' | 'span'
}) {
  const [ref, seen] = useInView<HTMLElement>()
  return createElement(as, { ref, className: cn('reveal', seen && 'is-in', className), 'data-from': from, style: { '--d': `${delay}ms` } as CSSProperties }, children)
}

/** Counts from zero up to `value` when it comes into view. */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const [ref, seen] = useInView<HTMLSpanElement>(0.4)
  const [shown, setShown] = useState(0)
  useEffect(() => {
    if (!seen) return
    if (prefersReducedMotion()) {
      setShown(value)
      return
    }
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 1400)
      setShown(Math.round(value * (1 - Math.pow(1 - p, 3))))
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [seen, value])
  return (
    <span ref={ref} className={cn('tabular-nums', className)}>
      {shown.toLocaleString('en-LK')}
    </span>
  )
}

/** Gold and rose petals drifting down. Purely decorative. */
export function Petals({ count = 14 }: { count?: number }) {
  const petals = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const r = (n: number) => ((i * 9301 + n * 49297) % 233280) / 233280
        return {
          left: `${Math.round(r(1) * 100)}%`,
          '--size': `${10 + Math.round(r(2) * 10)}px`,
          '--time': `${12 + Math.round(r(3) * 12)}s`,
          '--delay': `${-Math.round(r(4) * 20)}s`,
          '--drift': `${Math.round((r(5) - 0.5) * 220)}px`,
          '--turn': `${200 + Math.round(r(6) * 400)}deg`,
        } as CSSProperties
      }),
    [count],
  )
  return (
    <div className="petals" aria-hidden="true">
      {petals.map((style, i) => (
        <span key={i} className="petal" style={style} />
      ))}
    </div>
  )
}

/** A decorative strip of items that glides sideways without end. Not for things people need to click. */
export function Marquee({ children, speed = 50, className }: { children: ReactNode; speed?: number; className?: string }) {
  return (
    <div className={cn('marquee', className)}>
      <div className="marquee-track" style={{ '--speed': `${speed}s` } as CSSProperties}>
        <div className="flex flex-none">{children}</div>
        <div className="flex flex-none" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  )
}

/**
 * A row of cards that drifts sideways on its own and can also be swiped, scrolled or moved with the arrows.
 * It pauses while the pointer or keyboard is on it, and turns round when it reaches either end.
 */
export function AutoRow({ children, label, prevLabel, nextLabel, className }: { children: ReactNode; label: string; prevLabel: string; nextLabel: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const paused = useRef(false)
  const dir = useRef(1)

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    let frame = 0
    let last = performance.now()
    let pos = el.scrollLeft
    const tick = (now: number) => {
      const dt = Math.min(60, now - last)
      last = now
      const max = el.scrollWidth - el.clientWidth
      if (!paused.current && max > 0) {
        // follow the real position, so a swipe or arrow press is respected
        if (Math.abs(el.scrollLeft - pos) > 2) pos = el.scrollLeft
        pos += dir.current * dt * 0.035
        if (pos >= max) {
          pos = max
          dir.current = -1
        } else if (pos <= 0) {
          pos = 0
          dir.current = 1
        }
        el.scrollLeft = pos
      } else {
        pos = el.scrollLeft
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  const nudge = (by: number) => ref.current?.scrollBy({ left: by * Math.min(ref.current.clientWidth * 0.8, 640), behavior: 'smooth' })
  const hold = (value: boolean) => () => {
    paused.current = value
  }

  return (
    <div className={cn('relative', className)}>
      <div
        ref={ref}
        role="region"
        aria-label={label}
        tabIndex={0}
        onPointerEnter={hold(true)}
        onPointerLeave={hold(false)}
        onFocus={hold(true)}
        onBlur={hold(false)}
        onTouchStart={hold(true)}
        className="flex gap-5 overflow-x-auto px-4 pt-3 pb-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      <div className="mt-1 flex justify-center gap-3">
        <button type="button" onClick={() => nudge(-1)} aria-label={prevLabel} className="btn btn-outline !min-h-11 !w-11 !p-0">
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <button type="button" onClick={() => nudge(1)} aria-label={nextLabel} className="btn btn-outline !min-h-11 !w-11 !p-0">
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

/**
 * Tilts something in 3D towards the pointer.
 * Spread `bind` on the area that listens, and give the moving element `style={tiltStyle}`;
 * its CSS reads the --rx and --ry angles.
 */
export function useTilt(max = 7) {
  const [angle, setAngle] = useState({ x: 0, y: 0 })
  const bind = {
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      if (e.pointerType === 'touch' || prefersReducedMotion()) return
      const r = e.currentTarget.getBoundingClientRect()
      setAngle({ x: ((e.clientX - r.left) / r.width - 0.5) * 2 * max, y: -((e.clientY - r.top) / r.height - 0.5) * 2 * max })
    },
    onPointerLeave: () => setAngle({ x: 0, y: 0 }),
  }
  const tiltStyle = { '--rx': `${angle.x.toFixed(2)}deg`, '--ry': `${angle.y.toFixed(2)}deg` } as CSSProperties
  return { bind, tiltStyle }
}
