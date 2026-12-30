import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, CircleAlert, CircleCheck, Hourglass, Lock, UserRound, X } from 'lucide-react'
import type { Profile } from '../types'
import { LANGS, useT } from '../i18n'
import { useStore, useToasts } from '../store/useStore'
import { useAccess } from '../api'
import { cn, hashOf } from '../lib/utils'
import { Divider, LogoMark } from './art'
import { i3dUrl } from './I3d'

/** Emblem and name. `light` is for dark backgrounds such as the footer. */
export function Logo({ className, light = false, markOnlyOnPhone = false }: { className?: string; light?: boolean; markOnlyOnPhone?: boolean }) {
  const { brand } = useT()
  return (
    <Link to="/" className={cn('group inline-flex items-center gap-2.5', className)}>
      <LogoMark className="h-9 w-9 flex-none transition-transform duration-500 group-hover:rotate-[8deg] sm:h-11 sm:w-11" />
      <span className={cn('display text-[1.25rem] !leading-none whitespace-nowrap sm:text-[1.7rem]', light ? 'text-gold-light' : 'foil', markOnlyOnPhone && 'max-sm:sr-only')}>{brand}</span>
    </Link>
  )
}

export function LanguageSwitch({ className, compact = false }: { className?: string; compact?: boolean }) {
  const lang = useStore((s) => s.lang)
  const setLang = useStore((s) => s.setLang)
  const { t } = useT()
  return (
    <div role="group" aria-label={t('common.language')} className={cn('inline-flex rounded-full border border-gold bg-paper p-0.5', className)}>
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          lang={l.code}
          aria-pressed={lang === l.code}
          onClick={() => setLang(l.code)}
          className={cn('min-h-9 rounded-full px-2.5 text-sm leading-none font-semibold transition-colors sm:px-3', lang === l.code ? 'bg-wine text-paper' : 'text-ink hover:bg-gold-tint')}
        >
          {compact ? (
            <>
              {/* Short names on phones and on narrow laptops, where the menu needs the room */}
              <span className="sm:hidden lg:inline xl:hidden">{l.short}</span>
              <span className="hidden sm:inline lg:hidden xl:inline">{l.label}</span>
            </>
          ) : (
            l.label
          )}
        </button>
      ))}
    </div>
  )
}

const BACKDROPS = ['from-[#f6ead0] to-[#ecd9a3]', 'from-[#efe3ea] to-[#e3cbd3]', 'from-[#e6eee6] to-[#cfe0d4]', 'from-[#f3e6dc] to-[#ecc9b4]', 'from-[#e7e9f3] to-[#cfd5ea]']

/**
 * The picture for an ad, filling whatever box it is put in.
 *
 * open    the member's photo (or, for sample ads, a stand-in face)
 * locked  a blurred stand-in. It is NEVER the real photo with a blur on top: the real file is
 *         not put on the page at all until the viewer has been approved.
 * none    the first letter of the name on a plain plate
 */
export function ProfilePicture({ p, className, label = true }: { p: Profile; className?: string; label?: boolean }) {
  const { t } = useT()
  const access = useAccess(p)
  const tone = BACKDROPS[hashOf(p.id) % BACKDROPS.length]
  const generic = p.gender === 'female' ? 'woman' : 'man'
  if (access.photo === 'none') {
    const letter = p.hideName && !access.own && !access.staff ? '' : p.name.trim().charAt(0).toUpperCase()
    return (
      <div className={cn('relative flex items-center justify-center overflow-hidden bg-gradient-to-b from-paper to-champagne', className)}>
        <span className="flex aspect-square w-[46%] max-w-28 items-center justify-center rounded-full border border-gold-light bg-paper/80">
          {letter ? <span className="display foil text-[clamp(1.4rem,6cqw,2.6rem)] !leading-none">{letter}</span> : <UserRound className="h-1/2 w-1/2 text-gold" strokeWidth={1.25} aria-hidden="true" />}
        </span>
        {label && <span className="absolute inset-x-2 bottom-2 truncate text-center text-xs font-medium text-ink-soft">{t('photo.none')}</span>}
      </div>
    )
  }
  if (access.photo === 'open') {
    return (
      <div className={cn('relative overflow-hidden bg-gradient-to-b', tone, className)}>
        {p.photo ? (
          <img src={p.photo} alt="" className="zoom h-full w-full object-cover" />
        ) : (
          <img src={i3dUrl(p.avatar ?? generic)} alt="" loading="lazy" className="zoom absolute inset-x-0 bottom-[2%] mx-auto h-[90%] w-[82%] object-contain object-bottom drop-shadow-[0_10px_14px_rgba(70,44,6,0.18)]" />
        )}
        {label && (access.own || access.staff) && p.photoPrivacy !== 'public' && (
          <span className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-1.5 rounded-full bg-paper/90 px-2 py-1 text-xs font-semibold text-ink">
            <Lock className="h-3.5 w-3.5 flex-none" aria-hidden="true" />
            <span className="truncate">{t('photo.privateToOthers')}</span>
          </span>
        )}
      </div>
    )
  }
  return (
    <div className={cn('relative overflow-hidden bg-gradient-to-b', tone, className)} data-photo-locked>
      <img src={i3dUrl(generic)} alt="" loading="lazy" className="absolute inset-x-0 bottom-0 mx-auto h-[94%] w-[88%] scale-110 object-contain object-bottom opacity-90 blur-[14px] saturate-[.85]" />
      <span className="absolute inset-0 bg-gradient-to-t from-ink/25 to-transparent" aria-hidden="true" />
      {label && (
        <span className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-1.5 rounded-full bg-paper/92 px-2.5 py-1 text-xs font-semibold text-ink shadow-[var(--shadow-soft)]">
          {access.photo === 'pending' ? <Hourglass className="h-3.5 w-3.5 flex-none text-gold-deep" aria-hidden="true" /> : <Lock className="h-3.5 w-3.5 flex-none text-wine" aria-hidden="true" />}
          <span className="truncate">{access.photo === 'pending' ? t('lock.waiting') : t('photo.locked')}</span>
        </span>
      )}
    </div>
  )
}

