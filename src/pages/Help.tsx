import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { useT } from '../i18n'
import { PageHead } from '../components/ui'
import { photos } from '../photos'

const QUESTIONS = [1, 2, 3, 4, 9, 5, 6, 7, 8] as const
const TIPS = [1, 2, 3, 4, 5, 6] as const

export default function Help() {
  const { t } = useT()
  const { hash } = useLocation()

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])

  return (
    <>
      <PageHead title={t('help.title')} lead={t('help.lead')} photo={photos.banner.help} />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section aria-labelledby="faq">
          <h2 id="faq" className="display text-3xl">
            {t('help.faq')}
          </h2>
          <div className="card mt-4 px-5">
            {QUESTIONS.map((n) => (
              <details key={n} className="group border-b border-line last:border-b-0">
                <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-3 font-semibold">
                  {t(`help.q${n}`)}
                  <ChevronDown className="h-5 w-5 flex-none transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="max-w-[65ch] pb-4 text-ink-soft">{t(`help.a${n}`)}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="safety" aria-labelledby="safety-title" className="scroll-mt-24">
          <h2 id="safety-title" className="display text-3xl">
            {t('help.safety')}
          </h2>
          <ul className="mt-4 space-y-3">
            {TIPS.map((n) => (
              <li key={n} className="card border-l-4 border-l-wine p-4">
                <h3 className="font-semibold">{t(`safety.${n}.title`)}</h3>
                <p className="mt-1 text-[0.9375rem] text-ink-soft">{t(`safety.${n}.text`)}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="mx-auto max-w-6xl px-4">
        <div className="card flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
          <p className="display text-2xl">{t('help.more')}</p>
          <Link to="/contact" className="btn btn-primary">
            {t('footer.contact')}
          </Link>
        </div>
      </div>
    </>
  )
}
