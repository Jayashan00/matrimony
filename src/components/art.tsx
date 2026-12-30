/**
 * ORNAMENTS
 * ---------
 * The line decoration that belongs to the theme: lotus, divider, corner flourish, mandala, rings,
 * heart and the logo mark. They are drawn in code so they stay sharp at any size and take the
 * theme colours.
 *
 * Icons and pictures of people are NOT drawn here. Those are the 3D icon files in public/i3d
 * (see src/components/I3d.tsx).
 */
import { useId, type CSSProperties } from 'react'
import { cn } from '../lib/utils'


export function Lotus({ className }: { className?: string }) {
  const petal = 'M0 -26 C7 -18 7 -7 0 0 C-7 -7 -7 -18 0 -26Z'
  return (
    <svg viewBox="-26 -28 52 36" className={className} fill="currentColor" aria-hidden="true">
      <g transform="rotate(-62)" opacity=".55">
        <path d={petal} transform="scale(.78)" />
      </g>
      <g transform="rotate(62)" opacity=".55">
        <path d={petal} transform="scale(.78)" />
      </g>
      <g transform="rotate(-32)" opacity=".8">
        <path d={petal} transform="scale(.92)" />
      </g>
      <g transform="rotate(32)" opacity=".8">
        <path d={petal} transform="scale(.92)" />
      </g>
      <path d={petal} />
      <path d="M-22 3 Q0 9 22 3" stroke="currentColor" strokeWidth="1.600" fill="none" strokeLinecap="round" />
    </svg>
  )
}

/** A line, a lotus, a line: placed under section headings */
export function Divider({ className, align = 'center' }: { className?: string; align?: 'center' | 'left' }) {
  return (
    <div className={cn('flex items-center gap-3 text-gold', align === 'center' && 'justify-center', className)} aria-hidden="true">
      {align === 'center' && <span className="h-px w-16 bg-gradient-to-r from-transparent to-gold sm:w-24" />}
      <Lotus className="h-6 w-9 flex-none" />
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-gold sm:w-24" />
    </div>
  )
}

/** A corner flourish. Turn it with rotate-90 / rotate-180 / -rotate-90 for the other corners. */
export function Flourish({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" aria-hidden="true">
      <path d="M4 96 C6 60 22 30 54 16 C68 10 84 7 96 4" />
      <path d="M22 60 C8 54 10 35 24 37 C34 39 34 51 26 51 C21 51 20 45 24 44" />
      <path d="M50 20 C46 6 62 0 68 10 C72 18 62 24 58 18 C56 14 60 11 63 13" />
      <path d="M9 78 C2 70 8 60 15 64 C20 67 17 74 13 72" />
      <path d="M74 9 C74 1 84 -1 86 5" />
      <path d="M30 45 C38 37 48 37 52 41 C44 47 36 49 30 45 Z" fill="currentColor" opacity=".45" stroke="none" />
      <path d="M62 23 C70 19 78 21 80 25 C72 29 66 29 62 23 Z" fill="currentColor" opacity=".45" stroke="none" />
      <path d="M12 88 C14 80 20 76 24 78 C22 84 18 88 12 88 Z" fill="currentColor" opacity=".45" stroke="none" />
      <circle cx="40" cy="30" r="1.800" fill="currentColor" stroke="none" />
      <circle cx="90" cy="12" r="1.800" fill="currentColor" stroke="none" />
      <circle cx="8" cy="52" r="1.800" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function Mandala({ className }: { className?: string }) {
  return (
    <svg viewBox="-100 -100 200 200" className={className} fill="none" stroke="currentColor" strokeWidth=".9" aria-hidden="true">
      <circle r="97" />
      <circle r="64" />
      <circle r="32" />
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} transform={`rotate(${i * 22.5})`} d="M0 -64 C9 -77 9 -88 0 -97 C-9 -88 -9 -77 0 -64Z" />
      ))}
      {Array.from({ length: 16 }, (_, i) => (
        <path key={`b${i}`} transform={`rotate(${i * 22.5 + 11.25})`} d="M0 -32 C7 -44 7 -54 0 -64 C-7 -54 -7 -44 0 -32Z" />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <path key={`c${i}`} transform={`rotate(${i * 45})`} d="M0 0 C5 -10 5 -22 0 -32 C-5 -22 -5 -10 0 0Z" />
      ))}
    </svg>
  )
}

export function Rings({ className }: { className?: string }) {
  const id = useId()
  return (
    <svg viewBox="0 0 64 46" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F3E2AB" />
          <stop offset=".5" stopColor="#C9A24A" />
          <stop offset="1" stopColor="#8A6515" />
        </linearGradient>
      </defs>
      <circle cx="23" cy="27" r="15" fill="none" stroke={`url(#${id})`} strokeWidth="4.500" />
      <circle cx="41" cy="27" r="15" fill="none" stroke={`url(#${id})`} strokeWidth="4.500" />
      <path d="M41 3 l5 4.500 -5 6 -5 -6z" fill="#fff" stroke="#C9A24A" strokeWidth="1.200" strokeLinejoin="round" />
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

/** The site emblem: two rings, the light they share, and a lotus bud above */
export function LogoMark({ className }: { className?: string }) {
  const id = useId()
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F3E2AB" />
          <stop offset=".45" stopColor="#C9A24A" />
          <stop offset="1" stopColor="#8A6515" />
        </linearGradient>
      </defs>
      <path d="M32 26.730 A15 15 0 0 1 32 53.270 A15 15 0 0 1 32 26.730 Z" fill="#7A1C2E" />
      <circle cx="25" cy="40" r="15" fill="none" stroke={`url(#${id})`} strokeWidth="3.800" />
      <circle cx="39" cy="40" r="15" fill="none" stroke={`url(#${id})`} strokeWidth="3.800" />
      <g fill={`url(#${id})`}>
        <path d="M32 3 C37 9 37 16 32 21 C27 16 27 9 32 3 Z" />
        <path d="M32 21 C25 20 20 15 19 9 C25 10 30 14 32 21 Z" opacity=".85" />
        <path d="M32 21 C39 20 44 15 45 9 C39 10 34 14 32 21 Z" opacity=".85" />
      </g>
    </svg>
  )
}

/* ------------------------------------------------------------------ small icons */