const AVATAR_SIZES = {
  sm: 'w-12 h-14 rounded-xl',
  md: 'w-[4.5rem] h-[5.25rem] rounded-2xl',
}

/** A small framed picture, for lists and tables */
export function Avatar({ p, size = 'md', className }: { p: Profile; size?: keyof typeof AVATAR_SIZES; className?: string }) {
  return (
    <span className={cn('block flex-none overflow-hidden border border-gold-light [container-type:inline-size]', AVATAR_SIZES[size], className)}>
      <ProfilePicture p={p} label={false} className="h-full w-full" />
    </span>
  )
}

export function Field({
  label,
  htmlFor,
  error,
  hint,
  optional,
  children,
  className,
}: {
  label: string
  htmlFor?: string
  error?: string
  hint?: string
  optional?: boolean
  children: ReactNode
  className?: string
}) {
  const { t } = useT()
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1 block text-sm font-semibold">
        {label}
        {optional && <span className="ml-1.5 font-normal text-ink-soft">({t('common.optional')})</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-sm text-ink-soft">{hint}</p>}
      {error && (
        <p className="mt-1 flex items-start gap-1.5 text-sm font-medium text-kumkum" role="alert">
          <CircleAlert className="mt-0.5 h-4 w-4 flex-none" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  )
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
  className,
}: {
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
  label: string
  className?: string
}) {
  return (
    <div role="group" aria-label={label} className={cn('flex rounded-2xl border border-line bg-paper p-1', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'seg min-h-10 min-w-0 flex-1 rounded-xl px-1.5 text-sm leading-tight font-semibold transition-colors',
            value === o.value ? 'bg-wine text-paper shadow-[0_8px_16px_-10px_rgba(122,28,46,0.9)]' : 'text-ink hover:bg-gold-tint',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** Two-handle slider. Moves freely while dragging and reports the result when the handle is released. */
export function DualRange({
  min,
  max,
  low,
  high,
  onChange,
  labelLow,
  labelHigh,
  format = String,
}: {
  min: number
  max: number
  low: number
  high: number
  onChange: (low: number, high: number) => void
  labelLow: string
  labelHigh: string
  format?: (n: number) => string
}) {
  const [val, setVal] = useState<[number, number]>([low, high])
  useEffect(() => setVal([low, high]), [low, high])
  const commit = () => {
    if (val[0] !== low || val[1] !== high) onChange(val[0], val[1])
  }
  const pct = (n: number) => ((n - min) / (max - min)) * 100
  const events = { onPointerUp: commit, onKeyUp: commit, onBlur: commit }
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm font-semibold tabular-nums">
        <span>{format(val[0])}</span>
        <span>{format(val[1])}</span>
      </div>
      <div className="dual-range">
        <div className="track" />
        <div className="fill" style={{ left: `${pct(val[0])}%`, right: `${100 - pct(val[1])}%` }} />
        <input
          type="range"
          min={min}
          max={max}
          value={val[0]}
          aria-label={labelLow}
          aria-valuetext={format(val[0])}
          onChange={(e) => setVal([Math.min(Number(e.target.value), val[1]), val[1]])}
          style={{ zIndex: val[0] > max - (max - min) / 4 ? 3 : 2 }}
          {...events}
        />
        <input
          type="range"
          min={min}
          max={max}
          value={val[1]}
          aria-label={labelHigh}
          aria-valuetext={format(val[1])}
          onChange={(e) => setVal([val[0], Math.max(Number(e.target.value), val[0])])}
          style={{ zIndex: 2 }}
          {...events}
        />
      </div>
    </div>
  )
}

/** Dialog: centred on desktop, a bottom sheet on phones. Closes with Esc, the X button or a tap outside. */
export function Modal({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const { t } = useT()
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const node = ref.current
    const focusable = () => Array.from(node?.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])') ?? []).filter((el) => !el.hasAttribute('disabled'))
    ;(focusable()[1] ?? focusable()[0])?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab') {
        const items = focusable()
        if (!items.length) return
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      previous?.focus()
    }
  }, [])

  return (
    <div className="no-print fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="anim-fade absolute inset-0 bg-ink/55 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn('anim-sheet relative flex max-h-[92dvh] w-full flex-col rounded-t-3xl border border-gold-light bg-paper sm:rounded-3xl', wide ? 'sm:max-w-2xl' : 'sm:max-w-md')}
      >
        <div className="flex items-center justify-between gap-4 border-b border-line py-3 pr-2 pl-6">
          <h2 id={titleId} className="display text-2xl">
            {title}
          </h2>
          <button type="button" onClick={onClose} aria-label={t('common.close')} className="btn btn-quiet !min-h-10 !px-2.5 text-ink">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  )
}

