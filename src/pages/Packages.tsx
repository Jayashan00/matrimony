import { Link } from 'react-router-dom'
import { useT } from '../i18n'
import { useCurrentUser, useSettings } from '../store/useStore'
import { site } from '../site.config'
import { cn, formatRupees } from '../lib/utils'
import { LineIcon, type IconName } from '../components/LineIcon'
import { PageHead } from '../components/ui'
import { photos } from '../photos'

/** What things cost. Every amount comes from Admin > Settings, so the matchmaker can change it at any time. */
export default function Packages() {
  const { t } = useT()
  const settings = useSettings()
  const user = useCurrentUser()
  const { fees } = settings
  const rows: { icon: IconName; title: string; text: string; amount: number; highlight?: boolean }[] = [
    { icon: 'id-card', title: t('fees.join'), text: t('fees.joinText'), amount: 0 },
    { icon: 'memo', title: t('fees.post'), text: t('fees.postText', { n: settings.adDays }), amount: fees.post, highlight: true },
    { icon: 'call', title: t('fees.contact'), text: t('fees.contactText'), amount: fees.contact },
    { icon: 'picture', title: t('fees.photo'), text: t('fees.photoText'), amount: fees.photo },
  ]
  if (fees.success > 0) rows.push({ icon: 'ring', title: t('fees.success'), text: t('fees.successText'), amount: fees.success })

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageHead title={t('fees.title')} lead={t('fees.lead')} photo={photos.banner.fees} />
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {rows.map((row) => (
          <li key={row.title} className={cn('card flex flex-col p-6', row.highlight && 'card-featured')}>
            <LineIcon name={row.icon} className="h-16 w-16" />
            <h2 className="display mt-3 text-2xl">{row.title}</h2>
            <p className="display foil mt-1 text-4xl tabular-nums">{row.amount === 0 ? t('fees.free') : formatRupees(row.amount)}</p>
            <p className="mt-2 text-[0.9688rem] text-ink-soft">{row.text}</p>
          </li>
        ))}
      </ul>

      <section className="card mt-6 grid items-center gap-6 p-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:p-8">
        <LineIcon name="bank" className="mx-auto h-24 w-24" />
        <div>
          <h2 className="display text-3xl">{t('fees.howTitle')}</h2>
          <ol className="mt-3 grid list-decimal gap-1.5 pl-5">
            <li>{t('fees.how1')}</li>
            <li>{t('fees.how2')}</li>
            <li>{t('fees.how3')}</li>
          </ol>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to={user ? '/post' : '/sign-in?mode=register'} className="btn btn-primary px-8">
              {user ? t('nav.post') : t('join.cta')}
            </Link>
            <Link to="/help" className="btn btn-outline">
              {t('nav.help')}
            </Link>
          </div>
        </div>
      </section>
      {site.placeholderPrices && <p className="mt-4 text-sm text-ink-soft">{t('packages.note')}</p>}
    </div>
  )
}
