import { Link } from 'react-router-dom'
import { useT } from '../i18n'
import { usePublicProfiles } from '../store/useStore'
import { PageHead } from '../components/ui'
import { photos } from '../photos'

export default function About() {
  const { t, brand } = useT()
  const count = usePublicProfiles().length
  const facts: [string, string][] = [
    ['3', t('about.fact.languages')],
    ['25', t('about.fact.districts')],
    [String(count), t('about.fact.ads')],
  ]
  return (
    <>
      <PageHead title={t('about.title', { brand })} lead={t('about.lead')} photo={photos.banner.about} />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="max-w-[65ch] space-y-5 text-[1.0625rem]">
          <p>{t('about.p1', { brand })}</p>
          <p>{t('about.p2')}</p>
          <p>{t('about.p3')}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/search" className="btn btn-primary">
              {t('nav.search')}
            </Link>
            <Link to="/post" className="btn btn-outline">
              {t('nav.post')}
            </Link>
          </div>
        </div>
        <dl className="card self-start">
          {facts.map(([value, label]) => (
            <div key={label} className="flex items-baseline gap-4 border-b border-line px-5 py-4 last:border-b-0">
              <dd className="display w-20 text-5xl text-wine tabular-nums">{value}</dd>
              <dt className="text-ink-soft">{label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </>
  )
}
