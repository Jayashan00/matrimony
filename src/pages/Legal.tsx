import { useT, type TKey } from '../i18n'
import { site } from '../site.config'
import { PageHead } from '../components/ui'

const SECTIONS = [1, 2, 3, 4, 5] as const

export default function Legal({ kind }: { kind: 'terms' | 'privacy' }) {
  const { t, brand } = useT()
  return (
    <>
      <PageHead title={t(`${kind}.title`)} />
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="card max-w-3xl p-5 sm:p-8">
          {site.legalIsTemplate && <p className="mb-6 rounded-xl bg-gold-tint p-3.5 text-[0.9375rem]">{t('legal.template')}</p>}
          {SECTIONS.map((n) => (
            <section key={n} className="mb-6 last:mb-0">
              <h2 className="display text-2xl">{t(`${kind}.${n}.title` as TKey)}</h2>
              <p className="mt-2 max-w-[65ch] text-ink-soft">{t(`${kind}.${n}.text` as TKey, { brand })}</p>
            </section>
          ))}
        </div>
      </div>
    </>
  )
}
