/**
 * REQUESTS AND CHAT
 * -----------------
 * A member sends a request. The other side is told, and nothing more happens until they accept.
 * After that the two may exchange a small number of messages here (the limit is set in
 * Admin > Settings) and then move to WhatsApp, each sharing a number only if they choose to.
 */
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check, Flag, MessageCircle, Send, X } from 'lucide-react'
import type { ChatRequest, Profile, User } from '../types'
import { useT } from '../i18n'
import { api, attempt, chatUsage } from '../api'
import { toast, useCurrentUser, useStore } from '../store/useStore'
import { adTitle } from '../lib/adText'
import { ageOf, cn, formatDate, isPhone, whatsappNumber } from '../lib/utils'
import { LineIcon } from '../components/LineIcon'
import { StateChip } from '../components/status'
import { Avatar, EmptyState, Field, Modal, PageHead } from '../components/ui'

function useChatData() {
  const user = useCurrentUser()
  const requests = useStore((s) => s.requests)
  const ads = useStore((s) => s.ads)
  const users = useStore((s) => s.users)
  return useMemo(() => {
    const myAds = new Set(ads.filter((a) => a.ownerId === user?.id).map((a) => a.id))
    const adOf = (id: string) => ads.find((a) => a.id === id)
    const userOf = (id: string) => users.find((u) => u.id === id)
    const firstAdOf = (userId: string) => ads.find((a) => a.ownerId === userId && a.status === 'active')
    return {
      received: requests.filter((r) => myAds.has(r.toAdId)),
      sent: requests.filter((r) => r.fromUserId === user?.id),
      adOf,
      userOf,
      firstAdOf,
    }
  }, [requests, ads, users, user?.id])
}

function PersonLine({ person, ad }: { person?: User; ad?: Profile }) {
  const { t } = useT()
  return (
    <>
      <p className="display text-xl">
        {person?.name ?? '—'}
        {person?.dob ? `, ${ageOf(person.dob)}` : ''}
      </p>
      {ad ? (
        <Link to={`/ad/${ad.id}`} className="link text-sm">
          {t('req.seeTheirAd', { id: ad.id })}
        </Link>
      ) : (
        <p className="text-sm text-ink-soft">{t('req.noAdYet')}</p>
      )}
    </>
  )
}

