import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell } from 'lucide-react'
import type { Notice } from '../types'
import { useT } from '../i18n'
import { api } from '../api'
import { useCurrentUser, useStore } from '../store/useStore'
import { cn, formatDate } from '../lib/utils'
import { LineIcon, type IconName } from './LineIcon'

const ICON: Record<Notice['type'], IconName> = {
  request_new: 'love-letter',
  request_accepted: 'heart-hands',
  request_declined: 'envelope',
  message_new: 'speech',
  payment_approved: 'check',
  payment_rejected: 'warning',
  ad_approved: 'party',
  ad_more_info: 'memo',
  ad_rejected: 'warning',
}

const targetOf = (n: Notice) =>
  n.type === 'request_new' ? '/messages' : n.type === 'message_new' && n.requestId ? `/messages/${n.requestId}` : n.type === 'ad_more_info' || n.type === 'ad_rejected' ? '/account' : n.adId ? `/ad/${n.adId}` : '/account'

/** The bell in the header: what has happened to this member's requests, payments and ads */
export function NoticeBell({ className }: { className?: string }) {
  const { t, lang } = useT()
  const navigate = useNavigate()
  const user = useCurrentUser()
  const notices = useStore((s) => s.notices)
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !box.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  if (!user) return null
  const mine = notices.filter((n) => n.userId === user.id)
  const unread = mine.filter((n) => !n.read).length

  return (
    <div ref={box} className={cn('relative', className)}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`${t('notice.title')} (${unread})`} data-unread={unread} className="btn btn-quiet relative !min-h-10 !px-2.5">
        <Bell className="h-5 w-5" aria-hidden="true" />
        {unread > 0 && <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-kumkum px-1 text-xs font-semibold text-paper tabular-nums">{unread}</span>}
      </button>
      {open && (
        <div className="anim-pop card absolute top-full right-0 z-50 mt-2 w-[min(22rem,calc(100vw-1.5rem))] overflow-hidden !rounded-2xl shadow-[var(--shadow-lift)]">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <p className="display text-xl">{t('notice.title')}</p>
            {unread > 0 && (
              <button type="button" onClick={() => api.notices.read()} className="link text-sm">
                {t('notice.readAll')}
              </button>
            )}
          </div>
          {mine.length === 0 ? (
            <p className="px-4 py-8 text-center text-ink-soft">{t('notice.empty')}</p>
          ) : (
            <ul className="max-h-[22rem] overflow-y-auto">
              {mine.slice(0, 12).map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => {
                      api.notices.read([n.id])
                      setOpen(false)
                      navigate(targetOf(n))
                    }}
                    className={cn('flex w-full items-start gap-3 border-b border-line px-4 py-3 text-left last:border-b-0 hover:bg-gold-tint', !n.read && 'bg-gold-tint/50')}
                  >
                    <LineIcon name={ICON[n.type]} className="h-8 w-8 flex-none" />
                    <span className="min-w-0">
                      <span className={cn('block text-[0.9375rem]', !n.read && 'font-semibold')}>{t(`notice.${n.type}`, { id: n.adId ?? '' })}</span>
                      <span className="block text-xs text-ink-soft">{formatDate(n.at, lang)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
