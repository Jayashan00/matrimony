import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BookmarkPlus, LayoutGrid, Rows3, Search as SearchIcon, SlidersHorizontal, X } from 'lucide-react'
import type { Filters, SortKey } from '../types'
import { useT } from '../i18n'
import { site } from '../site.config'
import { AGE_MAX, AGE_MIN, HEIGHT_MAX, HEIGHT_MIN } from '../data/options'
import { toast, usePublicProfiles, useStore } from '../store/useStore'
import { DEFAULT_FILTERS, LIST_GROUP, LIST_PARAMS, applyFilters, countActive, filtersToParams, parseFilters, sortProfiles, type ListFilterKey } from '../lib/filters'
import { ageOf, cn, feetInches } from '../lib/utils'
import { photos } from '../photos'
import { AdCard, ListAd } from '../components/AdCard'
import { FilterPanel } from '../components/FilterPanel'
import { EmptyState, Field, Modal, PageHead, Pagination, ProfilePicture } from '../components/ui'

const SORTS: SortKey[] = ['newest', 'match', 'ageAsc', 'ageDesc', 'heightAsc', 'heightDesc', 'oldest']

export default function Search() {
  const { t, opt } = useT()
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(searchParams), [searchParams])
  const all = usePublicProfiles()
  const prefs = useStore((s) => s.prefs)
  const view = useStore((s) => s.view)
  const setView = useStore((s) => s.setView)
  const saveSearch = useStore((s) => s.saveSearch)
  const [drawer, setDrawer] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveName, setSaveName] = useState('')
  const [keyword, setKeyword] = useState(filters.q)
  const topRef = useRef<HTMLDivElement>(null)

  const update = (patch: Partial<Filters>, keepPage = false) => {
    const next = { ...filters, ...patch }
    if (!keepPage) next.page = 1
    setSearchParams(filtersToParams(next), { replace: !keepPage })
  }

  // The keyword box waits for a pause in typing before it searches
  useEffect(() => setKeyword(filters.q), [filters.q])
  useEffect(() => {
    if (keyword === filters.q) return
    const timer = setTimeout(() => update({ q: keyword }), 300)
    return () => clearTimeout(timer)
  }, [keyword])

  const results = useMemo(() => sortProfiles(applyFilters(all, filters), filters.sort, prefs), [all, filters, prefs])
  const pages = Math.max(1, Math.ceil(results.length / site.pageSize))
  const page = Math.min(filters.page, pages)
  const shown = results.slice((page - 1) * site.pageSize, page * site.pageSize)
  const active = countActive(filters)

  const chips: { label: string; clear: Partial<Filters> }[] = []
  if (filters.q.trim()) chips.push({ label: `“${filters.q.trim()}”`, clear: { q: '' } })
  if (filters.gender) chips.push({ label: filters.gender === 'female' ? t('filter.brides') : t('filter.grooms'), clear: { gender: '' } })
  if (filters.ageMin !== AGE_MIN || filters.ageMax !== AGE_MAX)
    chips.push({ label: `${t('field.age')}: ${filters.ageMin} – ${filters.ageMax}`, clear: { ageMin: AGE_MIN, ageMax: AGE_MAX } })
  if (filters.heightMin !== HEIGHT_MIN || filters.heightMax !== HEIGHT_MAX)
    chips.push({ label: `${t('field.height')}: ${feetInches(filters.heightMin)} – ${feetInches(filters.heightMax)}`, clear: { heightMin: HEIGHT_MIN, heightMax: HEIGHT_MAX } })
  for (const key of Object.keys(LIST_PARAMS) as ListFilterKey[])
    for (const value of filters[key]) chips.push({ label: opt(LIST_GROUP[key], value), clear: { [key]: filters[key].filter((x) => x !== value) } as Partial<Filters> })
  if (filters.livingIn) chips.push({ label: filters.livingIn === 'lk' ? t('filter.inLanka') : t('filter.abroad'), clear: { livingIn: '' } })
  if (filters.horoscope) chips.push({ label: `${t('filter.horoscope')}: ${filters.horoscope === 'required' ? t('filter.horoRequired') : t('filter.horoNotRequired')}`, clear: { horoscope: '' } })
  if (filters.diet) chips.push({ label: t('filter.vegOnly'), clear: { diet: '' } })
  if (filters.nonDrinker) chips.push({ label: t('filter.nonDrinker'), clear: { nonDrinker: false } })
  if (filters.nonSmoker) chips.push({ label: t('filter.nonSmoker'), clear: { nonSmoker: false } })
  if (filters.verified) chips.push({ label: t('filter.verifiedOnly'), clear: { verified: false } })
  if (filters.withPhoto) chips.push({ label: t('filter.withPhoto'), clear: { withPhoto: false } })

  const clearAll = () => setSearchParams(filtersToParams({ ...DEFAULT_FILTERS, sort: filters.sort }), { replace: true })
  const title = filters.gender === 'female' ? t('search.titleBrides') : filters.gender === 'male' ? t('search.titleGrooms') : t('search.titleAll')

  const openSave = () => {
    setSaveName(chips.length ? chips.slice(0, 3).map((c) => c.label).join(', ') : title)
    setSaving(true)
  }
  const submitSave = (e: FormEvent) => {
    e.preventDefault()
    if (!saveName.trim()) return
    saveSearch(saveName, filtersToParams({ ...filters, page: 1 }).toString())
    setSaving(false)
    toast(t('search.saved'))
  }

  const featured = all.filter((p) => p.featured && (!filters.gender || p.gender === filters.gender)).slice(0, 6)
  const genderTab = (on: boolean) => cn('-mb-px min-h-11 border-b-[3px] px-1 font-semibold whitespace-nowrap transition-colors sm:px-5', on ? 'border-wine text-wine' : 'border-transparent text-ink hover:text-wine')

  return (
    <>
    <PageHead title={t('search.heading')} lead={t('home.newestLead')} photo={photos.banner.search} />
    {featured.length > 0 && (
      <section className="border-b border-line bg-paper" aria-label={t('search.featured')}>
        <div className="mx-auto max-w-6xl px-4 py-6">
          <h2 className="text-lg font-bold text-wine">{t('search.featured')}</h2>
          <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
            {featured.map((p, i) => (
              <li key={p.id} className={cn('card relative flex flex-col items-center p-3 text-center', i >= 3 && 'max-sm:hidden')} data-featured>
                <span className="block h-16 w-16 flex-none overflow-hidden rounded-full [container-type:inline-size] sm:h-[4.5rem] sm:w-[4.5rem]">
                  <ProfilePicture p={p} label={false} className="h-full w-full" />
                </span>
                <Link to={`/ad/${p.id}`} className="mt-2 text-sm font-semibold after:absolute after:inset-0 hover:text-wine">
                  {p.id}
                </Link>
                <span className="text-sm text-ink-soft">{t('ad.ageYears', { n: ageOf(p.dob) })}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    )}
    <div className="mx-auto max-w-6xl px-4 py-6 lg:grid lg:grid-cols-[19.5rem_minmax(0,1fr)] lg:gap-7">
      <aside className="hidden lg:block" aria-label={t('filter.title')}>
        <div className="card sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto px-4 pb-2">
          <div className="sticky top-0 z-10 -mx-4 flex items-center justify-between border-b border-line bg-paper px-4 py-3">
            <h2 className="display text-xl">{t('filter.title')}</h2>
            {active > 0 && (
              <button type="button" onClick={clearAll} className="link text-sm whitespace-nowrap">
                {t('filter.clearAll')}
              </button>
            )}
          </div>
          <FilterPanel filters={filters} onChange={update} />
        </div>
      </aside>

      <div ref={topRef} className="min-w-0 scroll-mt-20">
        <div className="flex gap-2 overflow-x-auto border-b border-line sm:gap-4" role="group" aria-label={t('search.heading')}>
          {(
            [
              ['', t('filter.everyone')],
              ['female', t('tab.brides')],
              ['male', t('tab.grooms')],
            ] as const
          ).map(([value, text]) => (
            <button key={value} type="button" aria-pressed={filters.gender === value} onClick={() => update({ gender: value })} className={genderTab(filters.gender === value)} data-gender-tab={value || 'all'}>
              {text}
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4">
          <h2 className="display text-2xl sm:text-3xl">{title}</h2>
          <p className="text-ink-soft" aria-live="polite">
            {t('search.count', { n: results.length })}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-0 flex-1 basis-full sm:basis-56">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-ink-soft" aria-hidden="true" />
            <input
              type="search"
              className="input !pr-9 !pl-10"
              placeholder={t('search.keyword')}
              aria-label={t('search.keyword')}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
            {keyword && (
              <button type="button" onClick={() => setKeyword('')} aria-label={t('common.clear')} className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-lg p-1.5 text-ink-soft hover:bg-gold-tint">
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
          {/* On phones the filter button and the sort list share one full row */}
          <div className="flex w-full items-center gap-2.5 sm:contents">
            <button type="button" onClick={() => setDrawer(true)} className="btn btn-outline whitespace-nowrap lg:hidden">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              {t('filter.title')}
              {active > 0 && <span className="tag bg-wine text-paper tabular-nums">{active}</span>}
            </button>
            <label className="flex min-w-0 flex-1 items-center gap-2 text-sm font-semibold sm:flex-none">
              <span className="hidden whitespace-nowrap sm:inline">{t('sort.label')}</span>
              <select className="input min-w-0 text-[0.9375rem] font-normal sm:!w-auto" aria-label={t('sort.label')} value={filters.sort} onChange={(e) => update({ sort: e.target.value as SortKey })}>
                {SORTS.map((s) => (
                  <option key={s} value={s}>
                    {t(`sort.${s}`)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div role="group" aria-label={t('search.view')} className="flex rounded-full border border-line bg-paper p-0.5">
            {(['cards', 'list'] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={(view === 'cards') === (v === 'cards')}
                onClick={() => setView(v)}
                title={t(`search.view.${v}`)}
                aria-label={t(`search.view.${v}`)}
                className={cn('flex h-10 w-10 items-center justify-center rounded-full transition-colors', (view === 'cards') === (v === 'cards') ? 'bg-wine text-paper' : 'hover:bg-gold-tint')}
              >
                {v === 'cards' ? <LayoutGrid className="h-4.5 w-4.5" aria-hidden="true" /> : <Rows3 className="h-4.5 w-4.5" aria-hidden="true" />}
              </button>
            ))}
          </div>
          <button type="button" onClick={openSave} className="btn btn-quiet">
            <BookmarkPlus className="h-4.5 w-4.5" aria-hidden="true" />
            <span className="hidden sm:inline">{t('search.save')}</span>
          </button>
        </div>

        {chips.length > 0 && (
          <ul className="mt-3 flex flex-wrap items-center gap-2" aria-label={t('filter.applied')}>
            {chips.map((chip, i) => (
              <li key={i}>
                <button type="button" onClick={() => update(chip.clear)} className="tag min-h-8 border border-wine bg-gold-tint text-[0.875rem] text-wine-deep hover:bg-paper" aria-label={`${t('filter.remove')}: ${chip.label}`}>
                  {chip.label}
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
            <li>
              <button type="button" onClick={clearAll} className="link px-1 text-sm">
                {t('filter.clearAll')}
              </button>
            </li>
          </ul>
        )}

        {filters.sort === 'match' && !prefs && (
          <p className="card mt-4 border-gold bg-gold-tint p-3.5 text-[0.9375rem]">
            {t('search.matchHint')}{' '}
            <Link to="/account?tab=prefs" className="link">
              {t('search.matchHintCta')}
            </Link>
          </p>
        )}

        <div className="mt-5">
          {shown.length === 0 ? (
            <EmptyState title={t('search.empty.title')} text={t('search.empty.text')}>
              <button type="button" onClick={clearAll} className="btn btn-primary">
                {t('filter.clearAll')}
              </button>
            </EmptyState>
          ) : view !== 'cards' ? (
            <div className="grid gap-3">
              {shown.map((p) => (
                <ListAd key={p.id} p={p} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
              {shown.map((p) => (
                <AdCard key={p.id} p={p} />
              ))}
            </div>
          )}
        </div>

        <Pagination
          page={page}
          pages={pages}
          onChange={(n) => {
            update({ page: n }, true)
            topRef.current?.scrollIntoView()
          }}
        />
      </div>

      {drawer && (
        <div className="fixed inset-0 z-50 flex flex-col bg-paper lg:hidden" role="dialog" aria-modal="true" aria-label={t('filter.title')}>
          <div className="flex items-center justify-between border-b border-line py-2 pr-2 pl-4">
            <h2 className="display text-2xl">{t('filter.title')}</h2>
            <button type="button" onClick={() => setDrawer(false)} aria-label={t('common.close')} className="btn btn-quiet !px-2.5 text-ink">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-4">
            <FilterPanel filters={filters} onChange={update} />
          </div>
          <div className="flex gap-3 border-t border-line p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
            <button type="button" onClick={clearAll} disabled={active === 0} className="btn btn-outline !px-4">
              {t('filter.clearAll')}
            </button>
            <button type="button" onClick={() => setDrawer(false)} className="btn btn-primary min-w-0 flex-1 !px-3">
              {t('filter.show', { n: results.length })}
            </button>
          </div>
        </div>
      )}

      {saving && (
        <Modal title={t('search.save')} onClose={() => setSaving(false)}>
          <form onSubmit={submitSave}>
            <Field label={t('search.saveName')} htmlFor="save-name" hint={t('search.saveHint')}>
              <input id="save-name" className="input" value={saveName} onChange={(e) => setSaveName(e.target.value)} maxLength={60} required />
            </Field>
            <button type="submit" className="btn btn-primary mt-5 w-full">
              {t('search.save')}
            </button>
          </form>
        </Modal>
      )}
    </div>
    </>
  )
}
