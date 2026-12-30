/**
 * ADMIN PANEL: the daily work
 * ---------------------------
 * Dashboard, payment slips, ads, requests answered for clients, members and reports.
 * Every button calls one function in src/api, which checks the role before it changes anything.
 */
import { useMemo, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BadgeCheck, Check, Eye, MessageCircleQuestion, Pause, Pencil, Play, Plus, Star, Trash2, X } from 'lucide-react'
import type { AdStatus, PayPurpose, PayStatus, Payment, Profile } from '../../types'
import { useT } from '../../i18n'
import { api, attempt } from '../../api'
import { toast, useCurrentUser, useStore } from '../../store/useStore'
import { can } from '../../lib/policy'
import { adTitle } from '../../lib/adText'
import { ageOf, cn, formatDate, formatRupees } from '../../lib/utils'
import { LineIcon } from '../../components/LineIcon'
import { StateChip, StatusChip } from '../../components/status'
import { Avatar, Field, Modal, Segmented } from '../../components/ui'
import { AdminShell, Empty, Stat, useWaiting } from './shell'

/** Runs an admin action and says what happened */
function useAct() {
  const { t } = useT()
  return (fn: () => unknown, done: string) => {
    const result = attempt(fn)
    toast(result.ok ? done : t(`error.${result.code}`), result.ok ? 'ok' : 'error')
    return result.ok
  }
}

/* ------------------------------------------------------------------ dashboard */

