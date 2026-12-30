import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, LogOut, MessageCircle, Pause, Pencil, Play, Trash2, Wallet } from 'lucide-react'
import type { Education, Gender, Profile, ViewerPrefs } from '../types'
import { useT, type TKey } from '../i18n'
import { HEIGHT_MAX, HEIGHT_MIN, keysOf } from '../data/options'
import { api } from '../api'
import { toast, useCurrentUser, useProfilesByIds, useSettings, useStore } from '../store/useStore'
import { adLocation, adTitle } from '../lib/adText'
import { cn, formatDate, formatRupees, heightLabel, range } from '../lib/utils'
import { AdCard } from '../components/AdCard'
import { CheckGroup, OptSelect } from '../components/form'
import { Avatar, EmptyState, Field, LanguageSwitch, Modal, Segmented } from '../components/ui'
import { PaySheet } from '../components/PaySheet'
import { StateChip, StatusChip } from '../components/status'

const TABS = ['ads', 'payments', 'searches', 'recent', 'prefs', 'settings'] as const
type Tab = (typeof TABS)[number]

function MyAds() {
  const { t, opt, lang } = useT()
  const user = useCurrentUser()
  const ads = useStore((s) => s.ads)
  const draft = useStore((s) => s.draft)
  const settings = useSettings()
  const [removing, setRemoving] = useState<Profile | null>(null)
  const [paying, setPaying] = useState<Profile | null>(null)
  const mine = ads.filter((a) => a.ownerId === user?.id)

  return (
    <>
      {draft && (
        <p className="card mb-4 flex flex-wrap items-center justify-between gap-3 border-gold bg-gold-tint p-3.5">
          {t('account.draft')}
          <Link to="/post" className="btn btn-primary btn-sm">
            {t('account.draftContinue')}
          </Link>
        </p>
      )}
      {mine.length === 0 ? (
        <EmptyState title={t('account.noAds.title')} text={t('account.noAds.text')}>
          <Link to="/post" className="btn btn-primary">
            {t('nav.post')}
          </Link>
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {mine.map((ad) => (
            <li key={ad.id} className="card flex flex-wrap items-center gap-4 p-4">
              <Avatar p={ad} size="sm" />
              <div className="min-w-0 flex-1 basis-48">
                <p className="display text-xl">{adTitle({ ...ad, hideName: false }, opt)}</p>
                <p className="text-sm text-ink-soft">
                  {t('ad.no')} {ad.id}
                  <span className="mx-2 text-line" aria-hidden="true">
                    |
                  </span>
                  {adLocation(ad, opt)}
                  <span className="mx-2 text-line" aria-hidden="true">
                    |
                  </span>
                  {t('ad.postedOn', { date: formatDate(ad.createdAt, lang) })}
                </p>
                <StatusChip status={ad.status} className="mt-1.5" />
              </div>
              <div className="flex flex-wrap gap-2">
                <Link to={`/ad/${ad.id}`} className="btn btn-outline btn-sm">
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  {t('common.view')}
                </Link>
                <Link to={`/post/${ad.id}`} className="btn btn-outline btn-sm">
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  {t('common.edit')}
                </Link>
                {(ad.status === 'active' || ad.status === 'paused') && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      const status = ad.status === 'active' ? 'paused' : 'active'
                      api.ads.setStatus(ad.id, status)
                      toast(status === 'paused' ? t('account.pausedToast', { id: ad.id }) : t('account.resumedToast', { id: ad.id }))
                    }}
                  >
                    {ad.status === 'active' ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
                    {ad.status === 'active' ? t('account.pause') : t('account.resume')}
                  </button>
                )}
                <button type="button" className="btn btn-danger btn-sm" onClick={() => setRemoving(ad)}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  {t('common.delete')}
                </button>
              </div>
              {ad.status !== 'active' && ad.status !== 'paused' && ad.status !== 'married' && (
                <div className="w-full rounded-xl bg-gold-tint p-3.5" data-next-step={ad.status}>
                  <p className="font-semibold">{t(`next.${ad.status}.title`)}</p>
                  <p className="mt-0.5 text-[0.9375rem]">{ad.status === 'pending_payment' ? t('next.pending_payment.text', { amount: formatRupees(settings.fees.post) }) : t(`next.${ad.status}.text`)}</p>
                  {ad.adminNote && (ad.status === 'more_info' || ad.status === 'rejected') && (
                    <p className="mt-2 border-l-2 border-wine pl-3 text-[0.9375rem]">
                      <span className="font-semibold">{t('next.officeSays')}</span> {ad.adminNote}
                    </p>
                  )}
                  {ad.status === 'pending_payment' && (
                    <button type="button" onClick={() => setPaying(ad)} className="btn btn-gold btn-sm mt-3">
                      <Wallet className="h-4 w-4" aria-hidden="true" />
                      {t('next.payNow')}
                    </button>
                  )}
                  {ad.status === 'more_info' && (
                    <Link to={`/post/${ad.id}`} className="btn btn-primary btn-sm mt-3">
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                      {t('next.addDetails')}
                    </Link>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {removing && (
        <Modal title={t('account.deleteTitle', { id: removing.id })} onClose={() => setRemoving(null)}>
          <p>{t('account.deleteText')}</p>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button type="button" className="btn btn-outline" onClick={() => setRemoving(null)}>
              {t('account.keepAd')}
            </button>
            <button
              type="button"
              className="btn bg-kumkum text-paper hover:opacity-90"
              onClick={() => {
                api.ads.remove(removing.id)
                toast(t('account.deleted', { id: removing.id }))
                setRemoving(null)
              }}
            >
              {t('account.deleteAd')}
            </button>
          </div>
        </Modal>
      )}
      {paying && <PaySheet purpose="post" ad={paying} onClose={() => setPaying(null)} />}
    </>
  )
}

function Payments() {
  const { t, lang } = useT()
  const user = useCurrentUser()
  const payments = useStore((s) => s.payments)
  const mine = payments.filter((p) => p.userId === user?.id)
  if (!mine.length) return <EmptyState title={t('account.noPayments.title')} text={t('account.noPayments.text')} />
  return (
    <ul className="space-y-3">
      {mine.map((p) => (
        <li key={p.id} className="card flex flex-wrap items-center gap-x-5 gap-y-2 p-4">
          <div className="min-w-0 flex-1 basis-56">
            <p className="font-semibold">
              {t(`pay.what.${p.purpose}`)}:{' '}
              <Link to={`/ad/${p.adId}`} className="link tabular-nums">
                {p.adId}
              </Link>
            </p>
            <p className="text-sm text-ink-soft">
              {formatDate(p.createdAt, lang)}
              <span className="mx-2 text-line" aria-hidden="true">
                |
              </span>
              {t(`pay.method.${p.method}`)}
            </p>
            {p.note && <p className="mt-1 border-l-2 border-wine pl-3 text-[0.9375rem]">{p.note}</p>}
          </div>
          <p className="display text-2xl tabular-nums">{formatRupees(p.amount)}</p>
          <StateChip state={p.status} />
        </li>
      ))}
    </ul>
  )
}

function SavedSearches() {
  const { t, lang } = useT()
  const searches = useStore((s) => s.savedSearches)
  const remove = useStore((s) => s.deleteSearch)
  if (!searches.length)
    return (
      <EmptyState title={t('account.noSearches.title')} text={t('account.noSearches.text')}>
        <Link to="/search" className="btn btn-primary">
          {t('nav.search')}
        </Link>
      </EmptyState>
    )
  return (
    <ul className="space-y-3">
      {searches.map((s) => (
        <li key={s.id} className="card flex flex-wrap items-center gap-4 p-4">
          <div className="min-w-0 flex-1 basis-56">
            <p className="font-semibold break-words">{s.name}</p>
            <p className="text-sm text-ink-soft">{t('account.savedOn', { date: formatDate(s.date, lang) })}</p>
          </div>
          <Link to={`/search?${s.query}`} className="btn btn-primary btn-sm">
            {t('account.runSearch')}
          </Link>
          <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(s.id)} aria-label={`${t('common.delete')}: ${s.name}`}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  )
}

function Recent() {
  const { t } = useT()
  const ids = useStore((s) => s.recent)
  const list = useProfilesByIds(ids)
  if (!list.length)
    return (
      <EmptyState title={t('account.noRecent.title')} text={t('account.noRecent.text')}>
        <Link to="/search" className="btn btn-primary">
          {t('nav.search')}
        </Link>
      </EmptyState>
    )
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((p) => (
        <AdCard key={p.id} p={p} />
      ))}
    </div>
  )
}

const DEFAULT_PREFS: ViewerPrefs = { seeking: 'female', ageMin: 22, ageMax: 35, religions: [], maritalStatus: [], livingIn: '', districts: [] }

function Preferences() {
  const { t } = useT()
  const saved = useStore((s) => s.prefs)
  const setPrefs = useStore((s) => s.setPrefs)
  const [v, setV] = useState<ViewerPrefs>(saved ?? DEFAULT_PREFS)
  const set = (patch: Partial<ViewerPrefs>) => setV((x) => ({ ...x, ...patch }))
  const heights = range(HEIGHT_MIN, HEIGHT_MAX)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setPrefs({ ...v, ageMin: Math.min(v.ageMin, v.ageMax), ageMax: Math.max(v.ageMin, v.ageMax) })
    toast(t('prefs.saved'))
  }

  return (
    <form onSubmit={submit} className="card max-w-3xl p-5 sm:p-7">
      <h2 className="display text-2xl">{t('prefs.title')}</h2>
      <p className="mt-1 mb-6 text-ink-soft">{t('prefs.lead')}</p>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <p className="mb-1 text-sm font-semibold">{t('quick.lookingFor')}</p>
          <Segmented
            label={t('quick.lookingFor')}
            value={v.seeking}
            onChange={(seeking: Gender) => set({ seeking })}
            options={[
              { value: 'female', label: t('quick.bride') },
              { value: 'male', label: t('quick.groom') },
            ]}
            className="max-w-sm"
          />
        </div>
        <Field label={t('field.age')} htmlFor="p-age">
          <div className="flex items-center gap-2">
            <select id="p-age" className="input" aria-label={t('filter.ageFrom')} value={v.ageMin} onChange={(e) => set({ ageMin: Number(e.target.value) })}>
              {range(18, 70).map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
            <span aria-hidden="true">–</span>
            <select className="input" aria-label={t('filter.ageTo')} value={v.ageMax} onChange={(e) => set({ ageMax: Number(e.target.value) })}>
              {range(18, 70).map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </div>
        </Field>
        <Field label={t('field.minHeight')} htmlFor="p-height" optional>
          <select id="p-height" className="input" value={v.heightMin ?? ''} onChange={(e) => set({ heightMin: e.target.value ? Number(e.target.value) : undefined })}>
            <option value="">{t('common.any')}</option>
            {heights.map((cm) => (
              <option key={cm} value={cm}>
                {heightLabel(cm)}
              </option>
            ))}
          </select>
        </Field>
        <fieldset className="sm:col-span-2">
          <legend className="text-sm font-semibold">{t('field.religion')}</legend>
          <p className="mb-1 text-sm text-ink-soft">{t('post.anyHint')}</p>
          <CheckGroup group="religion" keys={keysOf('religion')} value={v.religions} onChange={(religions) => set({ religions })} />
        </fieldset>
        <fieldset className="sm:col-span-2">
          <legend className="text-sm font-semibold">{t('field.maritalStatus')}</legend>
          <p className="mb-1 text-sm text-ink-soft">{t('post.anyHint')}</p>
          <CheckGroup group="maritalStatus" keys={keysOf('maritalStatus')} value={v.maritalStatus} onChange={(maritalStatus) => set({ maritalStatus })} />
        </fieldset>
        <Field label={t('field.minEducation')} htmlFor="p-edu" optional>
          <OptSelect id="p-edu" group="education" value={v.minEducation ?? ''} onChange={(x) => set({ minEducation: (x || undefined) as Education | undefined })} placeholder={t('common.any')} />
        </Field>
        <div>
          <p className="mb-1 text-sm font-semibold">{t('filter.livingIn')}</p>
          <Segmented
            label={t('filter.livingIn')}
            value={v.livingIn}
            onChange={(livingIn) => set({ livingIn })}
            options={[
              { value: '', label: t('filter.anywhere') },
              { value: 'lk', label: t('filter.inLanka') },
              { value: 'abroad', label: t('filter.abroad') },
            ]}
          />
        </div>
        <fieldset className="sm:col-span-2">
          <legend className="text-sm font-semibold">{t('prefs.districts')}</legend>
          <p className="mb-1 text-sm text-ink-soft">{t('post.anyHint')}</p>
          <div className="max-h-56 overflow-y-auto rounded-xl border border-line p-2">
            <CheckGroup group="district" keys={keysOf('district') as string[]} value={v.districts} onChange={(districts) => set({ districts })} />
          </div>
        </fieldset>
      </div>
      <div className="mt-7 flex flex-wrap gap-3 border-t border-line pt-5">
        <button type="submit" className="btn btn-primary px-8">
          {t('prefs.save')}
        </button>
        {saved && (
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setPrefs(null)
              setV(DEFAULT_PREFS)
              toast(t('prefs.cleared'))
            }}
          >
            {t('prefs.clear')}
          </button>
        )}
        <Link to="/search?sort=match" className="btn btn-quiet">
          {t('prefs.seeMatches')}
        </Link>
      </div>
    </form>
  )
}

function Settings() {
  const { t } = useT()
  const user = useCurrentUser()
  const rename = api.auth.rename
  const clearDeviceData = useStore((s) => s.clearDeviceData)
  const [name, setName] = useState(user?.name ?? '')
  const [confirm, setConfirm] = useState(false)
  return (
    <div className="max-w-xl space-y-4">
      <form
        className="card p-5 sm:p-6"
        onSubmit={(e) => {
          e.preventDefault()
          if (!name.trim()) return
          rename(name)
          toast(t('settings.saved'))
        }}
      >
        <h2 className="display text-2xl">{t('settings.details')}</h2>
        <Field label={t('field.name')} htmlFor="s-name" className="mt-4">
          <input id="s-name" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} required />
        </Field>
        <Field label={t('auth.contact')} htmlFor="s-contact" className="mt-4">
          <input id="s-contact" className="input bg-ivory" value={user?.contact ?? ''} readOnly />
        </Field>
        <button type="submit" className="btn btn-primary mt-5">
          {t('settings.save')}
        </button>
      </form>
      <div className="card p-5 sm:p-6">
        <h2 className="display text-2xl">{t('common.language')}</h2>
        <LanguageSwitch className="mt-3" />
      </div>
      <div className="card p-5 sm:p-6">
        <h2 className="display text-2xl">{t('settings.device')}</h2>
        <p className="mt-1 text-ink-soft">{t('settings.deviceText')}</p>
        <button type="button" className="btn btn-danger mt-4" onClick={() => setConfirm(true)}>
          {t('settings.clear')}
        </button>
      </div>
      {confirm && (
        <Modal title={t('settings.clear')} onClose={() => setConfirm(false)}>
          <p>{t('settings.clearConfirm')}</p>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button type="button" className="btn btn-outline" onClick={() => setConfirm(false)}>
              {t('common.cancel')}
            </button>
            <button
              type="button"
              className="btn bg-kumkum text-paper hover:opacity-90"
              onClick={() => {
                clearDeviceData()
                setConfirm(false)
                toast(t('settings.cleared'))
              }}
            >
              {t('settings.clear')}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default function Account() {
  const { t } = useT()
  const user = useCurrentUser()
  const logout = api.auth.logout
  const navigate = useNavigate()
  const [sp, setSp] = useSearchParams()
  const tab: Tab = TABS.includes(sp.get('tab') as Tab) ? (sp.get('tab') as Tab) : 'ads'
  const adCount = useStore((s) => s.ads.filter((a) => a.ownerId === user?.id).length)
  const paymentCount = useStore((s) => s.payments.filter((p) => p.userId === user?.id && p.status === 'pending').length)
  const requestCount = useStore((s) => {
    const myAds = new Set(s.ads.filter((a) => a.ownerId === user?.id).map((a) => a.id))
    return s.requests.filter((r) => r.status === 'pending' && myAds.has(r.toAdId)).length
  })
  const searchCount = useStore((s) => s.savedSearches.length)
  const counts: Partial<Record<Tab, number>> = { ads: adCount, payments: paymentCount, searches: searchCount }

  return (
    <>
      <header className="border-b border-line bg-paper">
        <div className="mx-auto max-w-6xl px-4 pt-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h1 className="display foil text-4xl sm:text-5xl">{t('account.hello', { name: user?.name ?? '' })}</h1>
            <div className="flex flex-wrap gap-2">
              <Link to="/messages" className="btn btn-primary" data-requests={requestCount}>
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                {t('nav.messages')}
                {requestCount > 0 && <span className="rounded-full bg-paper px-2 text-sm font-semibold text-wine tabular-nums">{requestCount}</span>}
              </Link>
              <Link to="/post" className="btn btn-gold">
                {t('nav.post')}
              </Link>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  logout()
                  toast(t('auth.signedOut'))
                  navigate('/')
                }}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {t('auth.signOut')}
              </button>
            </div>
          </div>
          {/* Phones: buttons that wrap, so every section is visible. Wider screens: a row of tabs. */}
          <div role="tablist" aria-label={t('nav.account')} className="mt-6 flex flex-wrap gap-2 pb-5 sm:gap-x-1 sm:gap-y-0 sm:pb-0">
            {TABS.map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setSp(key === 'ads' ? {} : { tab: key }, { replace: true })}
                className={cn(
                  'flex min-h-10 flex-none items-center gap-2 rounded-xl border px-3 text-[0.9375rem] font-semibold whitespace-nowrap sm:min-h-11 sm:rounded-none sm:border-0 sm:border-b-[3px]',
                  tab === key
                    ? 'border-wine bg-wine text-paper sm:border-wine sm:bg-transparent sm:text-ink'
                    : 'border-line bg-paper text-ink-soft hover:text-ink sm:border-transparent sm:bg-transparent',
                )}
              >
                {t(`account.tab.${key}` as TKey)}
                {Boolean(counts[key]) && <span className="tag bg-ivory text-ink tabular-nums">{counts[key]}</span>}
              </button>
            ))}
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-8" role="tabpanel">
        {tab === 'ads' && <MyAds />}
        {tab === 'payments' && <Payments />}
        {tab === 'searches' && <SavedSearches />}
        {tab === 'recent' && <Recent />}
        {tab === 'prefs' && <Preferences />}
        {tab === 'settings' && <Settings />}
      </div>
    </>
  )
}
