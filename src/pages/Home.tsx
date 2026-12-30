import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronDown, Search } from 'lucide-react'
import type { Gender, Profile } from '../types'
import { useT } from '../i18n'
import { AGE_MAX, AGE_MIN, keysOf, type OptGroup } from '../data/options'
import { useCurrentUser, usePublicProfiles, useSettings, useStore } from '../store/useStore'
import { cn, formatDate, range } from '../lib/utils'
import { AdCard } from '../components/AdCard'
import { Flourish, Mandala } from '../components/art'
import { I3d, type I3dName } from '../components/I3d'
import { AutoRow, CountUp, Petals, Reveal } from '../components/motion'
import { SectionHead } from '../components/ui'
import { StoryFace, storyNames, WeddingCard } from '../components/WeddingCard'

/** The search bar that sits across the bottom of the first screen */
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
  const field = 'block min-w-0 px-4 py-2.5 transition-colors focus-within:bg-gold-tint lg:px-5'
  const label = 'block text-[0.8125rem] font-medium text-ink-soft'
  const select = 'mt-0.5 block w-full cursor-pointer appearance-none truncate bg-transparent pr-2 text-[1.0625rem] font-semibold text-ink focus:outline-none'
  const ages = range(AGE_MIN, AGE_MAX)
  const narrow = select.replace('block w-full', 'block w-[2.3rem] flex-none').replace('pr-2', 'pr-0')

  return (
    <form onSubmit={submit} className="card relative z-10 grid grid-cols-2 items-stretch overflow-hidden !rounded-[1.75rem] lg:grid-cols-[repeat(4,1fr)_auto]">
      <label className={cn(field, 'border-r border-b border-line lg:border-b-0')}>
        <span className={label}>{t('quick.lookingFor')}</span>
        <select className={select} value={gender} onChange={(e) => setGender(e.target.value as Gender)}>
          <option value="female">{t('quick.bride')}</option>
          <option value="male">{t('quick.groom')}</option>
        </select>
      </label>
      <div className={cn(field, 'border-b border-line lg:border-r lg:border-b-0')}>
        <span className={label}>{t('field.age')}</span>
        <span className="flex items-center gap-1.5">
          <select className={narrow} aria-label={t('quick.ageFrom')} value={from} onChange={(e) => setFrom(e.target.value)}>
            {ages.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
          <span className="text-ink-soft">{t('quick.to')}</span>
          <select className={narrow} aria-label={t('quick.ageTo')} value={to} onChange={(e) => setTo(e.target.value)}>
            {ages.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </span>
      </div>
      <label className={cn(field, 'border-r border-line')}>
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
      <label className={cn(field, 'border-line lg:border-r')}>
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
      <button type="submit" className="btn btn-gold col-span-2 m-2 !min-h-14 px-7 text-base lg:col-span-1">
        <Search className="h-5 w-5" aria-hidden="true" />
        {t('quick.submit')}
      </button>
    </form>
  )
}

/** A small card that floats beside the arch and steps through the married couples */
function CoupleChip() {
  const { t, lang } = useT()
  const stories = useStore((st) => st.stories)
  const [i, setI] = useState(0)
  const count = stories.length
  useEffect(() => {
    if (count < 2) return
    const timer = window.setInterval(() => setI((n) => (n + 1) % count), 4200)
    return () => window.clearInterval(timer)
  }, [count])
  if (!count) return null
  const s = stories[i % count]
  return (
    <a href="#married" className="anim-float absolute -right-1 -bottom-14 z-10 block w-36 rounded-[1.6rem] border border-gold-light bg-paper/95 p-2.5 text-center shadow-[var(--shadow-lift)] backdrop-blur-sm sm:top-6 sm:-right-8 sm:bottom-auto sm:w-44 sm:p-3">
      <span key={s.id} className="anim-fade block">
        <StoryFace story={s} className="mx-auto h-16 w-16" />
        <span className="mt-2 block text-[0.8125rem] leading-snug font-medium text-ink-soft">{t('home.recent')}</span>
        <span className="display block text-lg !leading-tight">{storyNames(s, lang).join(' · ')}</span>
        <span className="display foil block text-xl">{formatDate(s.date, lang).replace(/\s?\d{4}\s?/, ' ').trim()}</span>
        {s.sample && <span className="tag mt-1 bg-gold-tint text-[0.6875rem] text-ink-soft">{t('card.sample')}</span>}
      </span>
    </a>
  )
}

/** The arch holds a photo the office uploaded. Until there is one, it holds a small 3D scene. */
function PhotoArch({ src, scene, className }: { src?: string; scene: 'couple' | 'blessing'; className?: string }) {
  const [failed, setFailed] = useState(false)
  return (
    <div className={cn('arch-ring aspect-[4/5]', className)}>
      {src && !failed ? (
        <img src={src} alt="" onError={() => setFailed(true)} className="arch h-full w-full object-cover" />
      ) : (
        <div className="arch relative h-full w-full overflow-hidden bg-[radial-gradient(120%_90%_at_50%_10%,#fffaf0,#f3e3bd_70%,#e9d29c)]">
          <Mandala className="anim-spin-slow absolute top-[-8%] left-1/2 w-[120%] -translate-x-1/2 text-gold opacity-30" />
          {scene === 'couple' ? (
            <>
              <I3d name="bride" className="absolute bottom-[12%] left-[7%] w-[50%]" />
              <I3d name="groom" className="absolute right-[7%] bottom-[12%] w-[50%]" />
              <I3d name="two-hearts" float className="absolute top-[20%] left-1/2 w-[20%] -translate-x-1/2" />
              <I3d name="diya" className="anim-flicker absolute bottom-[6%] left-[6%] w-[17%]" />
              <I3d name="bouquet" className="absolute right-[5%] bottom-[5%] w-[20%]" />
            </>
          ) : (
            <>
              <I3d name="wedding" className="absolute bottom-[20%] left-1/2 w-[62%] -translate-x-1/2" />
              <I3d name="hibiscus" float className="absolute top-[18%] left-[12%] w-[18%]" />
              <I3d name="dove" float className="absolute top-[14%] right-[10%] w-[24%] [animation-delay:-2s]" />
              <I3d name="lotus" className="absolute bottom-[7%] left-[10%] w-[20%]" />
              <I3d name="ring" className="absolute right-[10%] bottom-[8%] w-[18%]" />
            </>
          )}
          <span className="absolute inset-x-0 bottom-0 h-[14%] bg-gradient-to-t from-[#d9bd7a]/70 to-transparent" aria-hidden="true" />
        </div>
      )}
    </div>
  )
}

function Chips({ title, group, param, counts, limit = 8 }: { title: string; group: OptGroup; param: string; counts: Map<string, number>; limit?: number }) {
  const { opt } = useT()
  const rows = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit)
  return (
    <div>
      <h3 className="display text-2xl text-wine">{title}</h3>
      <ul className="mt-3 flex flex-wrap gap-2">
        {rows.map(([key, n]) => (
          <li key={key}>
            <Link to={`/search?${param}=${key}`} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-paper py-1 pr-1.5 pl-4 text-[0.9375rem] font-medium transition-all hover:-translate-y-0.5 hover:border-gold hover:shadow-[var(--shadow-soft)]">
              {opt(group, key)}
              <span className="tag bg-gold-tint text-gold-deep tabular-nums">{n}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Home() {
  const { t } = useT()
  const all = usePublicProfiles()
  const user = useCurrentUser()
  const settings = useSettings()
  const hasStories = useStore((st) => st.stories.length > 0)
  const browse = user?.gender ? `/search?g=${user.gender === 'female' ? 'male' : 'female'}` : '/search'

  const data = useMemo(() => {
    const newest = [...all].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    const tally = (pick: (p: Profile) => string | null) => {
      const m = new Map<string, number>()
      for (const p of all) {
        const k = pick(p)
        if (k) m.set(k, (m.get(k) ?? 0) + 1)
      }
      return m
    }
    const byCountry = tally((p) => (p.country === 'lk' ? null : p.country))
    const byDistrict = tally((p) => p.district)
    return { newest, byReligion: tally((p) => p.religion), byDistrict, byCountry, byProfession: tally((p) => p.profession) }
  }, [all])

  const stats: [number, string][] = [
    [all.length, t('stat.ads')],
    [data.byDistrict.size, t('stat.districts')],
    [data.byCountry.size, t('stat.countries')],
    [3, t('stat.languages')],
  ]
  const why: I3dName[] = ['speech', 'locked-key', 'star', 'house']
  const steps: I3dName[] = ['id-card', 'search', 'love-letter']

  return (
    <>
      {/* ---------- first screen ---------- */}
      <section className="relative -mt-[4.5rem] overflow-hidden pt-[4.5rem]">
        <Petals />
        <Flourish className="pointer-events-none absolute top-24 left-2 hidden h-36 w-36 text-gold opacity-50 xl:block" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pt-8 pb-8 sm:gap-12 sm:pt-10 lg:grid-cols-[1.08fr_0.92fr] lg:pt-14">
          <div>
            <p className="script page-in text-[2rem] text-gold-deep sm:text-[2.4rem]">{t('card.blessing')}</p>
            <h1 className="display hero-title foil foil-live mt-1">{t('home.title')}</h1>
            <p className="mt-5 max-w-xl text-lg text-ink-soft sm:text-xl">{t('home.lead')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={user ? browse : '/sign-in?mode=register'} className="btn btn-primary px-8">
                {user ? t('nav.search') : t('join.cta')}
              </Link>
              <Link to={user ? '/post' : '/search'} className="btn btn-outline px-8">
                {user ? t('nav.post') : t('nav.search')}
              </Link>
            </div>
            <ul className="mt-9 hidden flex-wrap gap-x-7 gap-y-3 text-[0.9375rem] font-medium sm:flex">
              {why.slice(0, 3).map((name, i) => (
                <li key={name} className="flex items-center gap-2.5">
                  <I3d name={name} className="h-9 w-9 flex-none" />
                  {t(`why.${(i + 1) as 1 | 2 | 3}.title`)}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto mb-12 w-full max-w-[19rem] sm:mb-0 sm:max-w-[24rem] lg:max-w-[26rem]">
            <Mandala className="anim-spin-slow pointer-events-none absolute -inset-12 text-gold opacity-40" />
            <PhotoArch src={settings.photos.hero} scene="couple" className="anim-float-slow relative" />
            <CoupleChip />
            <span className="anim-float absolute -bottom-3 -left-3 flex h-20 w-20 items-center justify-center rounded-full border border-gold-light bg-paper shadow-[var(--shadow-lift)] [animation-delay:-3s] sm:-left-8">
              <I3d name="ring" className="w-12" />
            </span>
          </div>
        </div>

        <div className="relative mx-auto max-w-6xl px-4 pt-6 pb-4">
          <QuickSearch />
          <p className="mt-3 text-center">
            <Link to="/search" className="link text-[0.9375rem]">
              {t('quick.more')}
            </Link>
          </p>
        </div>
      </section>

      {/* ---------- live numbers ---------- */}
      <section className="mx-auto max-w-6xl px-4 pt-10">
        <dl className="grid grid-cols-2 gap-y-8 md:grid-cols-4">
          {stats.map(([value, label], i) => (
            <Reveal key={label} delay={i * 110} className={cn('px-4 text-center', i > 0 && 'md:border-l md:border-line', i % 2 === 1 && 'border-l border-line')}>
              <dd className="display foil text-5xl sm:text-6xl">
                <CountUp value={value} />
              </dd>
              <dt className="mt-1 text-ink-soft">{label}</dt>
            </Reveal>
          ))}
        </dl>
      </section>

      {/* ---------- the wedding card ---------- */}
      {hasStories && (
        <section id="married" className="relative mt-20 scroll-mt-24 overflow-hidden border-y border-line bg-[linear-gradient(180deg,#f8efda,#fbf6ec)] py-16 sm:py-20">
          <Flourish className="pointer-events-none absolute top-4 left-4 h-28 w-28 text-gold opacity-60 sm:h-40 sm:w-40" />
          <Flourish className="pointer-events-none absolute top-4 right-4 h-28 w-28 rotate-90 text-gold opacity-60 sm:h-40 sm:w-40" />
          <Flourish className="pointer-events-none absolute bottom-4 left-4 hidden h-40 w-40 -rotate-90 text-gold opacity-60 sm:block" />
          <Flourish className="pointer-events-none absolute right-4 bottom-4 hidden h-40 w-40 rotate-180 text-gold opacity-60 sm:block" />
          <div className="relative mx-auto max-w-6xl px-4">
            <Reveal>
              <SectionHead title={t('card.blessing')} lead={t('card.lead')} />
            </Reveal>
            <div className="mt-12">
              <WeddingCard />
            </div>
          </div>
        </section>
      )}

      {/* ---------- why families use it ---------- */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-20 lg:grid-cols-[0.85fr_1.15fr]">
        <Reveal from="left" className="relative mx-auto w-full max-w-[22rem]">
          <Mandala className="pointer-events-none absolute -inset-10 text-gold opacity-30" />
          <PhotoArch src={settings.photos.about} scene="blessing" className="relative" />
          <I3d name="diya" float className="absolute -top-4 -right-4 h-20 w-20" />
        </Reveal>
        <div>
          <Reveal>
            <h2 className="display foil text-4xl sm:text-5xl">{t('why.title')}</h2>
            <p className="mt-3 max-w-xl text-lg text-ink-soft">{t('why.lead')}</p>
          </Reveal>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {why.map((name, i) => {
              const n = (i + 1) as 1 | 2 | 3 | 4
              return (
                <Reveal as="li" key={name} delay={i * 110} className="card lift p-5">
                  <I3d name={name} className="h-14 w-14" />
                  <h3 className="display mt-3 text-2xl">{t(`why.${n}.title`)}</h3>
                  <p className="mt-1.5 text-[0.9688rem] text-ink-soft">{t(`why.${n}.text`)}</p>
                </Reveal>
              )
            })}
          </ul>
        </div>
      </section>

      {/* ---------- newest proposals ---------- */}
      <section className="pt-20">
        <Reveal className="px-4">
          <SectionHead title={t('home.newest')} lead={t('home.newestLead')} />
        </Reveal>
        <div className="mx-auto mt-8 max-w-[90rem]">
          <AutoRow label={t('home.newest')} prevLabel={t('home.rowPrev')} nextLabel={t('home.rowNext')}>
            {data.newest.slice(0, 14).map((p) => (
              <AdCard key={p.id} p={p} className="w-[17.5rem] flex-none" />
            ))}
          </AutoRow>
        </div>
        <p className="mt-6 text-center">
          <Link to="/search" className="btn btn-primary px-8">
            {t('home.seeAll', { n: all.length })}
          </Link>
        </p>
      </section>

      {/* ---------- how it works ---------- */}
      <section className="mx-auto max-w-6xl px-4 pt-20">
        <Reveal>
          <SectionHead title={t('home.how')} />
        </Reveal>
        <ol className="relative mt-10 grid gap-6 md:grid-cols-3">
          <span className="pointer-events-none absolute top-12 right-[16%] left-[16%] hidden border-t-2 border-dashed border-gold-light md:block" aria-hidden="true" />
          {steps.map((name, i) => {
            const n = (i + 1) as 1 | 2 | 3
            return (
              <Reveal as="li" key={name} delay={i * 140} className="relative text-center">
                <span className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-paper to-gold-tint shadow-[var(--shadow-lift)] ring-1 ring-gold-light">
                  <I3d name={name} className="h-16 w-16" />
                  <span className="display absolute -top-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full bg-wine text-xl !leading-none text-paper" aria-hidden="true">
                    {n}
                  </span>
                </span>
                <h3 className="display mt-4 text-3xl">{t(`home.step${n}.title`)}</h3>
                <p className="mx-auto mt-2 max-w-xs text-ink-soft">{t(`home.step${n}.text`)}</p>
              </Reveal>
            )
          })}
        </ol>
        <p className="mt-10 text-center">
          <Link to={user ? browse : '/sign-in?mode=register'} className="btn btn-gold px-10">
            {t('home.findMatch')}
          </Link>
        </p>
      </section>

      {/* ---------- browse by ---------- */}
      <section className="mx-auto max-w-6xl px-4 pt-20">
        <Reveal>
          <SectionHead title={t('home.index')} lead={t('home.indexLead')} />
        </Reveal>
        <Reveal className="card mt-8 grid gap-8 p-6 sm:p-8 md:grid-cols-2">
          <Chips title={t('field.religion')} group="religion" param="rel" counts={data.byReligion} />
          <Chips title={t('field.district')} group="district" param="dist" counts={data.byDistrict} />
          <Chips title={t('home.abroad')} group="country" param="ctry" counts={data.byCountry} />
          <Chips title={t('field.profession')} group="profession" param="job" counts={data.byProfession} />
        </Reveal>
      </section>

      {/* ---------- questions ---------- */}
      <section className="mx-auto max-w-3xl px-4 pt-20">
        <Reveal>
          <SectionHead title={t('help.faq')} />
        </Reveal>
        <Reveal className="card mt-8 px-6">
          {([1, 2, 3, 5] as const).map((n) => (
            <details key={n} className="group border-b border-line last:border-b-0">
              <summary className="flex min-h-16 list-none items-center justify-between gap-4 py-3 text-[1.0625rem] font-semibold">
                {t(`help.q${n}`)}
                <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full border border-gold text-gold-deep transition-transform duration-300 group-open:rotate-180">
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </span>
              </summary>
              <p className="max-w-[62ch] pb-5 text-ink-soft">{t(`help.a${n}`)}</p>
            </details>
          ))}
        </Reveal>
        <p className="mt-5 text-center">
          <Link to="/help" className="link">
            {t('home.faqAll')}
          </Link>
        </p>
      </section>

      {/* ---------- closing invitation ---------- */}
      <section className="mx-auto max-w-6xl px-4 pt-20">
        <Reveal from="zoom" className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(140deg,#8d2238,#4a0f1b)] px-6 py-14 text-center text-paper sm:px-12 sm:py-16">
          <Mandala className="anim-spin-slow pointer-events-none absolute -top-32 -left-32 h-96 w-96 text-gold opacity-25" />
          <Mandala className="anim-spin-slow pointer-events-none absolute -right-32 -bottom-32 h-96 w-96 text-gold opacity-25" />
          <div className="relative">
            <I3d name="ring" className="mx-auto w-16" />
            <h2 className="display mx-auto mt-4 max-w-2xl text-4xl text-gold-light sm:text-5xl">{t('home.cta.title')}</h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-[#f3e0d6]">{t('home.cta.text')}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/post" className="btn btn-gold px-9">
                {t('nav.post')}
              </Link>
              <Link to="/packages" className="btn border-gold-light/70 px-9 text-gold-light hover:bg-paper/10">
                {t('home.cta.packages')}
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  )
}
