import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BadgeCheck, Heart, MapPin } from 'lucide-react'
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
      {p.featured && <span className="tag bg-gold-tint text-gold-deep">{t('ad.featured')}</span>}
      {isNew(p) && <span className="tag bg-wine text-white">{t('ad.new')}</span>}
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
          'z-10 flex h-11 w-11 flex-none items-center justify-center rounded-full border bg-paper transition-colors',
          actions.shortlisted ? 'border-wine text-wine' : 'border-line text-ink-soft hover:border-gold hover:text-wine',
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

/**
 * An ad as a photo card: used on the home page, in search results and on the shortlist.
 * The card measures its own width, so in a narrow column (two across on a phone) the two
 * buttons stack instead of squeezing.
 */
export function AdCard({ p, className }: { p: Profile; className?: string }) {
  const { t, opt } = useT()
  const prefs = useStore((s) => s.prefs)
  const actions = useAdActions(p)
  const score = matchScore(p, prefs)

  return (
    <article className={cn('card @container relative flex flex-col overflow-hidden transition-shadow hover:shadow-[var(--shadow-lift)]', p.featured && 'card-featured', className)}>
      <div className="relative [container-type:inline-size]">
        <Link to={`/ad/${p.id}`} tabIndex={-1} aria-hidden="true" className="block">
          <ProfilePicture p={p} className="aspect-[4/5] w-full" />
        </Link>
        <p className="pointer-events-none absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 pr-14">
          {p.featured && <span className="tag bg-paper text-gold-deep shadow-sm">{t('ad.featured')}</span>}
          {isNew(p) && <span className="tag bg-wine text-white shadow-sm">{t('ad.new')}</span>}
          {score !== null && <span className="tag bg-ink text-white shadow-sm">{t('match.percent', { n: score })}</span>}
        </p>
        <ShortlistButton p={p} actions={actions} round className="absolute top-2 right-2 !h-10 !w-10 shadow-sm" />
      </div>

      <div className="flex flex-1 flex-col p-3.5 @[16rem]:p-4">
        <p className="text-sm font-semibold text-wine tabular-nums">
          {t('ad.no')} {p.id}
        </p>
        <h3 className="mt-0.5 flex items-center gap-1.5 text-[1.0625rem] leading-snug font-bold @[16rem]:text-[1.1875rem]">
          <Link to={`/ad/${p.id}`} className="hover:text-wine">
            {adTitle(p, opt)}
          </Link>
          {p.verified && (
            <span className="flex-none text-leaf" title={t('ad.verified')}>
              <BadgeCheck className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
              <span className="sr-only">{t('ad.verified')}</span>
            </span>
          )}
        </h3>
        <ul className="mt-2 space-y-1 text-[0.9375rem]">
          <li className="truncate">{`${feetInches(p.heightCm)} · ${opt('religion', p.religion)}`}</li>
          <li className="truncate">{opt('profession', p.profession)}</li>
          <li className="flex min-w-0 items-center gap-1.5">
            <MapPin className="h-4 w-4 flex-none text-wine" aria-hidden="true" />
            <span className="truncate">{adLocation(p, opt)}</span>
          </li>
        </ul>
        <p className="mt-2 line-clamp-2 hidden text-sm text-ink-soft @[16rem]:block">{adHeadline(p, t)}</p>

        <div className="mt-auto grid gap-2 pt-4 @[16rem]:grid-cols-2">
          <Link to={`/ad/${p.id}#contact`} className="btn btn-primary btn-sm !px-2">
            {t('card.request')}
          </Link>
          <Link to={`/ad/${p.id}`} className="btn btn-gold btn-sm !px-2">
            {t('card.view')}
          </Link>
        </div>
        <label className="check mt-1.5 -mb-1 -ml-1.5 text-sm text-ink-soft">
          <input type="checkbox" checked={actions.comparing} onChange={actions.onCompare} />
          {t('compare.tick')}
        </label>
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
      <span className="block h-24 w-20 flex-none overflow-hidden rounded-lg [container-type:inline-size] sm:h-28 sm:w-24">
        <ProfilePicture p={p} label={false} className="h-full w-full" />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="flex flex-wrap items-center gap-x-2 text-xl leading-snug font-bold">
          <Link to={`/ad/${p.id}`} className="after:absolute after:inset-0 hover:text-wine">
            {adTitle(p, opt)}
          </Link>
          {p.verified && <BadgeCheck className="h-5 w-5 flex-none text-leaf" aria-label={t('ad.verified')} />}
        </h3>
        <p className="text-sm text-ink-soft">
          <span className="tabular-nums">
            {t('ad.no')} {p.id}
          </span>
          <span className="mx-2 text-line" aria-hidden="true">
            |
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
