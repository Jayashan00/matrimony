import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Copy, Flag, Mail, MessageCircle, Pencil, Phone, Printer, Scale, Send, Share2, ShieldCheck } from 'lucide-react'
import type { Profile } from '../types'
import { useT } from '../i18n'
import { toast, useCurrentUser, useProfile, usePublicProfiles, useStore } from '../store/useStore'
import { aboutText, adHeadline, adLocation, adTitle, partnerNotes } from '../lib/adText'
import { matchScore } from '../lib/match'
import { ageOf, cn, formatDate, heightLabel, whatsappNumber } from '../lib/utils'
import { AdCard, AdTags, ShortlistButton, useAdActions } from '../components/AdCard'
import { EmptyState, Field, Modal, ProfilePicture } from '../components/ui'

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card mt-4 p-5 sm:p-6">
      <h2 className="display text-2xl">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  )
}

function Rows({ rows }: { rows: [string, ReactNode][] }) {
  const filled = rows.filter(([, value]) => value !== '' && value !== null && value !== undefined)
  return (
    <dl>
      {filled.map(([label, value]) => (
        <div key={label} className="grid grid-cols-[minmax(7.5rem,38%)_1fr] gap-4 border-b border-line py-2.5 last:border-b-0">
          <dt className="text-ink-soft">{label}</dt>
          <dd className="font-medium break-words">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function InterestModal({ p, onClose }: { p: Profile; onClose: () => void }) {
  const { t } = useT()
  const sendInterest = useStore((s) => s.sendInterest)
  const [message, setMessage] = useState(t('interest.default'))
  const quick = [t('interest.quick1'), t('interest.quick2'), t('interest.quick3')]
  const submit = (e: FormEvent) => {
    e.preventDefault()
    sendInterest(p.id, message)
    toast(t('interest.sent', { id: p.id }))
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
  const reportAd = useStore((s) => s.reportAd)
  const reasons = ['fake', 'married', 'money', 'offensive', 'other'] as const
  const [reason, setReason] = useState<(typeof reasons)[number]>('fake')
  const [details, setDetails] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    reportAd(p.id, `${reason}: ${details}`)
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

export default function AdDetail() {
  const { id } = useParams()
  const { t } = useT()
  const p = useProfile(id)
  const user = useCurrentUser()
  const own = Boolean(p?.ownerId && p.ownerId === user?.id)

  if (!p || (p.status === 'paused' && !own)) {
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
  const interest = useStore((s) => s.interests.find((i) => i.profileId === p.id))
  const withdrawInterest = useStore((s) => s.withdrawInterest)
  const [modal, setModal] = useState<'interest' | 'report' | null>(null)
  const [contactShown, setContactShown] = useState(false)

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

      {p.status === 'paused' && <p className="card mt-3 border-gold bg-gold-tint p-3.5 font-medium">{t('ad.pausedNote')}</p>}

      <div className="mt-3 lg:grid lg:grid-cols-[1fr_21.5rem] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-8">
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
            <div className="arch-ring w-40 flex-none self-start sm:w-48">
              <ProfilePicture p={p} own={own} className="arch aspect-[4/5]" />
            </div>
            <div className="min-w-0">
              <h1 className="display text-4xl break-words sm:text-5xl">{title}</h1>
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

        <aside className="mt-4 lg:sticky lg:top-20 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0">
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
            ) : (
              <>
                <h2 className="display text-2xl">{t('ad.contactTitle')}</h2>
                {interest ? (
                  <div className="mt-3 rounded-xl bg-gold-tint p-3 text-[0.9375rem]">
                    <p className="font-semibold text-gold-deep">{t('interest.sentOn', { date: formatDate(interest.date, lang) })}</p>
                    <button type="button" onClick={() => withdrawInterest(p.id)} className="link mt-1 text-sm">
                      {t('interest.withdraw')}
                    </button>
                  </div>
                ) : (
                  <button type="button" onClick={() => needSignIn(() => setModal('interest'))} className="btn btn-primary mt-4 w-full">
                    <Send className="h-4 w-4" aria-hidden="true" />
                    {t('interest.send')}
                  </button>
                )}
                {contactShown ? (
                  <div className="mt-4 border-t border-line pt-4">
                    <Rows
                      rows={[
                        [t('field.contactPerson'), p.contact.person || opt('postedBy', p.postedBy)],
                        [
                          t('field.phone'),
                          p.sample ? (
                            p.contact.phone
                          ) : (
                            <a href={`tel:${p.contact.phone.replace(/\s/g, '')}`} className="link inline-flex items-center gap-1.5">
                              <Phone className="h-4 w-4" aria-hidden="true" />
                              {p.contact.phone}
                            </a>
                          ),
                        ],
                        [
                          t('field.email'),
                          p.contact.email ? (
                            <a href={`mailto:${p.contact.email}`} className="link inline-flex items-center gap-1.5">
                              <Mail className="h-4 w-4" aria-hidden="true" />
                              {p.contact.email}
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
                  </div>
                ) : (
                  <button type="button" onClick={() => needSignIn(() => setContactShown(true))} className="btn btn-outline mt-2.5 w-full">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    {t('ad.showContact')}
                  </button>
                )}
              </>
            )}

            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-4">
              <ShortlistButton p={p} actions={actions} className="!min-h-11" />
              <button type="button" onClick={actions.onCompare} aria-pressed={actions.comparing} className={cn('btn btn-sm !min-h-11', actions.comparing ? 'border-wine bg-wine text-paper' : 'btn-outline')}>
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
                [t('field.caste'), p.caste ?? ''],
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
    </div>
  )
}
