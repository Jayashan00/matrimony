import { Link } from 'react-router-dom'
import { useT } from '../i18n'
import { EmptyState } from '../components/ui'

export default function NotFound() {
  const { t } = useT()
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <EmptyState title={t('notFound.title')} text={t('notFound.text')}>
        <Link to="/" className="btn btn-primary">
          {t('nav.home')}
        </Link>
        <Link to="/search" className="btn btn-outline">
          {t('nav.search')}
        </Link>
      </EmptyState>
    </div>
  )
}
