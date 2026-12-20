import { Link } from 'react-router-dom'
import { Scale } from 'lucide-react'
import { useT } from '../i18n'
import { useProfilesByIds, useStore } from '../store/useStore'
import { AdCard } from '../components/AdCard'
import { EmptyState, PageHead } from '../components/ui'

export default function Shortlist() {
  const { t } = useT()
  const ids = useStore((s) => s.shortlist)
  const compareCount = useStore((s) => s.compare.length)
  const list = useProfilesByIds(ids)

  return (
    <>
      <PageHead title={t('shortlist.title')} lead={list.length ? t('shortlist.lead', { n: list.length }) : undefined}>
        {compareCount >= 2 && (
          <Link to="/compare" className="btn btn-primary">
            <Scale className="h-4 w-4" aria-hidden="true" />
            {t('compare.openN', { n: compareCount })}
          </Link>
        )}
      </PageHead>
      <div className="mx-auto max-w-6xl px-4 py-8">
        {list.length === 0 ? (
          <EmptyState title={t('shortlist.empty.title')} text={t('shortlist.empty.text')}>
            <Link to="/search" className="btn btn-primary">
              {t('nav.search')}
            </Link>
          </EmptyState>
        ) : (
          <>
            <p className="mb-5 text-ink-soft">{t('shortlist.tip')}</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((p) => (
                <AdCard key={p.id} p={p} />
              ))}
            </div>
          </>
        )}
      </div>
    </>
  )
}