export function Toasts() {
  const items = useToasts((s) => s.items)
  const dismiss = useToasts((s) => s.dismiss)
  const { t } = useT()
  return (
    <div className="no-print pointer-events-none fixed inset-x-0 top-[5.25rem] z-[60] flex flex-col items-center gap-2 px-4" role="status" aria-live="polite">
      {items.map((item) => (
        <div
          key={item.id}
          className={cn(
            'anim-sheet pointer-events-auto flex max-w-md items-start gap-2.5 rounded-2xl py-2.5 pr-2 pl-4 text-[0.9375rem] font-medium text-paper shadow-[0_18px_30px_-18px_rgba(43,31,26,0.8)]',
            item.kind === 'error' ? 'bg-kumkum' : 'bg-wine-deep',
          )}
        >
          {item.kind === 'error' ? <CircleAlert className="mt-0.5 h-5 w-5 flex-none" aria-hidden="true" /> : <CircleCheck className="mt-0.5 h-5 w-5 flex-none text-gold-light" aria-hidden="true" />}
          <span>{item.text}</span>
          <button type="button" onClick={() => dismiss(item.id)} aria-label={t('common.close')} className="rounded-full p-1 hover:bg-paper/15">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  )
}

export function EmptyState({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="card border-dashed border-gold px-6 py-12 text-center">
      <Divider className="mb-4" />
      <h2 className="display text-3xl">{title}</h2>
      {text && <p className="mx-auto mt-2 max-w-md text-ink-soft">{text}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  )
}

export function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (page: number) => void }) {
  const { t } = useT()
  if (pages <= 1) return null
  const shown = new Set([1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages))
  const list = [...shown].sort((a, b) => a - b)
  const cell = 'inline-flex h-11 min-w-11 items-center justify-center rounded-full border px-2 text-[0.9375rem] font-semibold tabular-nums transition-colors'
  return (
    <nav aria-label={t('search.pages')} className="mt-10 flex flex-wrap items-center justify-center gap-2">
      <button type="button" disabled={page === 1} onClick={() => onChange(page - 1)} className={cn(cell, 'border-gold bg-paper text-gold-deep hover:bg-gold-tint disabled:opacity-40')} aria-label={t('common.previous')}>
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
      </button>
      {list.map((n, i) => (
        <span key={n} className="contents">
          {i > 0 && n - list[i - 1] > 1 && <span className="px-1 text-ink-soft">…</span>}
          <button
            type="button"
            aria-current={n === page ? 'page' : undefined}
            onClick={() => onChange(n)}
            className={cn(cell, n === page ? 'border-wine bg-wine text-paper' : 'border-line bg-paper hover:bg-gold-tint')}
          >
            {n}
          </button>
        </span>
      ))}
      <button type="button" disabled={page === pages} onClick={() => onChange(page + 1)} className={cn(cell, 'border-gold bg-paper text-gold-deep hover:bg-gold-tint disabled:opacity-40')} aria-label={t('common.next')}>
        <ChevronRight className="h-5 w-5" aria-hidden="true" />
      </button>
    </nav>
  )
}

/** Page heading used by the inner pages */
export function PageHead({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-4 py-9 sm:py-12">
        <div className="max-w-2xl">
          <h1 className="display foil text-4xl sm:text-5xl">{title}</h1>
          <Divider align="left" className="mt-3" />
          {lead && <p className="mt-3 text-lg text-ink-soft">{lead}</p>}
        </div>
        {children}
      </div>
    </header>
  )
}

/** Centred heading with a lotus rule, used for the sections of the home page */
export function SectionHead({ title, lead, className }: { title: string; lead?: string; className?: string }) {
  return (
    <div className={cn('mx-auto max-w-2xl text-center', className)}>
      <h2 className="display foil text-4xl sm:text-5xl">{title}</h2>
      <Divider className="mt-3" />
      {lead && <p className="mt-4 text-lg text-ink-soft">{lead}</p>}
    </div>
  )
}