export function AdminHome() {
  const { t } = useT()
  const user = useCurrentUser()
  const waiting = useWaiting()
  const ads = useStore((s) => s.ads)
  const users = useStore((s) => s.users)
  const payments = useStore((s) => s.payments)
  const branches = useStore((s) => s.branches)

  const numbers = useMemo(() => {
    const month = new Date().toISOString().slice(0, 7)
    const approved = payments.filter((p) => p.status === 'approved')
    const adBranch = new Map(ads.map((a) => [a.id, a.branchId]))
    return {
      members: users.filter((u) => u.role === 'member').length,
      live: ads.filter((a) => a.status === 'active').length,
      monthIncome: approved.filter((p) => (p.reviewedAt ?? p.createdAt).startsWith(month)).reduce((sum, p) => sum + p.amount, 0),
      totalIncome: approved.reduce((sum, p) => sum + p.amount, 0),
      byBranch: [...branches.map((b) => ({ id: b.id, name: b.name })), { id: '', name: t('admin.noBranch') }].map((b) => ({
        ...b,
        live: ads.filter((a) => a.status === 'active' && (a.branchId ?? '') === b.id).length,
        waiting: ads.filter((a) => (a.status === 'pending_review' || a.status === 'pending_payment') && (a.branchId ?? '') === b.id).length,
        income: approved.filter((p) => (adBranch.get(p.adId) ?? '') === b.id).reduce((sum, p) => sum + p.amount, 0),
      })),
    }
  }, [ads, users, payments, branches, t])

  const attention: { to: string; icon: 'receipt' | 'memo' | 'love-letter' | 'warning'; n: number; label: string }[] = [
    { to: '/admin/payments', icon: 'receipt', n: waiting.payments, label: t('admin.wait.payments') },
    { to: '/admin/ads?status=waiting', icon: 'memo', n: waiting.ads, label: t('admin.wait.ads') },
    { to: '/admin/requests', icon: 'love-letter', n: waiting.requests, label: t('admin.wait.requests') },
    { to: '/admin/reports', icon: 'warning', n: waiting.reports, label: t('admin.wait.reports') },
  ]

  return (
    <AdminShell
      title={t('admin.home.title')}
      lead={t('admin.home.lead')}
      actions={
        <Link to="/post?office=1" className="btn btn-gold">
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t('admin.addClient')}
        </Link>
      }
    >
      <h2 className="display text-2xl">{t('admin.attention')}</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {attention.map((a) => (
          <li key={a.to}>
            <Link to={a.to} className="lift block" data-waiting={a.n}>
              <Stat icon={a.icon} label={a.label} value={a.n} tone={a.n > 0 ? 'alert' : undefined} />
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="display mt-8 text-2xl">{t('admin.numbers')}</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon="busts" label={t('admin.n.members')} value={numbers.members} />
        <Stat icon="heart-ribbon" label={t('admin.n.live')} value={numbers.live} />
        <Stat icon="coin" label={t('admin.n.month')} value={formatRupees(numbers.monthIncome)} />
        <Stat icon="money-bag" label={t('admin.n.total')} value={formatRupees(numbers.totalIncome)} />
      </div>

      {can(user?.role, 'branches.manage') && (
        <>
          <h2 className="display mt-8 text-2xl">{t('admin.byBranch')}</h2>
          <div className="card mt-3 overflow-x-auto">
            <table className="w-full min-w-[30rem] text-left">
              <thead className="border-b border-line text-sm text-ink-soft">
                <tr>
                  <th className="px-4 py-3 font-semibold">{t('admin.branch')}</th>
                  <th className="px-4 py-3 text-right font-semibold">{t('admin.n.live')}</th>
                  <th className="px-4 py-3 text-right font-semibold">{t('admin.wait.ads')}</th>
                  <th className="px-4 py-3 text-right font-semibold">{t('admin.n.total')}</th>
                </tr>
              </thead>
              <tbody>
                {numbers.byBranch.map((b) => (
                  <tr key={b.id || 'none'} className="border-b border-line last:border-b-0">
                    <td className="px-4 py-3 font-medium">{b.name}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{b.live}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{b.waiting}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatRupees(b.income)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </AdminShell>
  )
}

/* ------------------------------------------------------------------ payments */

function CounterPayment({ onClose }: { onClose: () => void }) {
  const { t } = useT()
  const fees = useStore((s) => s.settings.fees)
  const act = useAct()
  const [contact, setContact] = useState('')
  const [adId, setAdId] = useState('')
  const [purpose, setPurpose] = useState<PayPurpose>('contact')
  const [amount, setAmount] = useState(String(fees.contact))
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (act(() => api.payments.recordAtOffice({ contact, adId: adId.trim().toUpperCase(), purpose, amount: Number(amount) || 0 }), t('admin.pay.recorded'))) onClose()
  }
  return (
    <Modal title={t('admin.pay.counter')} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-4">
        <p className="text-ink-soft">{t('admin.pay.counterText')}</p>
        <Field label={t('admin.pay.memberPhone')} htmlFor="cp-contact">
          <input id="cp-contact" className="input" value={contact} onChange={(e) => setContact(e.target.value)} required />
        </Field>
        <Field label={t('ad.no')} htmlFor="cp-ad">
          <input id="cp-ad" className="input" value={adId} onChange={(e) => setAdId(e.target.value)} placeholder="MP-1004" required />
        </Field>
        <Field label={t('admin.pay.for')} htmlFor="cp-purpose">
          <select
            id="cp-purpose"
            className="input"
            value={purpose}
            onChange={(e) => {
              const p = e.target.value as PayPurpose
              setPurpose(p)
              setAmount(String(fees[p]))
            }}
          >
            {(['contact', 'photo', 'post'] as const).map((p) => (
              <option key={p} value={p}>
                {t(`pay.what.${p}`)}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t('pay.amount')} htmlFor="cp-amount">
          <input id="cp-amount" className="input" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))} required />
        </Field>
        <button type="submit" className="btn btn-primary w-full">
          {t('admin.pay.record')}
        </button>
      </form>
    </Modal>
  )
}

export function AdminPayments() {
  const { t, lang } = useT()
  const payments = useStore((s) => s.payments)
  const users = useStore((s) => s.users)
  const ads = useStore((s) => s.ads)
  const act = useAct()
  const [tab, setTab] = useState<PayStatus>('pending')
  const [slip, setSlip] = useState<Payment | null>(null)
  const [rejecting, setRejecting] = useState<Payment | null>(null)
  const [note, setNote] = useState('')
  const [counter, setCounter] = useState(false)
  const list = payments.filter((p) => p.status === tab)

  const approve = (p: Payment) => {
    const ad = ads.find((a) => a.id === p.adId)
    // A posting slip is approved together with its ad, so the office does one thing, not two
    if (p.purpose === 'post' && ad && ad.status !== 'active') act(() => api.ads.review(p.adId, 'approve'), t('admin.pay.approvedPublished', { id: p.adId }))
    else act(() => api.payments.review(p.id, true), t('admin.pay.approved'))
  }

  return (
    <AdminShell
      title={t('admin.nav.payments')}
      lead={t('admin.pay.lead')}
      permission="payments.review"
      actions={
        <button type="button" onClick={() => setCounter(true)} className="btn btn-outline">
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t('admin.pay.counter')}
        </button>
      }
    >
      <Segmented
        label={t('admin.nav.payments')}
        value={tab}
        onChange={setTab}
        options={(['pending', 'approved', 'rejected'] as const).map((s) => ({ value: s, label: `${t(`state.${s}`)} (${payments.filter((p) => p.status === s).length})` }))}
      />
      {list.length === 0 ? (
        <div className="mt-4">
          <Empty icon="receipt" text={t('admin.pay.none')} />
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {list.map((p) => {
            const member = users.find((u) => u.id === p.userId)
            const ad = ads.find((a) => a.id === p.adId)
            return (
              <li key={p.id} className="card flex flex-wrap items-center gap-x-5 gap-y-3 p-4" data-payment={p.status}>
                {p.slip ? (
                  <button type="button" onClick={() => setSlip(p)} className="h-20 w-16 flex-none overflow-hidden rounded-lg border border-line" aria-label={t('admin.pay.viewSlip')}>
                    <img src={p.slip} alt="" className="h-full w-full object-cover" />
                  </button>
                ) : (
                  <span className="flex h-20 w-16 flex-none items-center justify-center rounded-lg border border-dashed border-line">
                    <LineIcon name={p.method === 'office' ? 'bank' : 'phone'} className="h-9 w-9" />
                  </span>
                )}
                <div className="min-w-0 flex-1 basis-56">
                  <p className="font-semibold">
                    {t(`pay.what.${p.purpose}`)}:{' '}
                    <Link to={`/ad/${p.adId}`} className="link tabular-nums">
                      {p.adId}
                    </Link>
                    {ad && p.purpose === 'post' && <StatusChip status={ad.status} className="ml-2" />}
                  </p>
                  <p className="text-[0.9375rem]">{member ? `${member.name}, ${member.contact}` : t('admin.pay.atCounter')}</p>
                  <p className="text-sm text-ink-soft tabular-nums">
                    {formatDate(p.createdAt, lang)}
                    <span className="mx-2 text-line" aria-hidden="true">
                      |
                    </span>
                    {p.ref}
                    <span className="mx-2 text-line" aria-hidden="true">
                      |
                    </span>
                    {t(`pay.method.${p.method}`)}
                  </p>
                  {p.note && <p className="mt-1 border-l-2 border-wine pl-3 text-[0.9375rem]">{p.note}</p>}
                </div>
                <p className="display text-3xl tabular-nums">{formatRupees(p.amount)}</p>
                {p.status === 'pending' && (
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => approve(p)} className="btn btn-primary btn-sm">
                      <Check className="h-4 w-4" aria-hidden="true" />
                      {p.purpose === 'post' ? t('admin.pay.approvePublish') : t('admin.approve')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNote('')
                        setRejecting(p)
                      }}
                      className="btn btn-outline btn-sm"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                      {t('admin.reject')}
                    </button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {slip && (
        <Modal title={`${t('admin.pay.viewSlip')} ${slip.ref}`} onClose={() => setSlip(null)} wide>
          <img src={slip.slip} alt="" className="mx-auto max-h-[70vh] rounded-lg" />
        </Modal>
      )}
      {rejecting && (
        <Modal title={t('admin.pay.rejectTitle', { ref: rejecting.ref })} onClose={() => setRejecting(null)}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (act(() => api.payments.review(rejecting.id, false, note), t('admin.pay.rejected'))) setRejecting(null)
            }}
          >
            <Field label={t('admin.noteToMember')} htmlFor="reject-note" hint={t('admin.pay.rejectHint')}>
              <textarea id="reject-note" className="input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} required />
            </Field>
            <button type="submit" className="btn btn-primary mt-5 w-full">
              {t('admin.reject')}
            </button>
          </form>
        </Modal>
      )}
      {counter && <CounterPayment onClose={() => setCounter(false)} />}
    </AdminShell>
  )
}

/* ------------------------------------------------------------------ ads */

const STATUS_FILTERS = ['all', 'waiting', 'more_info', 'active', 'paused', 'rejected', 'married'] as const
type StatusFilter = (typeof STATUS_FILTERS)[number]
const matchesStatus = (status: AdStatus, f: StatusFilter) => f === 'all' || (f === 'waiting' ? status === 'pending_review' || status === 'pending_payment' : status === f)

export function AdminAds() {
  const { t, opt, lang } = useT()
  const user = useCurrentUser()
  const ads = useStore((s) => s.ads)
  const branches = useStore((s) => s.branches)
  const act = useAct()
  const [sp, setSp] = useSearchParams()
  const status = (STATUS_FILTERS.includes(sp.get('status') as StatusFilter) ? sp.get('status') : 'all') as StatusFilter
  const q = sp.get('q') ?? ''
  const branchId = sp.get('branch') ?? ''
  const [shown, setShown] = useState(25)
  const [asking, setAsking] = useState<{ ad: Profile; kind: 'more_info' | 'reject' } | null>(null)
  const [note, setNote] = useState('')
  const [removing, setRemoving] = useState<Profile | null>(null)
  const set = (key: string, value: string) => {
    const next = new URLSearchParams(sp)
    if (value) next.set(key, value)
    else next.delete(key)
    setSp(next, { replace: true })
    setShown(25)
  }

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return ads.filter(
      (a) =>
        matchesStatus(a.status, status) &&
        (!branchId || (a.branchId ?? 'none') === branchId) &&
        (user?.role !== 'staff' || !a.branchId || a.branchId === user.branchId) &&
        (!needle || a.id.toLowerCase().includes(needle) || a.name.toLowerCase().includes(needle) || a.contact.phone.replace(/\s/g, '').includes(needle.replace(/\s/g, ''))),
    )
  }, [ads, status, q, branchId, user])

  return (
    <AdminShell
      title={t('admin.nav.ads')}
      lead={t('admin.ads.lead')}
      permission="ads.manage"
      actions={
        <Link to="/post?office=1" className="btn btn-gold">
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t('admin.addClient')}
        </Link>
      }
    >
      <div className="card grid gap-3 p-4 sm:grid-cols-3">
        <Field label={t('admin.ads.search')} htmlFor="ads-q">
          <input id="ads-q" className="input" value={q} onChange={(e) => set('q', e.target.value)} placeholder={t('admin.ads.searchHint')} />
        </Field>
        <Field label={t('admin.status')} htmlFor="ads-status">
          <select id="ads-status" className="input" value={status} onChange={(e) => set('status', e.target.value === 'all' ? '' : e.target.value)}>
            {STATUS_FILTERS.map((f) => (
              <option key={f} value={f}>
                {f === 'all' ? t('common.any') : f === 'waiting' ? t('admin.ads.waiting') : t(`status.${f}`)} ({ads.filter((a) => matchesStatus(a.status, f)).length})
              </option>
            ))}
          </select>
        </Field>
        <Field label={t('admin.branch')} htmlFor="ads-branch">
          <select id="ads-branch" className="input" value={branchId} onChange={(e) => set('branch', e.target.value)}>
            <option value="">{t('common.any')}</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
            <option value="none">{t('admin.noBranch')}</option>
          </select>
        </Field>
      </div>
      <p className="mt-4 text-sm text-ink-soft">{t('admin.ads.count', { n: list.length })}</p>

      {list.length === 0 ? (
        <div className="mt-3">
          <Empty icon="memo" text={t('admin.ads.none')} />
        </div>
      ) : (
        <ul className="mt-3 space-y-3">
          {list.slice(0, shown).map((a) => {
            const waiting = a.status === 'pending_review' || a.status === 'pending_payment' || a.status === 'more_info'
            const branch = branches.find((b) => b.id === a.branchId)
            return (
              <li key={a.id} className="card p-4" data-ad-row={a.id} data-status={a.status}>
                <div className="flex flex-wrap items-start gap-4">
                  <Avatar p={a} size="sm" />
                  <div className="min-w-0 flex-1 basis-56">
                    <p className="display text-xl">
                      {adTitle({ ...a, hideName: false }, opt)}
                      {a.verified && <BadgeCheck className="ml-1.5 inline h-4.5 w-4.5 text-leaf" aria-label={t('ad.verified')} />}
                    </p>
                    <p className="text-sm text-ink-soft tabular-nums">
                      {a.id}
                      <span className="mx-2 text-line" aria-hidden="true">
                        |
                      </span>
                      {a.contact.phone || '—'}
                      <span className="mx-2 text-line" aria-hidden="true">
                        |
                      </span>
                      {opt('district', a.district) || '—'}
                    </p>
                    <p className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <StatusChip status={a.status} />
                      <span className="tag bg-ivory text-ink-soft">{t(`source.${a.source ?? 'site'}`)}</span>
                      <span className="tag !inline-block max-w-full truncate bg-ivory align-bottom text-ink-soft">{branch?.name ?? t('admin.noBranch')}</span>
                      <span className="text-sm text-ink-soft">{formatDate(a.createdAt, lang)}</span>
                    </p>
                    {a.adminNote && <p className="mt-2 border-l-2 border-wine pl-3 text-[0.9375rem]">{a.adminNote}</p>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {waiting && (
                      <>
                        <button type="button" onClick={() => act(() => api.ads.review(a.id, 'approve'), t('admin.ads.approved', { id: a.id }))} className="btn btn-primary btn-sm">
                          <Check className="h-4 w-4" aria-hidden="true" />
                          {t('admin.approve')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setNote('')
                            setAsking({ ad: a, kind: 'more_info' })
                          }}
                          className="btn btn-outline btn-sm"
                        >
                          <MessageCircleQuestion className="h-4 w-4" aria-hidden="true" />
                          {t('admin.ads.askMore')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setNote('')
                            setAsking({ ad: a, kind: 'reject' })
                          }}
                          className="btn btn-outline btn-sm"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                          {t('admin.reject')}
                        </button>
                      </>
                    )}
                    <Link to={`/ad/${a.id}`} className="btn btn-outline btn-sm">
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      {t('common.view')}
                    </Link>
                    <Link to={`/post/${a.id}`} className="btn btn-outline btn-sm">
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                      {t('common.edit')}
                    </Link>
                  </div>
                </div>
                <details className="mt-3 border-t border-line pt-2">
                  <summary className="cursor-pointer text-sm font-semibold text-wine">{t('admin.ads.more')}</summary>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {(a.status === 'active' || a.status === 'paused') && (
                      <button type="button" onClick={() => act(() => api.ads.setStatus(a.id, a.status === 'active' ? 'paused' : 'active'), t('admin.saved'))} className="btn btn-outline btn-sm">
                        {a.status === 'active' ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
                        {a.status === 'active' ? t('account.pause') : t('account.resume')}
                      </button>
                    )}
                    {a.status !== 'married' && (
                      <button type="button" onClick={() => act(() => api.ads.setStatus(a.id, 'married'), t('admin.saved'))} className="btn btn-outline btn-sm">
                        {t('admin.ads.markMarried')}
                      </button>
                    )}
                    <button type="button" onClick={() => act(() => api.ads.mark(a.id, { verified: !a.verified }), t('admin.saved'))} aria-pressed={a.verified} className={cn('btn btn-sm', a.verified ? 'border-leaf bg-leaf-tint text-leaf' : 'btn-outline')}>
                      <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                      {t('ad.verified')}
                    </button>
                    <button type="button" onClick={() => act(() => api.ads.mark(a.id, { featured: !a.featured }), t('admin.saved'))} aria-pressed={a.featured} className={cn('btn btn-sm', a.featured ? 'border-gold bg-gold-tint text-gold-deep' : 'btn-outline')}>
                      <Star className="h-4 w-4" aria-hidden="true" />
                      {t('ad.featured')}
                    </button>
                    <label className="flex items-center gap-2 text-sm font-medium">
                      {t('admin.branch')}
                      <select className="input !min-h-10 !w-auto !py-1" value={a.branchId ?? ''} onChange={(e) => act(() => api.ads.mark(a.id, { branchId: e.target.value || undefined }), t('admin.saved'))}>
                        <option value="">{t('admin.noBranch')}</option>
                        {branches.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    {can(user?.role, 'ads.delete') && (
                      <button type="button" onClick={() => setRemoving(a)} className="btn btn-danger btn-sm ml-auto">
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        {t('common.delete')}
                      </button>
                    )}
                  </div>
                </details>
              </li>
            )
          })}
        </ul>
      )}
      {list.length > shown && (
        <p className="mt-4 text-center">
          <button type="button" onClick={() => setShown(shown + 25)} className="btn btn-outline">
            {t('admin.showMore')}
          </button>
        </p>
      )}

      {asking && (
        <Modal title={asking.kind === 'more_info' ? t('admin.ads.askTitle', { id: asking.ad.id }) : t('admin.ads.rejectTitle', { id: asking.ad.id })} onClose={() => setAsking(null)}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (act(() => api.ads.review(asking.ad.id, asking.kind, note), asking.kind === 'more_info' ? t('admin.ads.asked') : t('admin.ads.rejected'))) setAsking(null)
            }}
          >
            <Field label={t('admin.noteToMember')} htmlFor="ask-note" hint={asking.kind === 'more_info' ? t('admin.ads.askHint') : t('admin.ads.rejectHint')}>
              <textarea id="ask-note" className="input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={400} required />
            </Field>
            <button type="submit" className="btn btn-primary mt-5 w-full">
              {asking.kind === 'more_info' ? t('admin.ads.askMore') : t('admin.reject')}
            </button>
          </form>
        </Modal>
      )}
      {removing && (
        <Modal title={t('account.deleteTitle', { id: removing.id })} onClose={() => setRemoving(null)}>
          <p>{t('account.deleteText')}</p>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button type="button" className="btn btn-outline" onClick={() => setRemoving(null)}>
              {t('common.cancel')}
            </button>
            <button
              type="button"
              className="btn bg-kumkum text-paper hover:opacity-90"
              onClick={() => {
                act(() => api.ads.remove(removing.id), t('account.deleted', { id: removing.id }))
                setRemoving(null)
              }}
            >
              {t('account.deleteAd')}
            </button>
          </div>
        </Modal>
      )}
    </AdminShell>
  )
}

/* ------------------------------------------------------------------ requests answered for clients */

export function AdminRequests() {
  const { t, opt, lang } = useT()
  const requests = useStore((s) => s.requests)
  const ads = useStore((s) => s.ads)
  const users = useStore((s) => s.users)
  const act = useAct()
  const rows = requests
    .map((r) => ({ r, ad: ads.find((a) => a.id === r.toAdId), from: users.find((u) => u.id === r.fromUserId) }))
    .filter((x) => x.ad && !x.ad.ownerId)
    .sort((a, b) => (a.r.status === 'pending' ? 0 : 1) - (b.r.status === 'pending' ? 0 : 1))

  return (
    <AdminShell title={t('admin.nav.requests')} lead={t('admin.req.lead')} permission="requests.office">
      {rows.length === 0 ? (
        <Empty icon="love-letter" text={t('admin.req.none')} />
      ) : (
        <ul className="space-y-3">
          {rows.map(({ r, ad, from }) => {
            const theirAd = ads.find((a) => a.ownerId === r.fromUserId)
            return (
              <li key={r.id} className="card flex flex-wrap items-start gap-x-6 gap-y-3 p-4" data-office-request={r.status}>
                <div className="min-w-0 flex-1 basis-56">
                  <p className="text-sm font-semibold text-ink-soft">{t('admin.req.from')}</p>
                  <p className="display text-xl">
                    {from?.name ?? '—'}
                    {from?.dob ? `, ${ageOf(from.dob)}` : ''}
                  </p>
                  <p className="text-[0.9375rem] tabular-nums">{from?.contact}</p>
                  {theirAd && (
                    <Link to={`/ad/${theirAd.id}`} className="link text-sm">
                      {t('req.seeTheirAd', { id: theirAd.id })}
                    </Link>
                  )}
                  {r.message && <p className="mt-2 border-l-2 border-gold pl-3 text-[0.9375rem]">{r.message}</p>}
                </div>
                <div className="min-w-0 flex-1 basis-56">
                  <p className="text-sm font-semibold text-ink-soft">{t('admin.req.client')}</p>
                  <p className="display text-xl">
                    {ad && (
                      <Link to={`/ad/${ad.id}`} className="hover:underline">
                        {adTitle({ ...ad, hideName: false }, opt)}
                      </Link>
                    )}
                  </p>
                  <p className="text-[0.9375rem] tabular-nums">
                    {ad?.id}
                    <span className="mx-2 text-line" aria-hidden="true">
                      |
                    </span>
                    {ad?.contact.phone}
                  </p>
                  <p className="text-sm text-ink-soft">{formatDate(r.createdAt, lang)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {r.status === 'pending' ? (
                    <>
                      <button type="button" onClick={() => act(() => api.requests.respond(r.id, true), t('req.acceptedToast'))} className="btn btn-primary btn-sm">
                        <Check className="h-4 w-4" aria-hidden="true" />
                        {t('admin.req.accept')}
                      </button>
                      <button type="button" onClick={() => act(() => api.requests.respond(r.id, false), t('req.declinedToast'))} className="btn btn-outline btn-sm">
                        <X className="h-4 w-4" aria-hidden="true" />
                        {t('admin.req.decline')}
                      </button>
                    </>
                  ) : (
                    <StateChip state={r.status} />
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </AdminShell>
  )
}

/* ------------------------------------------------------------------ members */

export function AdminMembers() {
  const { t, lang } = useT()
  const user = useCurrentUser()
  const users = useStore((s) => s.users)
  const ads = useStore((s) => s.ads)
  const payments = useStore((s) => s.payments)
  const act = useAct()
  const [q, setQ] = useState('')
  const members = users.filter((u) => u.role === 'member' && (!q.trim() || u.name.toLowerCase().includes(q.trim().toLowerCase()) || u.contact.includes(q.trim().replace(/^0/, ''))))

  return (
    <AdminShell title={t('admin.nav.members')} lead={t('admin.members.lead')} permission="members.view">
      <Field label={t('admin.members.search')} htmlFor="members-q" className="max-w-sm">
        <input id="members-q" className="input" value={q} onChange={(e) => setQ(e.target.value)} />
      </Field>
      <div className="card mt-4 overflow-x-auto">
        <table className="w-full min-w-[40rem] text-left">
          <thead className="border-b border-line text-sm text-ink-soft">
            <tr>
              <th className="px-4 py-3 font-semibold">{t('join.name')}</th>
              <th className="px-4 py-3 font-semibold">{t('join.mobile')}</th>
              <th className="px-4 py-3 font-semibold">{t('field.age')}</th>
              <th className="px-4 py-3 font-semibold">{t('admin.members.joined')}</th>
              <th className="px-4 py-3 text-right font-semibold">{t('admin.nav.ads')}</th>
              <th className="px-4 py-3 text-right font-semibold">{t('admin.members.paid')}</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.id} className={cn('border-b border-line last:border-b-0', m.blocked && 'bg-kumkum-tint/50')}>
                <td className="max-w-64 min-w-40 px-4 py-3 font-medium [overflow-wrap:anywhere]">
                  {m.name}
                  {m.gender && <span className="ml-2 text-sm text-ink-soft">{m.gender === 'female' ? t('join.bride') : t('join.groom')}</span>}
                </td>
                <td className="px-4 py-3 tabular-nums">{m.contact}</td>
                <td className="px-4 py-3 tabular-nums">{m.dob ? ageOf(m.dob) : '—'}</td>
                <td className="px-4 py-3 text-sm">{formatDate(m.createdAt, lang)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{ads.filter((a) => a.ownerId === m.id).length}</td>
                <td className="px-4 py-3 text-right tabular-nums">{formatRupees(payments.filter((p) => p.userId === m.id && p.status === 'approved').reduce((sum, p) => sum + p.amount, 0))}</td>
                <td className="px-4 py-3 text-right">
                  {can(user?.role, 'members.block') && (
                    <button type="button" onClick={() => act(() => api.admin.blockMember(m.id, !m.blocked), t('admin.saved'))} className={cn('btn btn-sm whitespace-nowrap', m.blocked ? 'btn-primary' : 'btn-outline')}>
                      {m.blocked ? t('admin.members.unblock') : t('admin.members.block')}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  )
}

/* ------------------------------------------------------------------ reports */

export function AdminReports() {
  const { t, lang } = useT()
  const reports = useStore((s) => s.reports)
  const act = useAct()
  const open = reports.filter((r) => !r.resolved)
  return (
    <AdminShell title={t('admin.nav.reports')} lead={t('admin.reports.lead')} permission="reports.manage">
      {open.length === 0 ? (
        <Empty icon="shield" text={t('admin.reports.none')} />
      ) : (
        <ul className="space-y-3">
          {open.map((r) => (
            <li key={r.id} className="card flex flex-wrap items-center gap-4 p-4">
              <div className="min-w-0 flex-1 basis-56">
                <p className="font-semibold">
                  <Link to={`/ad/${r.profileId}`} className="link tabular-nums">
                    {r.profileId}
                  </Link>
                </p>
                <p className="text-[0.9375rem] break-words">{r.reason}</p>
                <p className="text-sm text-ink-soft">{formatDate(r.date, lang)}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => act(() => api.ads.resolveReport(r.id, true), t('admin.saved'))} className="btn btn-primary btn-sm">
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  {t('admin.reports.pause')}
                </button>
                <button type="button" onClick={() => act(() => api.ads.resolveReport(r.id, false), t('admin.saved'))} className="btn btn-outline btn-sm">
                  {t('admin.reports.dismiss')}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  )
}
