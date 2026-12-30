/**
 * MOVEMENT
 * --------
 * The site keeps still. The one moving piece is the pull-out wedding card on the home page:
 * these helpers tell it when it has scrolled into view and let it tilt gently under the pointer.
 * Both stay still for visitors whose device asks for reduced motion.
 */
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'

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
