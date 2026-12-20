import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BadgeCheck, Briefcase, Flower2, GraduationCap, Heart, MapPin, Ruler } from 'lucide-react'
import type { Profile } from '../types'
import { useT } from '../i18n'
import { toast, useStore } from '../store/useStore'
import { adHeadline, adLocation, adTitle } from '../lib/adText'
import { matchScore } from '../lib/match'
import { ageOf, cn, feetInches, isNew } from '../lib/utils'
import { ProfilePicture } from './ui'

/** Shortlist + compare behaviour shared by the card, the list row and the ad page */
export function useAdActions(p: Profile) {
  const { t } = useT()
  const shortlisted = useStore((s) => s.shortlist.includes(p.id))
  const comparing = useStore((s) => s.compare.includes(p.id))
  const toggleShortlist = useStore((s) => s.toggleShortlist)
  const toggleCompare = useStore((s) => s.toggleCompare)
  const [justMarked, setJustMarked] = useState(false)

  return {
    shortlisted,
    comparing,
    justMarked,
    onShortlist: () => {
      const added = toggleShortlist(p.id)
      setJustMarked(added)
      toast(added ? t('shortlist.added', { id: p.id }) : t('shortlist.removed', { id: p.id }))
    },
    onCompare: () => {
      const result = toggleCompare(p.id)
      if (result === 'full') toast(t('compare.full'), 'error')
    },
  }
}

export function AdTags({ p }: { p: Profile }) {
  const { t } = useT()
  return (
    <>
      {p.featured && <span className="tag bg-[image:var(--foil)] text-[#3a2a08]">{t('ad.featured')}</span>}
      {isNew(p) && <span className="tag bg-wine text-paper">{t('ad.new')}</span>}
      {p.verified && (
        <span className="tag bg-leaf-tint text-leaf">
          <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {t('ad.verified')}
        </span>
      )}
    </>
  )
}

/** The heart. `round` is the small circle that sits on a picture; otherwise a labelled button. */
export function ShortlistButton({ p, actions, className, round = false }: { p: Profile; actions: ReturnType<typeof useAdActions>; className?: string; round?: boolean }) {
  const { t } = useT()
  const label = `${actions.shortlisted ? t('shortlist.remove') : t('shortlist.add')}: ${p.id}`
  const heart = <Heart className={cn('h-[1.15rem] w-[1.15rem]', actions.justMarked && 'anim-pop')} fill={actions.shortlisted ? 'currentColor' : 'none'} aria-hidden="true" />
  if (round)
    return (
      <button
        type="button"
        aria-pressed={actions.shortlisted}
        aria-label={label}
        onClick={actions.onShortlist}
        className={cn(
          'z-10 flex h-11 w-11 flex-none items-center justify-center rounded-full border bg-paper/95 shadow-[0_8px_16px_-8px_rgba(43,31,26,0.6)] transition-colors',
          actions.shortlisted ? 'border-wine text-wine' : 'border-gold-light text-ink-soft hover:text-wine',
          className,
        )}
      >
        {heart}
      </button>
    )
  return (
    <button type="button" aria-pressed={actions.shortlisted} aria-label={label} onClick={actions.onShortlist} className={cn('btn btn-sm relative z-10', actions.shortlisted ? 'border-wine bg-wine-tint text-wine' : 'btn-outline', className)}>
      {heart}
      {actions.shortlisted ? t('shortlist.on') : t('shortlist.add')}
    </button>
  )
}

function Fact({ icon: I, children, wide = false }: { icon: typeof MapPin; children: string; wide?: boolean }) {
  return (
    <li className={cn('flex min-w-0 items-center gap-1.5', wide && 'col-span-2')}>
      <I className="h-4 w-4 flex-none text-gold-deep" aria-hidden="true" />
      <span className="truncate">{children}</span>
    </li>
  )
}

