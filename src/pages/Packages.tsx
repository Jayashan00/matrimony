import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { useT } from '../i18n'
import { site } from '../site.config'
import { cn, formatRupees } from '../lib/utils'
import { PageHead } from '../components/ui'

export default function Packages() {
  const { t, lang } = useT()
  return (
    <>
      <PageHead title={t('packages.title')} lead={t('packages.lead')} />
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid gap-4 md:grid-cols-3">
          {site.plans.map((plan) => (
            <section key={plan.id} className={cn('card flex flex-col p-6', plan.highlight && 'border-2 border-line')}>
              <div className="flex items-center justify-between gap-2">
                <h2 className="display text-3xl">{plan.name[lang]}</h2>
                {plan.highlight && <span className="tag bg-gold text-ink">{t('packages.recommended')}</span>}
              </div>
              <p className="mt-4">
                <span className="display text-4xl tabular-nums">{plan.price === 0 ? t('packages.free') : formatRupees(plan.price)}</span>
              </p>
              <p className="text-ink-soft">{t('packages.days', { n: plan.days })}</p>
              <ul className="mt-5 flex-1 space-y-2.5 border-t border-line pt-5">
                {plan.features[lang].map((feature) => (
                  <li key={feature} className="flex gap-2.5 text-[0.9375rem]">
                    <Check className="mt-1 h-4 w-4 flex-none text-wine" aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link to="/post" className={cn('btn mt-6', plan.highlight ? 'btn-primary' : 'btn-outline')}>
                {t('packages.choose', { name: plan.name[lang] })}
              </Link>
            </section>
          ))}
        </div>
        {site.placeholderPrices && <p className="mt-5 text-sm text-ink-soft">{t('packages.note')}</p>}
      </div>
    </>
  )
}
