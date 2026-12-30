import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Copy, Eye, Flag, Hourglass, KeyRound, Lock, Mail, MessageCircle, Pencil, Phone, Printer, Scale, Send, Share2, ShieldCheck } from 'lucide-react'
import type { PayPurpose, Profile } from '../types'
import { useT } from '../i18n'
import { api, attempt, useAccess, type Access } from '../api'
import { toast, useCurrentUser, useProfile, usePublicProfiles, useSettings, useStore } from '../store/useStore'
import { aboutText, adHeadline, adLocation, adTitle, partnerNotes } from '../lib/adText'
import { matchScore } from '../lib/match'
import { ageOf, cn, formatDate, formatRupees, heightLabel, whatsappNumber } from '../lib/utils'
import { AdCard, AdTags, ShortlistButton, useAdActions } from '../components/AdCard'
import { EmptyState, Field, Modal, ProfilePicture } from '../components/ui'
import { LineIcon } from '../components/LineIcon'
import { PaySheet } from '../components/PaySheet'
import { StatusChip } from '../components/status'

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card mt-4 p-5 sm:p-6">
      <h2 className="display text-2xl">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  )
}

/**
 * Label and value pairs. A value can be anything a person typed (an address with no spaces, a long
 * email), so it is always allowed to break inside the box. `stack` puts the label above the value,
 * for the narrow side panel.
 */
