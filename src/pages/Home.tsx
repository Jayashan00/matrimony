import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Minus, Plus, Quote, Search } from 'lucide-react'
import type { Gender, Profile } from '../types'
import { useT } from '../i18n'
import { AGE_MAX, AGE_MIN, keysOf, type OptGroup } from '../data/options'
import { site } from '../site.config'
import { photos } from '../photos'
import { useCurrentUser, usePublicProfiles, useSettings, useStore } from '../store/useStore'
import { cn, range } from '../lib/utils'
import { AdCard } from '../components/AdCard'
import { LineIcon, type IconName } from '../components/LineIcon'
import { Photo } from '../components/Photo'
import { SectionHead } from '../components/ui'
import { WeddingCard } from '../components/WeddingCard'

/** The search bar that sits on the first photograph */
function QuickSearch() {
  const { t, opt } = useT()
  const navigate = useNavigate()
  const user = useCurrentUser()
  const [gender, setGender] = useState<Gender>(user?.gender === 'female' ? 'male' : 'female')
  const [from, setFrom] = useState('22')
  const [to, setTo] = useState('32')
  const [tongue, setTongue] = useState('')
  const [religion, setReligion] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const sp = new URLSearchParams({ g: gender, amin: String(Math.min(+from, +to)), amax: String(Math.max(+from, +to)) })
    if (tongue) sp.set('mt', tongue)
    if (religion) sp.set('rel', religion)
    navigate(`/search?${sp}`)
  }
  const label = 'block text-left text-[0.8125rem] font-medium text-white/90'
  const select = 'mt-1 block h-11 w-full min-w-0 cursor-pointer truncate rounded-md border-0 bg-white px-3 text-base font-medium text-ink focus:outline-2 focus:outline-offset-2 focus:outline-white'
  const ages = range(AGE_MIN, AGE_MAX)

  return (
    <form onSubmit={submit} className="mx-auto grid max-w-5xl grid-cols-2 items-end gap-3 rounded-xl bg-[rgba(20,24,33,0.72)] p-3.5 backdrop-blur-sm sm:p-5 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto]">
      <label className="min-w-0">
        <span className={label}>{t('quick.lookingFor')}</span>
        <select className={select} value={gender} onChange={(e) => setGender(e.target.value as Gender)}>
          <option value="female">{t('quick.bride')}</option>
          <option value="male">{t('quick.groom')}</option>
        </select>
      </label>
      <div className="min-w-0">
        <span className={label}>{t('field.age')}</span>
        <span className="flex items-center gap-2">
          <select className={cn(select, '!px-2')} aria-label={t('quick.ageFrom')} value={from} onChange={(e) => setFrom(e.target.value)}>
            {ages.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
          <span className="mt-1 flex-none text-sm text-white/90">{t('quick.to')}</span>
          <select className={cn(select, '!px-2')} aria-label={t('quick.ageTo')} value={to} onChange={(e) => setTo(e.target.value)}>
            {ages.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </span>
      </div>
      <label className="min-w-0">
        <span className={label}>{t('field.motherTongue')}</span>
        <select className={select} value={tongue} onChange={(e) => setTongue(e.target.value)}>
          <option value="">{t('common.any')}</option>
          {keysOf('motherTongue').map((k) => (
            <option key={k} value={k}>
              {opt('motherTongue', k)}
            </option>
          ))}
        </select>
      </label>
      <label className="min-w-0">
        <span className={label}>{t('field.religion')}</span>
        <select className={select} value={religion} onChange={(e) => setReligion(e.target.value)}>
          <option value="">{t('common.any')}</option>
          {keysOf('religion').map((k) => (
            <option key={k} value={k}>
              {opt('religion', k)}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className="btn btn-gold col-span-2 !min-h-11 px-7 text-base lg:col-span-1">
        <Search className="h-5 w-5" aria-hidden="true" />
        {t('quick.submit')}
      </button>
    </form>
  )
}

/** The card on the photo wall: three boxes, then on to the full join form with them filled in */
function RegisterCard() {
  const { t } = useT()
  const navigate = useNavigate()
  const [gender, setGender] = useState<Gender | ''>('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const sp = new URLSearchParams({ mode: 'register' })
    if (gender) sp.set('g', gender)
    if (name.trim()) sp.set('name', name.trim())
    if (phone.trim()) sp.set('phone', phone.trim())
    navigate(`/sign-in?${sp}`)
  }

  return (
    <form onSubmit={submit} className="w-full max-w-md justify-self-center overflow-hidden rounded-2xl bg-paper shadow-[var(--shadow-lift)] lg:justify-self-end" data-register-card>
      <div className="bg-wine px-6 py-4 text-center text-white">
        <h3 className="display text-[1.375rem]">{t('reg.title')}</h3>
        <p className="text-[0.9375rem] text-white/90">{t('reg.sub')}</p>
      </div>
      <div className="grid gap-4 p-5 sm:p-6">
        <fieldset>
          <legend className="text-[0.9375rem] font-medium">{t('join.who')}</legend>
          <div className="mt-1.5 grid grid-cols-2 gap-2.5">
            {(
              [
                ['female', t('join.bride')],
                ['male', t('join.groom')],
              ] as const
            ).map(([value, text]) => (
              <button
                key={value}
                type="button"
                aria-pressed={gender === value}
                onClick={() => setGender(value)}
                className={cn('min-h-11 rounded-lg border px-3 py-2 font-medium transition-colors', gender === value ? 'border-wine bg-wine-tint text-wine-deep' : 'border-[#cfd4da] hover:border-ink')}
              >
                {text}
              </button>
            ))}
          </div>
        </fieldset>
        <label>
          <span className="text-[0.9375rem] font-medium">{t('join.name')}</span>
          <input className="input mt-1.5" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={60} />
        </label>
        <label>
          <span className="text-[0.9375rem] font-medium">{t('reg.mobile')}</span>
          <input className="input mt-1.5" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="07X XXX XXXX" maxLength={16} />
        </label>
        <button type="submit" className="btn btn-gold !min-h-12 text-base">
          {t('join.cta')}
        </button>
      </div>
    </form>
  )
}

const EXPLORE: { key: string; label: 'field.religion' | 'field.district' | 'field.motherTongue' | 'field.profession' | 'home.abroad'; group: OptGroup; param: string; pick: (p: Profile) => string | null }[] = [
  { key: 'religion', label: 'field.religion', group: 'religion', param: 'rel', pick: (p) => p.religion },
  { key: 'district', label: 'field.district', group: 'district', param: 'dist', pick: (p) => p.district },
  { key: 'tongue', label: 'field.motherTongue', group: 'motherTongue', param: 'mt', pick: (p) => p.motherTongue },
  { key: 'profession', label: 'field.profession', group: 'profession', param: 'job', pick: (p) => p.profession },
  { key: 'abroad', label: 'home.abroad', group: 'country', param: 'ctry', pick: (p) => (p.country === 'lk' ? null : p.country) },
]

export default function Home() {
  const { t, opt, brand } = useT()
  const all = usePublicProfiles()
  const user = useCurrentUser()
  const settings = useSettings()
  const hasStories = useStore((st) => st.stories.length > 0)
  const [tab, setTab] = useState<Gender>(user?.gender === 'female' ? 'male' : 'female')
  const [explore, setExplore] = useState(EXPLORE[0].key)
  const ownHero = settings.photos.hero || site.photos.hero
  const promisePhoto = settings.photos.about || site.photos.about || photos.promise

  const newest = useMemo(() => [...all].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [all])
  const latest = newest.filter((p) => p.gender === tab).slice(0, 8)
  const exploreNow = EXPLORE.find((x) => x.key === explore) ?? EXPLORE[0]
  const exploreRows = useMemo(() => {
    const m = new Map<string, number>()
    for (const p of all) {
      const k = exploreNow.pick(p)
      if (k) m.set(k, (m.get(k) ?? 0) + 1)
    }
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 18)
  }, [all, exploreNow])

  const why: IconName[] = ['globe', 'shield', 'star', 'busts']
  const steps: IconName[] = ['id-card', 'search', 'speech']
  const tabBtn = (on: boolean) => cn('-mb-px min-h-12 border-b-[3px] px-1 text-[1.0625rem] font-semibold transition-colors sm:px-6', on ? 'border-wine text-wine' : 'border-transparent text-ink hover:text-wine')

  return (
    <>
      {/* ---------- first screen: photographs, headline, search ---------- */}
      <section className="relative isolate overflow-hidden bg-[#272c38] text-white">
        {ownHero ? (
          <Photo src={ownHero} eager className="!absolute inset-0 -z-20 !bg-none" imgClassName="object-[50%_25%]" />
        ) : (
          <div className="absolute inset-0 -z-20 grid sm:grid-cols-3" aria-hidden="true">
            {photos.hero.map((src, i) => (
              <Photo key={src} src={src} eager className={cn('h-full !bg-none', i !== 1 && 'max-sm:hidden')} imgClassName="object-[50%_22%]" />
            ))}
          </div>
        )}
        <span className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(20,24,33,0.12)_0%,rgba(20,24,33,0.3)_36%,rgba(20,24,33,0.86)_78%,rgba(20,24,33,0.94)_100%)]" aria-hidden="true" />
        <div className="mx-auto max-w-6xl px-4 pt-[clamp(11rem,30vw,19rem)] pb-7 text-center">
          <h1 className="display hero-title [text-shadow:0_2px_18px_rgba(0,0,0,0.5)]">{t('home.title')}</h1>
          <p className="mx-auto mt-3 max-w-2xl text-lg text-white/95 [text-shadow:0_1px_10px_rgba(0,0,0,0.5)] sm:text-xl">{t('home.lead')}</p>
          <div className="mt-7">
            <QuickSearch />
          </div>
        </div>
        <ul className="flex flex-wrap items-center justify-center gap-x-0 gap-y-1 bg-black/45 px-4 py-3.5 text-[0.9375rem] font-medium">
          {[`${all.length} ${t('stat.ads')}`, t('why.2.title'), t('why.1.title')].map((text, i) => (
            <li key={text} className={cn('px-5', i > 0 && 'sm:border-l sm:border-white/35')}>
              {text}
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- what families get ---------- */}
      <section className="bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:py-16">
          <SectionHead title={t('why.title')} lead={t('why.lead')} />
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {([1, 2, 3, 4] as const).map((n) => (
              <li key={n} className="rounded-xl border border-line p-5">
                <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-gold-tint">
                  <LineIcon name={why[n - 1]} bare className="h-7 w-7" />
                </span>
                <h3 className="mt-4 text-lg leading-snug font-bold">{t(`why.${n}.title`)}</h3>
                <p className="mt-1.5 text-[0.9375rem] text-ink-soft">{t(`why.${n}.text`)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-5 rounded-xl border border-gold-light bg-gold-tint p-6 sm:p-8">
            <span className="flex h-16 w-16 flex-none items-center justify-center rounded-xl bg-paper">
              <LineIcon name="office" bare className="h-8 w-8" />
            </span>
            <div className="min-w-0 flex-1 basis-72">
              <h3 className="display text-2xl">{t('home.office.title')}</h3>
              <p className="mt-1.5 max-w-2xl text-ink-soft">{t('home.office.text')}</p>
            </div>
            <Link to="/contact" className="btn btn-gold px-7">
              {t('home.office.cta')}
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- our promise ---------- */}
      <section className="overflow-hidden" style={{ background: 'radial-gradient(30rem 20rem at 14% 8%, rgba(255,255,255,0.85), transparent 70%), radial-gradient(24rem 18rem at 58% 92%, rgba(255,255,255,0.7), transparent 70%), #f2e7df' }}>
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:pt-0">
          <blockquote className="lg:py-20">
            <Quote className="h-14 w-14 fill-current text-ink/15" strokeWidth={0} aria-hidden="true" />
            <p className="display mt-5 text-[1.5rem] sm:text-[2rem]">{t('home.promise')}</p>
            <footer className="mt-5 text-ink-soft">- {t('home.promiseBy', { brand })}</footer>
          </blockquote>
          <Photo src={promisePhoto} className="aspect-[9/10] w-full max-w-md justify-self-center rounded-t-2xl lg:self-end" imgClassName="object-[50%_20%]" />
        </div>
      </section>

      {/* ---------- how it works ---------- */}
      <section className="bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:py-16">
          <SectionHead align="center" title={t('home.how')} />
          <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
            {steps.map((name, i) => {
              const n = (i + 1) as 1 | 2 | 3
              return (
                <li key={name} className="text-center">
                  <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-wine-tint">
                    <LineIcon name={name} bare className="h-10 w-10 !text-wine" />
                  </span>
                  <h3 className="mt-5 text-xl font-bold">
                    <span className="text-wine tabular-nums">{n}.</span> {t(`home.step${n}.title`)}
                  </h3>
                  <p className="mx-auto mt-2 max-w-xs text-ink-soft">{t(`home.step${n}.text`)}</p>
                </li>
              )
            })}
          </ol>
        </div>
      </section>

      {/* ---------- newest proposals ---------- */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:py-16">
        <SectionHead title={t('home.newest')} lead={t('home.newestLead')} />
        <div className="mt-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-line">
          <div className="flex gap-6" role="group" aria-label={t('home.newest')}>
            <button type="button" aria-pressed={tab === 'female'} onClick={() => setTab('female')} className={tabBtn(tab === 'female')} data-tab="female">
              {t('tab.brides')}
            </button>
            <button type="button" aria-pressed={tab === 'male'} onClick={() => setTab('male')} className={tabBtn(tab === 'male')} data-tab="male">
              {t('tab.grooms')}
            </button>
          </div>
          <Link to={`/search?g=${tab}`} className="link mb-3">
            {t('home.seeAll', { n: all.length })}
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {latest.map((p, i) => (
            <AdCard key={p.id} p={p} className={cn(i >= 4 && 'max-sm:hidden')} />
          ))}
        </div>
      </section>

      {/* ---------- the wedding card ---------- */}
      {hasStories && (
        <section id="married" className="scroll-mt-20 bg-paper">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:py-16">
            <SectionHead align="center" title={t('card.blessing')} lead={t('card.lead')} />
            <div className="mt-10">
              <WeddingCard />
            </div>
          </div>
        </section>
      )}

      {/* ---------- join: a card on a wall of photographs ---------- */}
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-x-0 top-56 bottom-0 -z-10 grid grid-cols-3 gap-3 px-3 [mask-image:linear-gradient(180deg,transparent,black_30%)] sm:grid-cols-4 lg:top-44 lg:grid-cols-6" aria-hidden="true">
          {photos.wall.map((src, i) => (
            <Photo key={src} src={src} className={cn('aspect-[11/14] rounded-xl', i % 2 === 1 && 'translate-y-10', i >= 9 && 'max-sm:hidden', i >= 8 && 'sm:max-lg:hidden')} imgClassName="object-[50%_20%]" />
          ))}
        </div>
        <div className="mx-auto grid max-w-6xl gap-9 px-4 pt-14 pb-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:pb-44">
          <div>
            <h2 className="display text-[1.75rem] sm:text-4xl">{user ? t('home.cta.title') : t('reg.headline')}</h2>
            <p className="mt-3 max-w-xl text-lg text-ink-soft">{user ? t('home.cta.text') : t('reg.lead')}</p>
            {user && (
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/post" className="btn btn-primary px-8">
                  {t('nav.post')}
                </Link>
                <Link to="/packages" className="btn btn-outline px-8">
                  {t('home.cta.packages')}
                </Link>
              </div>
            )}
          </div>
          {!user && <RegisterCard />}
          {user && <span className="hidden min-h-80 lg:block" aria-hidden="true" />}
        </div>
      </section>

      {/* ---------- questions ---------- */}
      <section className="bg-paper">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:py-16">
          <SectionHead title={t('help.faq')} />
          <div className="mt-7 grid gap-3">
            {([1, 2, 3, 5] as const).map((n, i) => (
              <details key={n} className="group rounded-xl border border-line open:shadow-[var(--shadow-soft)]">
                <summary className="flex min-h-[4.25rem] list-none items-center gap-4 px-5 py-3 text-[1.0625rem] font-semibold sm:text-lg">
                  <span className="flex-none font-normal text-ink-soft tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                  <span className="min-w-0 flex-1">{t(`help.q${n}`)}</span>
                  <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full border border-ink">
                    <Plus className="h-4 w-4 group-open:hidden" aria-hidden="true" />
                    <Minus className="hidden h-4 w-4 group-open:block" aria-hidden="true" />
                  </span>
                </summary>
                <p className="mx-5 max-w-[68ch] border-t border-line py-4 text-ink-soft">{t(`help.a${n}`)}</p>
              </details>
            ))}
          </div>
          <p className="mt-6">
            <Link to="/help" className="link">
              {t('home.faqAll')}
            </Link>
          </p>
        </div>
      </section>

      {/* ---------- explore by ---------- */}
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:pt-16">
        <div className="card p-5 sm:p-7">
          <h2 className="display text-2xl sm:text-[1.75rem]">{t('home.index')}</h2>
          <div className="mt-4 flex gap-x-6 gap-y-1 overflow-x-auto border-b border-line" role="group" aria-label={t('home.index')}>
            {EXPLORE.map((x) => (
              <button key={x.key} type="button" aria-pressed={explore === x.key} onClick={() => setExplore(x.key)} className={cn(tabBtn(explore === x.key), '!px-1 !text-base whitespace-nowrap')}>
                {t(x.label)}
              </button>
            ))}
          </div>
          <ul className="mt-5 flex flex-wrap gap-2.5">
            {exploreRows.map(([key, n]) => (
              <li key={key}>
                <Link to={`/search?${exploreNow.param}=${key}`} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-line bg-paper px-3.5 py-1.5 text-[0.9375rem] transition-colors hover:border-gold hover:bg-gold-tint">
                  {opt(exploreNow.group, key)}
                  <span className="text-sm text-ink-soft tabular-nums">{n}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
