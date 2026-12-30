import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import type { Profile } from '../types'
import { useT } from '../i18n'
import { useProfilesByIds, useStore } from '../store/useStore'
import { adLocation, adTitle } from '../lib/adText'
import { ageOf, cn, heightLabel } from '../lib/utils'
import { Avatar, EmptyState, PageHead } from '../components/ui'

export default function Compare() {
  const { t, opt } = useT()
  const ids = useStore((s) => s.compare)
  const toggleCompare = useStore((s) => s.toggleCompare)
  const clear = useStore((s) => s.clearCompare)
  const list = useProfilesByIds(ids)

  const rows: [string, (p: Profile) => string][] = [
    [t('field.age'), (p) => t('ad.ageYears', { n: ageOf(p.dob) })],
    [t('field.height'), (p) => heightLabel(p.heightCm)],
    [t('field.religion'), (p) => opt('religion', p.religion)],
    [t('field.ethnicity'), (p) => opt('ethnicity', p.ethnicity)],
    [t('field.maritalStatus'), (p) => opt('maritalStatus', p.maritalStatus)],
    [t('compare.livesIn'), (p) => adLocation(p, opt)],
    [t('field.education'), (p) => opt('education', p.education)],
    [t('field.profession'), (p) => opt('profession', p.profession)],
    [t('field.motherTongue'), (p) => opt('motherTongue', p.motherTongue)],
    [t('field.diet'), (p) => opt('diet', p.diet)],
    [t('field.drinking'), (p) => opt('habit', p.drinking)],
    [t('field.smoking'), (p) => opt('habit', p.smoking)],
    [t('field.lagna'), (p) => opt('lagna', p.horoscope.lagna) || '–'],
    [t('field.horoMatch'), (p) => (p.horoscope.matchRequired ? t('filter.horoRequired') : t('filter.horoNotRequired'))],
    [t('field.siblings'), (p) => t('ad.siblings', { b: p.family.brothers, s: p.family.sisters })],
    [t('field.postedBy'), (p) => opt('postedBy', p.postedBy)],
    [t('compare.seeksAge'), (p) => `${p.partner.ageMin} – ${p.partner.ageMax}`],
  ]

  return (
    <>
      <PageHead title={t('compare.title')} lead={t('compare.lead')}>
        {list.length > 0 && (
          <button type="button" onClick={clear} className="btn btn-outline">
            {t('compare.clear')}
          </button>
        )}
      </PageHead>
      <div className="mx-auto max-w-6xl px-4 py-8">
        {list.length < 2 ? (
          <EmptyState title={t('compare.empty.title')} text={t('compare.empty.text')}>
            <Link to="/search" className="btn btn-primary">
              {t('nav.search')}
            </Link>
            <Link to="/shortlist" className="btn btn-outline">
              {t('nav.shortlist')}
            </Link>
          </EmptyState>
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[36rem] border-collapse text-left text-[0.9375rem]">
              <thead>
                <tr>
                  <td className="sticky left-0 z-10 w-36 border-b border-line bg-paper p-3 align-bottom text-sm text-ink-soft sm:w-44">{t('compare.diffNote')}</td>
                  {list.map((p) => (
                    <th key={p.id} scope="col" className="max-w-64 min-w-44 border-b border-l border-line border-l-line p-4 align-top font-normal [overflow-wrap:anywhere]">
                      <div className="flex items-start justify-between gap-2">
                        <Avatar p={p} />
                        <button type="button" onClick={() => toggleCompare(p.id)} aria-label={`${t('compare.remove')}: ${p.id}`} className="rounded-lg p-1.5 text-ink-soft hover:bg-gold-tint hover:text-ink">
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="mt-3 text-lg font-medium">{adTitle(p, opt)}</p>
                      <p className="text-sm text-ink-soft tabular-nums">
                        {t('ad.no')} {p.id}
                      </p>
                      <Link to={`/ad/${p.id}`} className="btn btn-primary btn-sm mt-3">
                        {t('compare.viewAd')}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, get]) => {
                  const values = list.map(get)
                  const differs = new Set(values).size > 1
                  return (
                    <tr key={label}>
                      <th scope="row" className={cn('sticky left-0 z-10 border-b border-line p-3 text-sm font-semibold', differs ? 'bg-gold-tint' : 'bg-paper')}>
                        {label}
                      </th>
                      {values.map((value, i) => (
                        <td key={list[i].id} className="max-w-64 border-b border-l border-line p-3 px-4 [overflow-wrap:anywhere]">
                          {value}
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}