function Rows({ rows, stack = false }: { rows: [string, ReactNode][]; stack?: boolean }) {
  const filled = rows.filter(([, value]) => value !== '' && value !== null && value !== undefined)
  return (
    <dl>
      {filled.map(([label, value]) => (
        <div key={label} className={cn('border-b border-line py-2.5 last:border-b-0', !stack && 'grid grid-cols-[minmax(6.5rem,36%)_minmax(0,1fr)] gap-4')}>
          <dt className={cn('text-ink-soft', stack && 'text-sm')}>{label}</dt>
          <dd className="min-w-0 font-medium [overflow-wrap:anywhere]">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function InterestModal({ p, onClose }: { p: Profile; onClose: () => void }) {
  const { t } = useT()
  const [message, setMessage] = useState(t('interest.default'))
  const quick = [t('interest.quick1'), t('interest.quick2'), t('interest.quick3')]
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const result = attempt(() => api.requests.send(p.id, message))
    toast(result.ok ? t('interest.sent', { id: p.id }) : t(`error.${result.code}`), result.ok ? 'ok' : 'error')
    onClose()
  }
  return (
    <Modal title={t('interest.title', { id: p.id })} onClose={onClose}>
      <form onSubmit={submit}>
        <Field label={t('interest.message')} htmlFor="interest-message" hint={t('interest.hint')}>
          <textarea id="interest-message" className="input" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={400} />
        </Field>
        <p className="mt-4 text-sm font-semibold">{t('interest.quick')}</p>
        <div className="mt-2 flex flex-col items-start gap-2">
          {quick.map((q) => (
            <button key={q} type="button" onClick={() => setMessage(q)} className="rounded-xl border border-line px-3 py-2 text-left text-sm hover:bg-gold-tint">
              {q}
            </button>
          ))}
        </div>
        <button type="submit" className="btn btn-primary mt-6 w-full">
          <Send className="h-4 w-4" aria-hidden="true" />
          {t('interest.send')}
        </button>
      </form>
    </Modal>
  )
}

function ReportModal({ p, onClose }: { p: Profile; onClose: () => void }) {
  const { t } = useT()
  const reasons = ['fake', 'married', 'money', 'offensive', 'other'] as const
  const [reason, setReason] = useState<(typeof reasons)[number]>('fake')
  const [details, setDetails] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    api.ads.report(p.id, `${reason}: ${details}`)
    toast(t('report.sent'))
    onClose()
  }
  return (
    <Modal title={t('report.title', { id: p.id })} onClose={onClose}>
      <form onSubmit={submit}>
        <fieldset>
          <legend className="mb-1 text-sm font-semibold">{t('report.reason')}</legend>
          {reasons.map((r) => (
            <label key={r} className="check">
              <input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} />
              {t(`report.${r}`)}
            </label>
          ))}
        </fieldset>
        <Field label={t('report.details')} htmlFor="report-details" optional className="mt-4">
          <textarea id="report-details" className="input" value={details} onChange={(e) => setDetails(e.target.value)} maxLength={500} />
        </Field>
        <button type="submit" className="btn btn-primary mt-5 w-full">
          {t('report.send')}
        </button>
      </form>
    </Modal>
  )
}

function LockedRow({ label }: { label: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-line py-2.5 last:border-b-0">
      <span className="min-w-0 text-ink-soft">{label}</span>
      <span className="flex items-center gap-2 font-medium whitespace-nowrap text-ink-soft select-none" aria-hidden="true">
        <span className="text-sm tracking-[0.12em]">●●● ●●● ●●●●</span>
        <Lock className="h-4 w-4 flex-none text-wine" />
      </span>
    </div>
  )
}

function Waiting({ text }: { text: string }) {
  return (
    <p className="mt-3 flex items-start gap-2.5 rounded-xl bg-gold-tint p-3 text-[0.9375rem] font-medium text-gold-deep">
      <Hourglass className="mt-0.5 h-4 w-4 flex-none" aria-hidden="true" />
      {text}
    </p>
  )
}

function ContactDetails({ p }: { p: Profile }) {
  const { t, opt } = useT()
  return (
    <>
      <Rows
        stack
        rows={[
          [t('field.contactPerson'), p.contact.person || opt('postedBy', p.postedBy)],
          [
            t('field.phone'),
            p.sample ? (
              p.contact.phone
            ) : (
              <a href={`tel:${p.contact.phone.replace(/\s/g, '')}`} className="link flex items-start gap-1.5">
                <Phone className="mt-[0.3em] h-4 w-4 flex-none" aria-hidden="true" />
                <span className="min-w-0">{p.contact.phone}</span>
              </a>
            ),
          ],
          [t('field.address'), p.contact.address ?? ''],
          [
            t('field.email'),
            p.contact.email ? (
              <a href={`mailto:${p.contact.email}`} className="link flex items-start gap-1.5">
                <Mail className="mt-[0.3em] h-4 w-4 flex-none" aria-hidden="true" />
                <span className="min-w-0">{p.contact.email}</span>
              </a>
            ) : (
              ''
            ),
          ],
          [t('field.bestTime'), p.contact.bestTime ?? ''],
        ]}
      />
      {!p.sample && (p.contact.whatsapp || p.contact.phone) && (
        <a
          href={`https://wa.me/${whatsappNumber(p.contact.whatsapp || p.contact.phone)}?text=${encodeURIComponent(`${t('ad.no')} ${p.id}`)}`}
          target="_blank"
          rel="noreferrer"
          className="btn btn-outline mt-3 w-full"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          {t('ad.whatsapp')}
        </a>
      )}
      {p.sample && <p className="mt-3 text-sm text-ink-soft">{t('ad.sampleContact')}</p>}
    </>
  )
}

/** What a member sees beside an ad: send a request, and the locked phone, address and photo */
function ContactPanel({ p, access, onRequest, onPay }: { p: Profile; access: Access; onRequest: () => void; onPay: (purpose: PayPurpose) => void }) {
  const { t, lang } = useT()
  const user = useCurrentUser()
  const settings = useSettings()
  const request = useStore((s) => s.requests.find((r) => r.fromUserId === user?.id && r.toAdId === p.id))
  return (
    <>
      <h2 className="display text-2xl">{t('ad.contactTitle')}</h2>
      {request?.status === 'accepted' ? (
        <div className="mt-3 rounded-xl bg-leaf-tint p-3 text-[0.9375rem]">
          <p className="font-semibold text-leaf">{t('req.accepted')}</p>
          {p.ownerId ? (
            <Link to={`/messages/${request.id}`} className="btn btn-primary mt-2.5 w-full">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {t('chat.open')}
            </Link>
          ) : (
            <p className="mt-1">{t('req.acceptedOffice')}</p>
          )}
        </div>
      ) : request?.status === 'declined' ? (
        <p className="mt-3 rounded-xl bg-ivory p-3 text-[0.9375rem] text-ink-soft">{t('req.declined')}</p>
      ) : request ? (
        <div className="mt-3 rounded-xl bg-gold-tint p-3 text-[0.9375rem]">
          <p className="font-semibold text-gold-deep">{t('interest.sentOn', { date: formatDate(request.createdAt, lang) })}</p>
          <p className="mt-0.5">{p.ownerId ? t('req.waiting') : t('req.waitingOffice')}</p>
          <button
            type="button"
            onClick={() => {
              api.requests.withdraw(request.id)
              toast(t('interest.withdrawn'))
            }}
            className="link mt-1 text-sm"
          >
            {t('interest.withdraw')}
          </button>
        </div>
      ) : (
        <>
          <button type="button" onClick={onRequest} className="btn btn-primary mt-4 w-full">
            <Send className="h-4 w-4" aria-hidden="true" />
            {t('interest.send')}
          </button>
          <p className="mt-2 text-sm text-ink-soft">{t('req.explain', { n: settings.chatLimit })}</p>
        </>
      )}

      <div className="mt-4 border-t border-line pt-3">
        {access.contact === 'open' ? (
          <ContactDetails p={p} />
        ) : (
          <>
            <LockedRow label={t('field.phone')} />
            <LockedRow label={t('field.address')} />
            {access.contact === 'pending' ? (
              <Waiting text={t('lock.contactPending')} />
            ) : (
              <button type="button" onClick={() => onPay('contact')} className="btn btn-gold mt-3 w-full">
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                {t('lock.unlockContact', { amount: formatRupees(settings.fees.contact) })}
              </button>
            )}
          </>
        )}
        {access.photo === 'locked' && (
          <button type="button" onClick={() => onPay('photo')} className="btn btn-outline mt-2.5 w-full">
            <Eye className="h-4 w-4" aria-hidden="true" />
            {t('lock.unlockPhoto', { amount: formatRupees(settings.fees.photo) })}
          </button>
        )}
        {access.photo === 'pending' && <Waiting text={t('lock.photoPending')} />}
        {access.photo === 'ask' && (
          <p className="mt-3 flex items-start gap-2.5 text-sm text-ink-soft">
            <Lock className="mt-0.5 h-4 w-4 flex-none text-wine" aria-hidden="true" />
            {t('lock.photoAsk')}
          </p>
        )}
      </div>
    </>
  )
}

/** Shown to a visitor who has not joined, in place of the full ad */
function JoinWall({ p }: { p: Profile }) {
  const { t, opt } = useT()
  const next = encodeURIComponent(`/ad/${p.id}`)
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="card p-6 text-center sm:p-9">
        <div className="arch-ring mx-auto w-32">
          <ProfilePicture p={p} className="arch aspect-[4/5]" label={false} />
        </div>
        <p className="mt-4 font-semibold text-ink-soft tabular-nums">
          {t('ad.no')} {p.id}
        </p>
        <h1 className="display mt-1 text-4xl">{adTitle(p, opt)}</h1>
        <p className="mt-1 text-lg text-ink-soft">{adLocation(p, opt)}</p>
        <p className="mt-2 text-lg">{adHeadline(p, t)}.</p>
        <div className="mx-auto mt-6 max-w-md rounded-2xl bg-gold-tint p-5">
          <LineIcon name="locked-key" className="mx-auto h-14 w-14" />
          <p className="display mt-2 text-2xl">{t('wall.title')}</p>
          <p className="mt-1 text-ink-soft">{t('wall.text')}</p>
          <Link to={`/sign-in?mode=register&next=${next}`} className="btn btn-primary mt-4 w-full">
            {t('join.cta')}
          </Link>
          <Link to={`/sign-in?next=${next}`} className="btn btn-quiet mt-1.5 w-full">
            {t('join.haveAccount')}
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function AdDetail() {
  const { id } = useParams()
  const { t } = useT()
  const p = useProfile(id)
  const user = useCurrentUser()
  const settings = useSettings()
  const own = Boolean(p?.ownerId && p.ownerId === user?.id)
  const staff = user?.role === 'staff' || user?.role === 'admin' || user?.role === 'super'

  if (!p || (p.status !== 'active' && !own && !staff)) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState title={t('ad.missing.title')} text={t('ad.missing.text')}>
          <Link to="/search" className="btn btn-primary">
            {t('nav.search')}
          </Link>
        </EmptyState>
      </div>
    )
  }
  if (!user && !settings.guestsCanOpenAds) return <JoinWall p={p} />
  return <AdView key={p.id} p={p} own={own} />
}

function AdView({ p, own }: { p: Profile; own: boolean }) {
  const { t, opt, lang } = useT()
  const navigate = useNavigate()
  const location = useLocation()
  const user = useCurrentUser()
  const all = usePublicProfiles()
  const prefs = useStore((s) => s.prefs)
  const addRecent = useStore((s) => s.addRecent)
  const access = useAccess(p)
  const showCaste = useStore((s) => s.settings.showCaste)
  const branch = useStore((s) => s.branches.find((b) => b.id === p.branchId))
  const [modal, setModal] = useState<'interest' | 'report' | null>(null)
  const [pay, setPay] = useState<PayPurpose | null>(null)

  useEffect(() => {
    addRecent(p.id)
  }, [p.id, addRecent])

  const similar = useMemo(() => {
    const age = ageOf(p.dob)
    return all
      .filter((o) => o.id !== p.id && o.gender === p.gender)
      .map((o) => ({ o, d: Math.abs(ageOf(o.dob) - age) + (o.religion === p.religion ? 0 : 6) + (o.district === p.district ? 0 : 2) + (o.profession === p.profession ? 0 : 1) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 3)
      .map((x) => x.o)
  }, [all, p])

  const actions = useAdActions(p)
  const score = matchScore(p, prefs)
  const title = adTitle(p, opt)
  const about = aboutText(p, lang)
  const notes = partnerNotes(p, lang)
  const url = typeof window !== 'undefined' ? window.location.href : ''
  const shareText = `${title}: ${adHeadline(p, t)}. ${t('ad.no')} ${p.id}`
  const h = p.horoscope
  const showHoroscope = Boolean(h.lagna || h.nakath || h.gana || h.matchRequired || h.birthTime || h.birthPlace)

  const needSignIn = (then: () => void) => {
    if (user) return then()
    toast(t('auth.needSignIn'))
    navigate(`/sign-in?next=${encodeURIComponent(location.pathname)}`)
  }
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: shareText, url })
      } catch {
        /* closed by the visitor */
      }
    } else copyLink()
  }
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url)
      toast(t('ad.linkCopied'))
    } catch {
      toast(t('ad.linkCopyFailed'), 'error')
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <button type="button" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/search'))} className="no-print btn btn-quiet -ml-2">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('ad.back')}
      </button>

      {p.status !== 'active' && (
        <p className="card mt-3 flex flex-wrap items-center gap-2.5 border-gold bg-gold-tint p-3.5 font-medium">
          <StatusChip status={p.status} />
          {p.status === 'paused' ? t('ad.pausedNote') : t('ad.notLiveNote')}
        </p>
      )}

      <div className="mt-3 lg:grid lg:grid-cols-[minmax(0,1fr)_21.5rem] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-8">
        <div className={cn('card p-5 sm:p-6 lg:col-start-1', p.featured && 'card-featured')}>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <span className="relative inline-block font-semibold text-ink-soft tabular-nums">
              {t('ad.no')} {p.id}
            </span>
            <span className="flex flex-wrap items-center gap-1.5">
              <AdTags p={p} />
            </span>
          </div>
          <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:gap-6">
            <div data-ad-photo className="w-40 flex-none self-start overflow-hidden rounded-xl [container-type:inline-size] sm:w-52">
              <ProfilePicture p={p} className="aspect-[4/5]" />
            </div>
            <div className="min-w-0">
              <h1 className="display text-3xl [overflow-wrap:anywhere] sm:text-4xl">{title}</h1>
              <p className="mt-1 text-lg text-ink-soft">{adLocation(p, opt)}</p>
              <p className="mt-3 text-lg">{adHeadline(p, t)}.</p>
              {score !== null && <p className="tag mt-3 bg-gold-tint text-[0.875rem] text-gold-deep">{t('match.withPrefs', { n: score })}</p>}
              <p className="mt-3 text-sm text-ink-soft">
                {t('ad.postedOn', { date: formatDate(p.createdAt, lang) })}
                <span className="mx-2 text-line" aria-hidden="true">
                  |
                </span>
                {t('field.postedBy')}: {opt('postedBy', p.postedBy)}
              </p>
            </div>
          </div>
          <dl className="mt-6 grid grid-cols-2 border-t border-line sm:grid-cols-4">
            {(
              [
                [t('field.age'), t('ad.ageYears', { n: ageOf(p.dob) })],
                [t('field.height'), heightLabel(p.heightCm)],
                [t('field.religion'), opt('religion', p.religion)],
                [t('field.maritalStatus'), opt('maritalStatus', p.maritalStatus)],
              ] as const
            ).map(([label, value], i) => (
              <div key={label} className={cn('border-b border-line py-3 pr-3 sm:border-b-0', i % 2 === 1 && 'pl-4 sm:pl-0', i > 0 && 'sm:border-l sm:pl-4', i % 2 === 1 && 'border-l')}>
                <dt className="text-sm text-ink-soft">{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <aside id="contact" className="mt-4 scroll-mt-24 lg:sticky lg:top-20 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0">
          <div className="card no-print border-line p-5">
            {own ? (
              <>
                <h2 className="display text-2xl">{t('ad.yours')}</h2>
                <p className="mt-1 text-ink-soft">{t('ad.yoursText')}</p>
                <Link to={`/post/${p.id}`} className="btn btn-primary mt-4 w-full">
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  {t('ad.edit')}
                </Link>
                <Link to="/account" className="btn btn-outline mt-2.5 w-full">
                  {t('account.myAds')}
                </Link>
              </>
            ) : access.staff ? (
              <>
                <h2 className="display text-2xl">{t('ad.officeView')}</h2>
                <p className="mt-1 text-sm text-ink-soft">
                  {t(`source.${p.source ?? 'site'}`)}
                  {branch ? `, ${branch.name}` : ''}
                </p>
                <div className="mt-3 border-t border-line pt-2">
                  <ContactDetails p={p} />
                </div>
                <Link to={`/post/${p.id}`} className="btn btn-primary mt-4 w-full">
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  {t('ad.edit')}
                </Link>
                <Link to={`/admin/ads?q=${p.id}`} className="btn btn-outline mt-2.5 w-full">
                  {t('admin.openInAdmin')}
                </Link>
              </>
            ) : (
              <ContactPanel p={p} access={access} onRequest={() => needSignIn(() => setModal('interest'))} onPay={(purpose) => needSignIn(() => setPay(purpose))} />
            )}

            <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
              <ShortlistButton p={p} actions={actions} className="!min-h-11 flex-auto whitespace-nowrap" />
              <button type="button" onClick={actions.onCompare} aria-pressed={actions.comparing} className={cn('btn btn-sm !min-h-11 flex-auto whitespace-nowrap', actions.comparing ? 'border-wine bg-wine text-paper' : 'btn-outline')}>
                <Scale className="h-4 w-4" aria-hidden="true" />
                {actions.comparing ? t('compare.added') : t('compare.tick')}
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-x-1">
              <button type="button" onClick={share} className="btn btn-quiet btn-sm">
                <Share2 className="h-4 w-4" aria-hidden="true" />
                {t('ad.share')}
              </button>
              <a href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${url}`)}`} target="_blank" rel="noreferrer" className="btn btn-quiet btn-sm">
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp
              </a>
              <button type="button" onClick={copyLink} className="btn btn-quiet btn-sm">
                <Copy className="h-4 w-4" aria-hidden="true" />
                {t('ad.copyLink')}
              </button>
              <button type="button" onClick={() => window.print()} className="btn btn-quiet btn-sm">
                <Printer className="h-4 w-4" aria-hidden="true" />
                {t('ad.print')}
              </button>
              {!own && (
                <button type="button" onClick={() => setModal('report')} className="btn btn-quiet btn-sm !text-kumkum hover:!bg-kumkum-tint">
                  <Flag className="h-4 w-4" aria-hidden="true" />
                  {t('report.open')}
                </button>
              )}
            </div>
          </div>
          <p className="no-print mt-3 flex gap-2.5 px-1 text-sm text-ink-soft">
            <ShieldCheck className="mt-0.5 h-5 w-5 flex-none text-wine" aria-hidden="true" />
            <span>
              {t('ad.safetyNote')}{' '}
              <Link to="/help#safety" className="link">
                {t('footer.safety')}
              </Link>
            </span>
          </p>
        </aside>

        <div className="lg:col-start-1">
          {about && (
            <Block title={p.postedBy === 'self' ? t('ad.aboutSelf') : p.gender === 'female' ? t('ad.aboutBride') : t('ad.aboutGroom')}>
              <p className="max-w-[65ch] text-[1.0625rem] whitespace-pre-line">{about}</p>
            </Block>
          )}

          <Block title={t('ad.section.personal')}>
            <Rows
              rows={[
                [t('field.ethnicity'), opt('ethnicity', p.ethnicity)],
                [t('field.motherTongue'), opt('motherTongue', p.motherTongue)],
                [t('field.caste'), showCaste ? (p.caste ?? '') : ''],
                [t('field.district'), opt('district', p.district)],
                [t('field.city'), p.city ?? ''],
                [t('field.country'), opt('country', p.country)],
                [t('field.diet'), opt('diet', p.diet)],
                [t('field.drinking'), opt('habit', p.drinking)],
                [t('field.smoking'), opt('habit', p.smoking)],
              ]}
            />
          </Block>

          <Block title={t('ad.section.work')}>
            <Rows
              rows={[
                [t('field.education'), opt('education', p.education)],
                [t('field.profession'), opt('profession', p.profession)],
                [t('field.workplace'), p.workplace ?? ''],
              ]}
            />
          </Block>

          <Block title={t('ad.section.family')}>
            <Rows
              rows={[
                [t('field.father'), opt('profession', p.family.fatherOccupation)],
                [t('field.mother'), opt('profession', p.family.motherOccupation)],
                [t('field.siblings'), t('ad.siblings', { b: p.family.brothers, s: p.family.sisters })],
                [t('field.familyNotes'), p.family.notes ?? ''],
              ]}
            />
          </Block>

          {showHoroscope && (
            <Block title={t('ad.section.horoscope')}>
              <Rows
                rows={[
                  [t('field.lagna'), opt('lagna', h.lagna)],
                  [t('field.nakath'), opt('nakath', h.nakath)],
                  [t('field.gana'), opt('gana', h.gana)],
                  [t('field.kuja'), h.kuja ? opt('ynu', h.kuja) : ''],
                  [t('field.birthTime'), h.birthTime ?? ''],
                  [t('field.birthPlace'), h.birthPlace ?? ''],
                  [t('field.horoMatch'), h.matchRequired ? t('filter.horoRequired') : t('filter.horoNotRequired')],
                ]}
              />
            </Block>
          )}

          <Block title={t('ad.section.partner')}>
            {notes && <p className="mb-3 max-w-[65ch] text-[1.0625rem] whitespace-pre-line">{notes}</p>}
            <Rows
              rows={[
                [t('field.age'), `${p.partner.ageMin} – ${p.partner.ageMax}`],
                [t('field.minHeight'), p.partner.heightMin ? heightLabel(p.partner.heightMin) : ''],
                [t('field.religion'), p.partner.religions.length ? p.partner.religions.map((r) => opt('religion', r)).join(', ') : t('common.any')],
                [t('field.minEducation'), p.partner.minEducation ? opt('education', p.partner.minEducation) : ''],
                [t('field.maritalStatus'), p.partner.maritalStatus.length ? p.partner.maritalStatus.map((m) => opt('maritalStatus', m)).join(', ') : t('common.any')],
                [t('filter.livingIn'), p.partner.livingIn === 'lk' ? t('filter.inLanka') : p.partner.livingIn === 'abroad' ? t('filter.abroad') : t('filter.anywhere')],
              ]}
            />
          </Block>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="no-print mt-12">
          <h2 className="display text-3xl">{t('ad.similar')}</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((o) => (
              <AdCard key={o.id} p={o} />
            ))}
          </div>
        </section>
      )}

      {modal === 'interest' && <InterestModal p={p} onClose={() => setModal(null)} />}
      {modal === 'report' && <ReportModal p={p} onClose={() => setModal(null)} />}
      {pay && <PaySheet purpose={pay} ad={p} onClose={() => setPay(null)} />}
    </div>
  )
}