/** An ad as a portrait card: used on the home page, in search results and on the shortlist */
export function AdCard({ p, className }: { p: Profile; className?: string }) {
  const { t, opt } = useT()
  const prefs = useStore((s) => s.prefs)
  const actions = useAdActions(p)
  const score = matchScore(p, prefs)

  return (
    <article className={cn('card lift relative flex flex-col overflow-hidden', p.featured && 'card-featured', className)}>
      <div className="relative">
        <ProfilePicture p={p} className="aspect-[5/4]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-paper to-transparent" />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {p.featured && <span className="tag bg-[image:var(--foil)] text-[#3a2a08] shadow-sm">{t('ad.featured')}</span>}
          {isNew(p) && <span className="tag bg-wine text-paper shadow-sm">{t('ad.new')}</span>}
        </div>
        <ShortlistButton p={p} actions={actions} round className="absolute top-3 right-3" />
        {score !== null && <span className="tag absolute bottom-3 left-3 bg-paper/95 text-wine shadow-sm">{t('match.percent', { n: score })}</span>}
      </div>

      <div className="flex flex-1 flex-col px-4 pt-1 pb-4">
        <h3 className="display flex items-center gap-1.5 text-2xl break-words">
          <Link to={`/ad/${p.id}`} className="after:absolute after:inset-0 hover:text-wine">
            {adTitle(p, opt)}
          </Link>
          {p.verified && (
            <span className="flex-none text-leaf" title={t('ad.verified')}>
              <BadgeCheck className="h-5 w-5" aria-hidden="true" />
              <span className="sr-only">{t('ad.verified')}</span>
            </span>
          )}
        </h3>
        <p className="text-sm text-ink-soft tabular-nums">
          {t('ad.no')} {p.id}
        </p>

        <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[0.9rem]">
          <Fact icon={MapPin} wide>
            {adLocation(p, opt)}
          </Fact>
          <Fact icon={Flower2}>{opt('religion', p.religion)}</Fact>
          <Fact icon={Ruler}>{feetInches(p.heightCm)}</Fact>
          <Fact icon={Briefcase} wide>
            {opt('profession', p.profession)}
          </Fact>
          <Fact icon={GraduationCap} wide>
            {opt('education', p.education)}
          </Fact>
        </ul>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1 pt-4">
          <label className="check relative z-10 -ml-1.5 text-sm font-medium">
            <input type="checkbox" checked={actions.comparing} onChange={actions.onCompare} />
            {t('compare.tick')}
          </label>
          <span className="btn btn-outline btn-sm pointer-events-none ml-auto !px-3.5 whitespace-nowrap" aria-hidden="true">
            {t('compare.viewAd')}
          </span>
        </div>
      </div>
    </article>
  )
}

/** The same ad as one row, for the list view on the search page */
export function ListAd({ p }: { p: Profile }) {
  const { t, opt } = useT()
  const actions = useAdActions(p)
  const facts = [t('ad.ageYears', { n: ageOf(p.dob) }), feetInches(p.heightCm), opt('religion', p.religion), opt('ethnicity', p.ethnicity), opt('maritalStatus', p.maritalStatus), opt('profession', p.profession), opt('education', p.education)]
  if (p.horoscope.lagna) facts.push(`${t('field.lagna')}: ${opt('lagna', p.horoscope.lagna)}`)

  return (
    <article data-list-ad className="card relative flex items-start gap-4 p-4">
      <ProfilePicture p={p} className="h-24 w-20 flex-none rounded-2xl border border-gold-light sm:h-28 sm:w-24" />
      <div className="min-w-0 flex-1">
        <h3 className="display flex flex-wrap items-center gap-x-2 text-2xl">
          <Link to={`/ad/${p.id}`} className="after:absolute after:inset-0 hover:text-wine">
            {adTitle(p, opt)}
          </Link>
          {p.verified && <BadgeCheck className="h-5 w-5 flex-none text-leaf" aria-label={t('ad.verified')} />}
        </h3>
        <p className="text-sm text-ink-soft">
          <span className="tabular-nums">
            {t('ad.no')} {p.id}
          </span>
          <span className="mx-2 text-gold" aria-hidden="true">
            ◆
          </span>
          {adLocation(p, opt)}
        </p>
        <p className="mt-1.5 text-[0.9375rem]">{adHeadline(p, t)}.</p>
        <p className="mt-1 text-[0.9rem] text-ink-soft">{facts.join(', ')}</p>
      </div>
      <ShortlistButton p={p} actions={actions} round className="relative" />
    </article>
  )
}
