import type { AdStatus, PayStatus, RequestStatus } from '../types'
import { useT } from '../i18n'
import { cn } from '../lib/utils'

const AD_TONE: Record<AdStatus, string> = {
  pending_payment: 'bg-gold-tint text-gold-deep',
  pending_review: 'bg-gold-tint text-gold-deep',
  more_info: 'bg-kumkum-tint text-kumkum',
  active: 'bg-leaf-tint text-leaf',
  paused: 'bg-ivory text-ink-soft',
  rejected: 'bg-kumkum-tint text-kumkum',
  married: 'bg-wine-tint text-wine',
}

export function StatusChip({ status, className }: { status: AdStatus; className?: string }) {
  const { t } = useT()
  return <span className={cn('tag whitespace-nowrap', AD_TONE[status], className)}>{t(`status.${status}`)}</span>
}

const SMALL_TONE = { pending: 'bg-gold-tint text-gold-deep', approved: 'bg-leaf-tint text-leaf', accepted: 'bg-leaf-tint text-leaf', rejected: 'bg-kumkum-tint text-kumkum', declined: 'bg-ivory text-ink-soft' }

export function StateChip({ state, className }: { state: PayStatus | RequestStatus; className?: string }) {
  const { t } = useT()
  return <span className={cn('tag whitespace-nowrap', SMALL_TONE[state], className)}>{t(`state.${state}`)}</span>
}
