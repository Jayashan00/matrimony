/**
 * PAY BY BANK SLIP
 * ----------------
 * One screen for all three payments: publishing an ad, seeing contact details, seeing a photo.
 * The member pays into the office bank account, then either uploads a picture of the slip here
 * or sends it to the office on WhatsApp. Nothing unlocks until the office approves it.
 */
import { useRef, useState } from 'react'
import { Camera, Check, Copy, MessageCircle, ShieldCheck } from 'lucide-react'
import type { PayPurpose, Profile } from '../types'
import { useT } from '../i18n'
import { api, attempt } from '../api'
import { toast, useCurrentUser, useSettings } from '../store/useStore'
import { site } from '../site.config'
import { formatRupees, resizeImage, whatsappNumber } from '../lib/utils'
import { LineIcon } from './LineIcon'
import { Modal } from './ui'

export function PaySheet({ purpose, ad, onClose }: { purpose: PayPurpose; ad: Profile; onClose: () => void }) {
  const { t } = useT()
  const settings = useSettings()
  const user = useCurrentUser()
  const amount = settings.fees[purpose]
  const [slip, setSlip] = useState<string>()
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const onFile = async (file?: File) => {
    if (!file) return
    setBusy(true)
    try {
      setSlip(await resizeImage(file, 900, 0.62))
    } catch {
      toast(t('pay.slipFailed'), 'error')
    }
    setBusy(false)
  }
  const send = (method: 'slip' | 'whatsapp') => {
    const result = attempt(() => api.payments.create({ purpose, adId: ad.id, method, slip }))
    if (!result.ok) return toast(t(`error.${result.code}`), 'error')
    setDone(true)
  }
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text.replace(/\s/g, ''))
      toast(t('pay.copied'))
    } catch {
      /* the number is on screen to copy by hand */
    }
  }
  const waText = t('pay.waText', { amount: formatRupees(amount), what: t(`pay.what.${purpose}`), id: ad.id, name: user?.name ?? '', contact: user?.contact ?? '' })

  if (done) {
    return (
      <Modal title={t('pay.sentTitle')} onClose={onClose}>
        <div className="text-center">
          <LineIcon name="hourglass" className="mx-auto h-20 w-20" />
          <p className="mt-4 text-lg">{t('pay.sentText')}</p>
          <p className="mt-2 text-ink-soft">{t('pay.sentNext')}</p>
          <button type="button" onClick={onClose} className="btn btn-primary mt-6 w-full">
            {t('common.close')}
          </button>
        </div>
      </Modal>
    )
  }

  return (
    <Modal title={t(`pay.title.${purpose}`, { id: ad.id })} onClose={onClose} wide>
      <div className="flex items-center gap-4 rounded-2xl bg-gold-tint p-4">
        <LineIcon name="money-bag" className="h-14 w-14 flex-none" />
        <div>
          <p className="text-sm text-ink-soft">{t('pay.amount')}</p>
          <p className="display text-4xl !leading-none">{formatRupees(amount)}</p>
        </div>
      </div>

      <h3 className="mt-6 flex items-center gap-2.5 text-lg font-semibold">
        <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-wine text-sm text-paper">1</span>
        {t('pay.step1')}
      </h3>
      <div className="mt-3 grid gap-3">
        {settings.bankAccounts.map((b) => (
          <div key={b.id} className="rounded-xl border border-line p-3.5">
            <p className="font-semibold">
              {b.bank}
              <span className="font-normal text-ink-soft">, {b.branch}</span>
            </p>
            <p className="text-ink-soft">{b.name}</p>
            <p className="mt-1 flex flex-wrap items-center gap-2">
              <span className="text-xl font-semibold tracking-wide tabular-nums">{b.number}</span>
              <button type="button" onClick={() => copy(b.number)} className="btn btn-quiet btn-sm">
                <Copy className="h-4 w-4" aria-hidden="true" />
                {t('pay.copy')}
              </button>
            </p>
          </div>
        ))}
        <p className="text-[0.9375rem]">
          {t('pay.reference')} <strong className="tabular-nums">{ad.id}</strong>
        </p>
      </div>

      <h3 className="mt-6 flex items-center gap-2.5 text-lg font-semibold">
        <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-wine text-sm text-paper">2</span>
        {t('pay.step2')}
      </h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-line p-3.5">
          <p className="font-semibold">{t('pay.upload')}</p>
          <input ref={fileRef} id="pay-slip" type="file" accept="image/*" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
          {slip ? (
            <img src={slip} alt={t('pay.slipPreview')} className="mt-3 max-h-48 w-full rounded-lg border border-line object-contain" />
          ) : (
            <p className="mt-1 text-sm text-ink-soft">{t('pay.uploadHint')}</p>
          )}
          <label htmlFor="pay-slip" className="btn btn-outline mt-3 w-full has-[:focus-visible]:outline-2">
            <Camera className="h-4 w-4" aria-hidden="true" />
            {busy ? t('common.loading') : slip ? t('pay.slipChange') : t('pay.slipChoose')}
          </label>
          <button type="button" disabled={!slip} onClick={() => send('slip')} className="btn btn-primary mt-2 w-full">
            <Check className="h-4 w-4" aria-hidden="true" />
            {t('pay.sendSlip')}
          </button>
        </div>
        {settings.whatsapp && (
          <div className="rounded-xl border border-line p-3.5">
            <p className="font-semibold">{t('pay.whatsapp')}</p>
            <p className="mt-1 text-sm text-ink-soft">{t('pay.whatsappHint')}</p>
            <a href={`https://wa.me/${whatsappNumber(settings.whatsapp)}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noreferrer" className="btn btn-outline mt-3 w-full">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {t('pay.openWhatsapp')}
            </a>
            <button type="button" onClick={() => send('whatsapp')} className="btn btn-primary mt-2 w-full">
              <Check className="h-4 w-4" aria-hidden="true" />
              {t('pay.sentOnWhatsapp')}
            </button>
          </div>
        )}
      </div>

      <p className="mt-5 flex gap-2.5 text-sm text-ink-soft">
        <ShieldCheck className="mt-0.5 h-5 w-5 flex-none text-wine" aria-hidden="true" />
        <span>
          {t('pay.safety')}
          {site.placeholderPrices && <> {t('pay.exampleNote')}</>}
        </span>
      </p>
    </Modal>
  )
}