function RequestLists() {
  const { t, opt, lang } = useT()
  const { received, sent, adOf, userOf, firstAdOf } = useChatData()
  const respond = (r: ChatRequest, accept: boolean) => {
    const result = attempt(() => api.requests.respond(r.id, accept))
    toast(result.ok ? (accept ? t('req.acceptedToast') : t('req.declinedToast')) : t(`error.${result.code}`), result.ok ? 'ok' : 'error')
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <PageHead title={t('nav.messages')} lead={t('req.lead')} />

      <h2 className="display mt-8 text-3xl">{t('req.received')}</h2>
      {received.length === 0 ? (
        <p className="card mt-3 p-5 text-ink-soft">{t('req.noneReceived')}</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {received.map((r) => {
            const person = userOf(r.fromUserId)
            const theirAd = firstAdOf(r.fromUserId)
            return (
              <li key={r.id} className="card flex flex-wrap items-start gap-4 p-4" data-request={r.status}>
                {theirAd ? <Avatar p={theirAd} size="sm" /> : <LineIcon name="love-letter" className="h-12 w-12 flex-none" />}
                <div className="min-w-0 flex-1 basis-56">
                  <PersonLine person={person} ad={theirAd} />
                  <p className="mt-1 text-sm text-ink-soft">
                    {t('req.forAd', { id: r.toAdId })}
                    <span className="mx-2 text-line" aria-hidden="true">
                      |
                    </span>
                    {formatDate(r.createdAt, lang)}
                  </p>
                  {r.message && <p className="mt-2 border-l-2 border-gold pl-3 text-[0.9375rem]">{r.message}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {r.status === 'pending' ? (
                    <>
                      <button type="button" onClick={() => respond(r, true)} className="btn btn-primary btn-sm">
                        <Check className="h-4 w-4" aria-hidden="true" />
                        {t('req.accept')}
                      </button>
                      <button type="button" onClick={() => respond(r, false)} className="btn btn-outline btn-sm">
                        <X className="h-4 w-4" aria-hidden="true" />
                        {t('req.decline')}
                      </button>
                    </>
                  ) : (
                    <>
                      <StateChip state={r.status} />
                      {r.status === 'accepted' && (
                        <Link to={`/messages/${r.id}`} className="btn btn-primary btn-sm">
                          <MessageCircle className="h-4 w-4" aria-hidden="true" />
                          {t('chat.open')}
                        </Link>
                      )}
                    </>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <h2 className="display mt-10 text-3xl">{t('req.sent')}</h2>
      {sent.length === 0 ? (
        <EmptyState title={t('req.noneSent.title')} text={t('req.noneSent.text')}>
          <Link to="/search" className="btn btn-primary">
            {t('nav.search')}
          </Link>
        </EmptyState>
      ) : (
        <ul className="mt-3 space-y-3">
          {sent.map((r) => {
            const ad = adOf(r.toAdId)
            return (
              <li key={r.id} className="card flex flex-wrap items-start gap-4 p-4" data-request={r.status}>
                {ad && <Avatar p={ad} size="sm" />}
                <div className="min-w-0 flex-1 basis-56">
                  <p className="display text-xl">
                    {ad ? (
                      <Link to={`/ad/${ad.id}`} className="hover:underline">
                        {adTitle(ad, opt)}
                      </Link>
                    ) : (
                      r.toAdId
                    )}
                  </p>
                  <p className="text-sm text-ink-soft">
                    {t('ad.no')} {r.toAdId}
                    <span className="mx-2 text-line" aria-hidden="true">
                      |
                    </span>
                    {t('interest.sentOn', { date: formatDate(r.createdAt, lang) })}
                  </p>
                  {r.status === 'accepted' && !ad?.ownerId && <p className="mt-1.5 text-[0.9375rem]">{t('req.acceptedOffice')}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StateChip state={r.status} />
                  {r.status === 'accepted' && ad?.ownerId && (
                    <Link to={`/messages/${r.id}`} className="btn btn-primary btn-sm">
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      {t('chat.open')}
                    </Link>
                  )}
                  {r.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => {
                        api.requests.withdraw(r.id)
                        toast(t('interest.withdrawn'))
                      }}
                      className="btn btn-outline btn-sm"
                    >
                      {t('interest.withdraw')}
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

function Thread({ request }: { request: ChatRequest }) {
  const { t, opt, lang } = useT()
  const user = useCurrentUser()
  const { adOf, userOf, firstAdOf } = useChatData()
  const allMessages = useStore((s) => s.messages)
  const settings = useStore((s) => s.settings)
  const notices = useStore((s) => s.notices)
  const [text, setText] = useState('')
  const [sharing, setSharing] = useState(false)
  const [number, setNumber] = useState('')
  const end = useRef<HTMLDivElement>(null)

  const ad = adOf(request.toAdId)
  const iAsked = request.fromUserId === user?.id
  const other = iAsked ? (ad?.ownerId ? userOf(ad.ownerId) : undefined) : userOf(request.fromUserId)
  const otherAd = iAsked ? ad : firstAdOf(request.fromUserId)
  const messages = useMemo(() => allMessages.filter((m) => m.requestId === request.id), [allMessages, request.id])
  const usage = chatUsage(request.id, user?.id ?? '', { messages: allMessages, settings })
  const myAd = user ? firstAdOf(user.id) : undefined
  const unread = notices.filter((n) => n.userId === user?.id && n.requestId === request.id && !n.read).map((n) => n.id)
  const unreadKey = unread.join(',')

  useEffect(() => {
    if (unreadKey) api.notices.read(unreadKey.split(','))
  }, [unreadKey])
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' })
  }, [messages.length])

  const send = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    const result = attempt(() => api.messages.send(request.id, text))
    if (!result.ok) return toast(t(`error.${result.code}`), 'error')
    setText('')
  }
  const openShare = () => {
    setNumber(myAd?.contact.whatsapp || myAd?.contact.phone || (user && isPhone(user.contact) ? `0${user.contact}` : ''))
    setSharing(true)
  }
  const share = (e: FormEvent) => {
    e.preventDefault()
    if (!isPhone(number)) return toast(t('form.phoneInvalid'), 'error')
    const result = attempt(() => api.messages.send(request.id, number, 'whatsapp'))
    if (!result.ok) return toast(t(`error.${result.code}`), 'error')
    setSharing(false)
  }
  const report = () => {
    if (!otherAd) return
    api.ads.report(otherAd.id, `chat: ${request.id}`)
    toast(t('report.sent'))
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <Link to="/messages" className="btn btn-quiet -ml-2">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('nav.messages')}
      </Link>
      <div className="card mt-3 overflow-hidden">
        <header className="flex flex-wrap items-center gap-3 border-b border-line bg-gold-tint/60 p-4">
          {otherAd && <Avatar p={otherAd} size="sm" />}
          <div className="min-w-0 flex-1">
            <p className="display text-2xl">{iAsked && ad ? adTitle(ad, opt) : `${other?.name ?? ''}${other?.dob ? `, ${ageOf(other.dob)}` : ''}`}</p>
            {otherAd && (
              <Link to={`/ad/${otherAd.id}`} className="link text-sm">
                {t('req.seeTheirAd', { id: otherAd.id })}
              </Link>
            )}
          </div>
          <button type="button" onClick={report} className="btn btn-quiet btn-sm !text-kumkum hover:!bg-kumkum-tint">
            <Flag className="h-4 w-4" aria-hidden="true" />
            {t('report.open')}
          </button>
        </header>

        <p className="flex items-start gap-2.5 border-b border-line px-4 py-3 text-sm text-ink-soft">
          <LineIcon name="shield" bare className="h-5 w-5 flex-none" />
          {t('chat.conduct')}
        </p>

        <div className="max-h-[52vh] min-h-48 space-y-2.5 overflow-y-auto p-4" aria-live="polite">
          {messages.length === 0 && <p className="py-8 text-center text-ink-soft">{t('chat.empty')}</p>}
          {messages.map((m) => {
            const mine = m.fromUserId === user?.id
            return (
              <div key={m.id} className={cn('flex', mine ? 'justify-end' : 'justify-start')}>
                <div className={cn('max-w-[82%] rounded-2xl px-3.5 py-2.5', mine ? 'rounded-br-md bg-wine text-paper' : 'rounded-bl-md bg-ivory')} data-message={m.kind}>
                  {m.kind === 'whatsapp' ? (
                    <>
                      <p className="text-sm opacity-80">{mine ? t('chat.youShared') : t('chat.theyShared')}</p>
                      <p className="text-lg font-semibold tabular-nums">{m.text}</p>
                      {!mine && (
                        <a href={`https://wa.me/${whatsappNumber(m.text)}`} target="_blank" rel="noreferrer" className="btn btn-gold btn-sm mt-2">
                          <MessageCircle className="h-4 w-4" aria-hidden="true" />
                          {t('ad.whatsapp')}
                        </a>
                      )}
                    </>
                  ) : (
                    <p className="break-words whitespace-pre-line">{m.text}</p>
                  )}
                  <p className={cn('mt-1 text-[0.6875rem]', mine ? 'text-paper/70' : 'text-ink-soft')}>{formatDate(m.at, lang)}</p>
                </div>
              </div>
            )
          })}
          <div ref={end} />
        </div>

        <div className="border-t border-line p-4">
          {usage.left > 0 ? (
            <form onSubmit={send} className="flex items-end gap-2">
              <label className="min-w-0 flex-1">
                <span className="sr-only">{t('interest.message')}</span>
                <textarea
                  className="input !min-h-12"
                  rows={1}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) send(e)
                  }}
                  maxLength={500}
                  placeholder={t('chat.placeholder')}
                />
              </label>
              <button type="submit" className="btn btn-primary !min-h-12" disabled={!text.trim()}>
                <Send className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">{t('chat.send')}</span>
              </button>
            </form>
          ) : (
            <div className="rounded-xl bg-gold-tint p-3.5" data-chat-limit>
              <p className="font-semibold">{t('chat.limitTitle', { n: usage.limit })}</p>
              <p className="mt-0.5 text-[0.9375rem]">{t('chat.limitText')}</p>
            </div>
          )}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-ink-soft" data-chat-left={usage.left}>
              {t('chat.left', { n: usage.left, limit: usage.limit })}
            </p>
            <button type="button" onClick={openShare} className="btn btn-outline btn-sm">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {t('chat.shareWhatsapp')}
            </button>
          </div>
        </div>
      </div>

      {sharing && (
        <Modal title={t('chat.shareWhatsapp')} onClose={() => setSharing(false)}>
          <form onSubmit={share}>
            <p className="text-ink-soft">{t('chat.shareText')}</p>
            <Field label={t('field.whatsapp')} htmlFor="share-number" className="mt-4" hint="07X XXX XXXX">
              <input id="share-number" className="input" type="tel" inputMode="tel" value={number} onChange={(e) => setNumber(e.target.value)} maxLength={20} />
            </Field>
            <button type="submit" className="btn btn-primary mt-5 w-full">
              {t('chat.shareConfirm')}
            </button>
          </form>
        </Modal>
      )}
    </div>
  )
}

export default function Messages() {
  const { id } = useParams()
  const { t } = useT()
  const user = useCurrentUser()
  const request = useStore((s) => (id ? s.requests.find((r) => r.id === id) : undefined))
  const ad = useStore((s) => (request ? s.ads.find((a) => a.id === request.toAdId) : undefined))
  if (!id) return <RequestLists />
  const mine = request && request.status === 'accepted' && ad?.ownerId && (request.fromUserId === user?.id || ad.ownerId === user?.id)
  if (!request || !mine) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState title={t('chat.missing')}>
          <Link to="/messages" className="btn btn-primary">
            {t('nav.messages')}
          </Link>
        </EmptyState>
      </div>
    )
  }
  return <Thread key={request.id} request={request} />
}
