import { useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import type { Filters } from '../types'
import { useT } from '../i18n'
import { AGE_MAX, AGE_MIN, HEIGHT_MAX, HEIGHT_MIN, POPULAR_DISTRICTS, keysOf, type OptGroup } from '../data/options'
import { LIST_GROUP, type ListFilterKey } from '../lib/filters'
import { feetInches } from '../lib/utils'
import { DualRange, Segmented } from './ui'

function Section({ title, count = 0, open = false, children }: { title: string; count?: number; open?: boolean; children: ReactNode }) {
  // Starts open when asked to, or when a filter inside it is already in use. After that the visitor decides.
  const [isOpen, setIsOpen] = useState(open || count > 0)
  return (
    <details open={isOpen} onToggle={(e) => setIsOpen(e.currentTarget.open)} className="group border-b border-line last:border-b-0">
      <summary className="flex min-h-12 list-none items-center justify-between gap-2 py-2 font-semibold">
        <span className="flex items-center gap-2">
          {title}
          {count > 0 && <span className="tag bg-wine text-paper tabular-nums">{count}</span>}
        </span>
        <ChevronDown className="h-4 w-4 flex-none transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  )
}

function CheckList({
  group,
  keys,
  selected,
  onToggle,
  limit,
  findable = false,
}: {
  group: OptGroup
  keys: string[]
  selected: string[]
  onToggle: (key: string) => void
  limit?: number
  findable?: boolean
}) {
  const { t, opt } = useT()
  const [all, setAll] = useState(false)
  const [find, setFind] = useState('')
  const needle = find.trim().toLowerCase()
  const matching = needle ? keys.filter((k) => opt(group, k).toLowerCase().includes(needle) || k.toLowerCase().includes(needle)) : keys
  const visible = !limit || all || needle ? matching : matching.filter((k, i) => i < limit || selected.includes(k))
  return (
    <div>
      {findable && (
        <input
          type="search"
          className="input mb-2 !min-h-10 text-[0.9375rem]"
          placeholder={t('filter.find')}
          aria-label={t('filter.find')}
          value={find}
          onChange={(e) => setFind(e.target.value)}
        />
      )}
      <ul>
        {visible.map((k) => (
          <li key={k}>
            <label className="check text-[0.9375rem]">
              <input type="checkbox" checked={selected.includes(k)} onChange={() => onToggle(k)} />
              {opt(group, k)}
            </label>
          </li>
        ))}
      </ul>
      {needle && matching.length === 0 && <p className="px-1 text-sm text-ink-soft">{t('filter.noOption')}</p>}
      {limit && !needle && keys.length > limit && (
        <button type="button" className="link mt-1 px-1 text-sm" onClick={() => setAll(!all)}>
          {all ? t('filter.showFewer') : t('filter.showAll', { n: keys.length })}
        </button>
      )}
    </div>
  )
}

export function FilterPanel({ filters: f, onChange }: { filters: Filters; onChange: (patch: Partial<Filters>) => void }) {
  const { t } = useT()

  const toggle = (key: ListFilterKey) => (value: string) => {
    const list = f[key]
    onChange({ [key]: list.includes(value) ? list.filter((x) => x !== value) : [...list, value] } as Partial<Filters>)
  }
  const list = (key: ListFilterKey, extra?: { limit?: number; findable?: boolean; keys?: string[] }) => (
    <CheckList group={LIST_GROUP[key]} keys={extra?.keys ?? keysOf(LIST_GROUP[key])} selected={f[key]} onToggle={toggle(key)} limit={extra?.limit} findable={extra?.findable} />
  )
  const districts = [...POPULAR_DISTRICTS, ...keysOf('district').filter((d) => !POPULAR_DISTRICTS.includes(d))]

  return (
    <div>
      <Section title={t('filter.lookingFor')} open>
        <Segmented
          label={t('filter.lookingFor')}
          value={f.gender}
          onChange={(gender) => onChange({ gender })}
          options={[
            { value: '', label: t('filter.everyone') },
            { value: 'female', label: t('filter.brides') },
            { value: 'male', label: t('filter.grooms') },
          ]}
        />
      </Section>

      <Section title={t('field.age')} open>
        <DualRange
          min={AGE_MIN}
          max={AGE_MAX}
          low={f.ageMin}
          high={f.ageMax}
          onChange={(ageMin, ageMax) => onChange({ ageMin, ageMax })}
          labelLow={t('filter.ageFrom')}
          labelHigh={t('filter.ageTo')}
          format={(n) => t('ad.ageYears', { n })}
        />
      </Section>

      <Section title={t('field.religion')} count={f.religion.length} open>
        {list('religion')}
      </Section>

      <Section title={t('field.district')} count={f.district.length} open>
        {list('district', { limit: 8, findable: true, keys: districts })}
      </Section>

      <Section title={t('filter.livingIn')} count={(f.livingIn ? 1 : 0) + f.country.length}>
        <Segmented
          label={t('filter.livingIn')}
          value={f.livingIn}
          onChange={(livingIn) => onChange({ livingIn, country: livingIn === 'lk' ? [] : f.country })}
          options={[
            { value: '', label: t('filter.anywhere') },
            { value: 'lk', label: t('filter.inLanka') },
            { value: 'abroad', label: t('filter.abroad') },
          ]}
        />
        {f.livingIn !== 'lk' && (
          <div className="mt-3">
            <p className="mb-1 px-1 text-sm text-ink-soft">{t('filter.pickCountries')}</p>
            {list('country', { limit: 6, keys: keysOf('country').filter((k) => k !== 'lk') })}
          </div>
        )}
      </Section>

      <Section title={t('field.height')} count={f.heightMin !== HEIGHT_MIN || f.heightMax !== HEIGHT_MAX ? 1 : 0}>
        <DualRange
          min={HEIGHT_MIN}
          max={HEIGHT_MAX}
          low={f.heightMin}
          high={f.heightMax}
          onChange={(heightMin, heightMax) => onChange({ heightMin, heightMax })}
          labelLow={t('filter.heightFrom')}
          labelHigh={t('filter.heightTo')}
          format={(n) => `${feetInches(n)} (${n} cm)`}
        />
      </Section>

      <Section title={t('field.maritalStatus')} count={f.marital.length}>
        {list('marital')}
      </Section>

      <Section title={t('field.education')} count={f.education.length}>
        {list('education')}
      </Section>

      <Section title={t('field.profession')} count={f.profession.length}>
        {list('profession', { limit: 8, findable: true })}
      </Section>

      <Section title={t('field.ethnicity')} count={f.ethnicity.length}>
        {list('ethnicity')}
      </Section>

      <Section title={t('field.motherTongue')} count={f.motherTongue.length}>
        {list('motherTongue')}
      </Section>

      <Section title={t('filter.horoscope')} count={(f.horoscope ? 1 : 0) + f.lagna.length}>
        <Segmented
          label={t('filter.horoscope')}
          value={f.horoscope}
          onChange={(horoscope) => onChange({ horoscope })}
          options={[
            { value: '', label: t('common.any') },
            { value: 'required', label: t('filter.horoRequired') },
            { value: 'notRequired', label: t('filter.horoNotRequired') },
          ]}
        />
        <p className="mt-3 mb-1 px-1 text-sm font-semibold">{t('field.lagna')}</p>
        {list('lagna', { limit: 6 })}
      </Section>

      <Section title={t('filter.lifestyle')} count={(f.diet ? 1 : 0) + (f.nonDrinker ? 1 : 0) + (f.nonSmoker ? 1 : 0)}>
        <label className="check text-[0.9375rem]">
          <input type="checkbox" checked={f.diet === 'veg'} onChange={(e) => onChange({ diet: e.target.checked ? 'veg' : '' })} />
          {t('filter.vegOnly')}
        </label>
        <label className="check text-[0.9375rem]">
          <input type="checkbox" checked={f.nonDrinker} onChange={(e) => onChange({ nonDrinker: e.target.checked })} />
          {t('filter.nonDrinker')}
        </label>
        <label className="check text-[0.9375rem]">
          <input type="checkbox" checked={f.nonSmoker} onChange={(e) => onChange({ nonSmoker: e.target.checked })} />
          {t('filter.nonSmoker')}
        </label>
      </Section>

      <Section title={t('field.postedBy')} count={f.postedBy.length}>
        {list('postedBy')}
      </Section>

      <Section title={t('filter.adType')} count={(f.verified ? 1 : 0) + (f.withPhoto ? 1 : 0)} open>
        <label className="check text-[0.9375rem]">
          <input type="checkbox" checked={f.verified} onChange={(e) => onChange({ verified: e.target.checked })} />
          {t('filter.verifiedOnly')}
        </label>
        <label className="check text-[0.9375rem]">
          <input type="checkbox" checked={f.withPhoto} onChange={(e) => onChange({ withPhoto: e.target.checked })} />
          {t('filter.withPhoto')}
        </label>
      </Section>
    </div>
  )
}
