import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CameraOff, ChevronLeft, ChevronRight, CircleAlert, CircleCheck, Hourglass, Lock, X } from 'lucide-react'
import type { Profile } from '../types'
import { LANGS, useT } from '../i18n'
import { useStore, useToasts } from '../store/useStore'
import { useAccess } from '../api'
import { cn, hashOf } from '../lib/utils'
import { LogoMark } from './art'
import { Photo } from './Photo'
import { standIns } from '../photos'

/** Emblem and name. `light` is for dark backgrounds such as the footer. */
export function Logo({ className, light = false, markOnlyOnPhone = false }: { className?: string; light?: boolean; markOnlyOnPhone?: boolean }) {
  const { brand } = useT()
  return (
    <Link to="/" className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark className="h-9 w-9 flex-none sm:h-10 sm:w-10" />
      <span className={cn('display text-[1.3rem] !leading-none whitespace-nowrap sm:text-[1.5rem]', light ? 'text-white' : 'text-wine', markOnlyOnPhone && 'max-sm:sr-only')}>{brand}</span>
    </Link>
  )
}

export function LanguageSwitch({ className, compact = false }: { className?: string; compact?: boolean }) {
  const lang = useStore((s) => s.lang)
  const setLang = useStore((s) => s.setLang)
  const { t } = useT()
  return (
    <div role="group" aria-label={t('common.language')} className={cn('inline-flex rounded-lg border border-line bg-paper p-0.5', className)}>
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          lang={l.code}
          aria-pressed={lang === l.code}
          onClick={() => setLang(l.code)}
          className={cn('min-h-9 rounded-md px-2.5 text-sm leading-none font-semibold transition-colors sm:px-3', lang === l.code ? 'bg-ink text-paper' : 'text-ink hover:bg-gold-tint')}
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

/* Soft colour mixes shown if the stand-in picture cannot load. Made-up colours, not from any photograph. */
const BLURS: [string, string, string][] = [
  ['#d8c7a4', '#3a2c22', '#b98a6a'],
  ['#c9d2c4', '#2f2622', '#c49a7c'],
  ['#d9c3bd', '#3b2a26', '#b9876b'],
  ['#c8cbd6', '#2a2422', '#c19577'],
  ['#e0d3b1', '#40302a', '#b58464'],
]

/**
 * The blur shown in place of a picture. It is a tiny stock portrait (24 x 30 pixels, see
 * src/photos.ts) blurred again, so it reads as "a photo is here" without showing anyone.
 * It is never made from the member's own photo.
 */
function StandIn({ p }: { p: Profile }) {
  const [failed, setFailed] = useState(false)
  const pool = standIns[p.gender === 'female' ? 'female' : 'male']
  const [back, hair, skin] = BLURS[hashOf(p.id) % BLURS.length]
  return (
    <>
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full scale-125 blur-[9px]" style={{ background: back }} aria-hidden="true">
        <ellipse cx="50" cy="40" rx="21" ry="24" fill={hair} />
        <ellipse cx="50" cy="44" rx="14" ry="17" fill={skin} />
        <path d="M8 106 C8 76 28 66 50 66 C72 66 92 76 92 106 Z" fill={p.gender === 'female' ? '#8c4a52' : '#4a5568'} />
      </svg>
      {!failed && <img src={pool[hashOf(p.id) % pool.length]} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} data-stand-in className="absolute inset-0 h-full w-full scale-[1.35] object-cover blur-[7px]" />}
    </>
  )
}

/**
 * The picture for an ad, filling whatever box it is put in.
 *
 * open    the member's own photo. A sample ad has no photo file, so it shows the blur.
 * locked  the blur with a lock. The real file is not put on the page at all until the viewer
 *         has been approved.
 * none    a plain tile that says there is no photo
 */
export function ProfilePicture({ p, className, label = true }: { p: Profile; className?: string; label?: boolean }) {
  const { t } = useT()
  const access = useAccess(p)
  if (access.photo === 'none') {
    return (
      <div className={cn('relative flex flex-col items-center justify-center gap-2 overflow-hidden bg-champagne text-[#8a93a1]', className)}>
        <CameraOff className="h-[26%] max-h-10 min-h-4 w-[26%] max-w-10 min-w-4" strokeWidth={1.5} aria-hidden="true" />
        {label && <span className="px-2 text-center text-xs">{t('photo.none')}</span>}
      </div>
    )
  }
  if (access.photo === 'open') {
    return (
      <div className={cn('relative overflow-hidden bg-champagne', className)}>
        {p.photo ? <img src={p.photo} alt="" className="zoom absolute inset-0 h-full w-full object-cover" /> : <StandIn p={p} />}
        {label && !p.photo && !(access.own || access.staff) && <span className="tag absolute bottom-2 left-2 bg-paper/95 text-ink-soft">{t('card.sample')}</span>}
        {label && (access.own || access.staff) && p.photoPrivacy !== 'public' && (
          <span className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-1.5 rounded-md bg-paper/95 px-2 py-1 text-xs font-semibold text-ink">
            <Lock className="h-3.5 w-3.5 flex-none" aria-hidden="true" />
            <span className="truncate">{t('photo.privateToOthers')}</span>
          </span>
        )}
      </div>
    )
  }
  return (
    <div className={cn('relative overflow-hidden bg-champagne', className)} data-photo-locked>
      <StandIn p={p} />
      {label ? (
        <span className="absolute top-1/2 left-1/2 flex max-w-[calc(100%-1rem)] -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-1.5 rounded-full bg-wine px-3.5 py-1.5 text-[0.8125rem] font-semibold text-white shadow-[var(--shadow-lift)]">
          {access.photo === 'pending' ? <Hourglass className="h-3.5 w-3.5 flex-none" aria-hidden="true" /> : <Lock className="h-3.5 w-3.5 flex-none" aria-hidden="true" />}
          <span className="truncate">{access.photo === 'pending' ? t('lock.waiting') : t('photo.locked')}</span>
        </span>
      ) : (
        <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
          <span className="flex h-[38%] max-h-8 min-h-4 w-[38%] max-w-8 min-w-4 items-center justify-center rounded-full bg-paper/90">
            <Lock className="h-1/2 w-1/2 text-ink" />
          </span>
        </span>
      )}
    </div>
  )
}

const AVATAR_SIZES = {
  sm: 'w-12 h-12 rounded-full',
  md: 'w-[4.25rem] h-[4.25rem] rounded-full',
}

/** A small framed picture, for lists and tables */
export function Avatar({ p, size = 'md', className }: { p: Profile; size?: keyof typeof AVATAR_SIZES; className?: string }) {
  return (
    <span className={cn('block flex-none overflow-hidden [container-type:inline-size]', AVATAR_SIZES[size], className)}>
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
            value === o.value ? 'bg-wine text-white' : 'text-ink hover:bg-gold-tint',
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
            'anim-sheet pointer-events-auto flex max-w-md items-start gap-2.5 rounded-2xl py-2.5 pr-2 pl-4 text-[0.9375rem] font-medium text-paper shadow-[var(--shadow-lift)]',
            item.kind === 'error' ? 'bg-kumkum' : 'bg-ink',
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
    <div className="card px-6 py-12 text-center">
      <h2 className="display text-3xl text-ink">{title}</h2>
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
  const cell = 'inline-flex h-11 min-w-11 items-center justify-center rounded-lg border px-2 text-[0.9375rem] font-medium tabular-nums transition-colors'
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

/**
 * Page heading used by the inner pages. With `photo` it becomes a wide photographic strip with
 * the title on it; without, a plain white band.
 */
export function PageHead({ title, lead, children, photo }: { title: string; lead?: string; children?: ReactNode; photo?: string }) {
  if (photo)
    return (
      <header className="relative isolate overflow-hidden bg-[#272c38] text-white">
        <Photo src={photo} eager className="!absolute inset-0 -z-10 !bg-none" imgClassName="object-[50%_30%]" />
        <span className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(20,24,33,0.82),rgba(20,24,33,0.5)_55%,rgba(20,24,33,0.25))]" aria-hidden="true" />
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-4 py-12 sm:py-16">
          <div className="max-w-2xl">
            <h1 className="display text-4xl sm:text-5xl">{title}</h1>
            {lead && <p className="mt-3 text-lg text-white/90">{lead}</p>}
          </div>
          {children}
        </div>
      </header>
    )
  return (
    <header className="border-b border-line bg-paper">
      <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-4 py-8 sm:py-10">
        <div className="max-w-2xl">
          <h1 className="display text-4xl sm:text-5xl">{title}</h1>
          {lead && <p className="mt-2 text-lg text-ink-soft">{lead}</p>}
        </div>
        {children}
      </div>
    </header>
  )
}

/** Section heading for the home page */
export function SectionHead({ title, lead, className, align = 'left' }: { title: string; lead?: string; className?: string; align?: 'center' | 'left' }) {
  return (
    <div className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center', className)}>
      <h2 className="display text-[1.75rem] sm:text-4xl">{title}</h2>
      {lead && <p className="mt-2 text-lg text-ink-soft">{lead}</p>}
    </div>
  )
}
