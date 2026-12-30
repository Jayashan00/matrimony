/**
 * MARKS
 * -----
 * The few drawn shapes the theme uses: the logo mark, a pair of rings and a heart.
 * They are drawn in code so they stay sharp at any size. Everything else on the site is
 * photographs, lettering and plain line icons.
 */
import type { CSSProperties } from 'react'

/** Two wedding rings, in one flat line */
export function Rings({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 44" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
      <circle cx="23" cy="22" r="15" />
      <circle cx="41" cy="22" r="15" />
    </svg>
  )
}

export function Heart({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 22" className={className} style={style} fill="currentColor" aria-hidden="true">
      <path d="M12 21 C4 14.500 1 10.500 1 6.500 C1 3.200 3.600 1 6.500 1 C8.700 1 10.800 2.200 12 4.300 C13.200 2.200 15.300 1 17.500 1 C20.400 1 23 3.200 23 6.500 C23 10.500 20 14.500 12 21 Z" />
    </svg>
  )
}

/** The site emblem: two joined rings, one in each brand colour */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <circle cx="25" cy="32" r="15" stroke="#d9364b" strokeWidth="5" />
      <circle cx="39" cy="32" r="15" stroke="#0d8d9c" strokeWidth="5" />
      <path d="M32 18.730 A15 15 0 0 0 24 32" stroke="#d9364b" strokeWidth="5" />
    </svg>
  )
}
