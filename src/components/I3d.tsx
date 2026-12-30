/**
 * 3D ICONS
 * --------
 * The pictures in public/i3d are Microsoft's Fluent Emoji (3D style), free to use under the MIT
 * licence (public/i3d/LICENSE.txt). They replace the hand-drawn icons and characters.
 *
 * To use another set, put files with the same names in public/i3d, or change the names here.
 */
import { cn } from '../lib/utils'

export type I3dName =
  | 'bank' | 'bar-chart' | 'bell' | 'bouquet' | 'bride' | 'bride-dark' | 'bride-light' | 'briefcase' | 'bulb' | 'busts' | 'calendar' | 'call' | 'camera'
  | 'card-index' | 'chart-up' | 'check' | 'cherry-blossom' | 'church' | 'clipboard' | 'cloud' | 'coin' | 'cross' | 'crown' | 'crystal-ball' | 'dharma'
  | 'diya' | 'dove' | 'envelope' | 'eyes' | 'folded-hands' | 'folder' | 'gear' | 'globe' | 'graduation' | 'groom' | 'groom-dark' | 'groom-light'
  | 'handshake' | 'heart' | 'heart-hands' | 'heart-ribbon' | 'hibiscus' | 'hourglass' | 'house' | 'hugging' | 'id-card' | 'inbox' | 'incoming' | 'key'
  | 'laptop' | 'ledger' | 'link' | 'locked' | 'locked-key' | 'lotus' | 'love-letter' | 'man' | 'megaphone' | 'memo' | 'money-bag' | 'mosque' | 'office'
  | 'old-man' | 'old-woman' | 'outbox' | 'page' | 'party' | 'phone' | 'picture' | 'pin' | 'prohibited' | 'puzzle' | 'receipt' | 'ring' | 'rosette' | 'sari'
  | 'save' | 'scroll' | 'search' | 'shield' | 'sparkles' | 'speech' | 'star' | 'sync' | 'temple' | 'thumbs-up' | 'trophy' | 'two-hearts' | 'unlocked'
  | 'warning' | 'waving' | 'wedding' | 'woman' | 'writing'

export const i3dUrl = (name: string) => `/i3d/${name}.webp`

/** A decorative 3D icon. It carries no meaning of its own, so screen readers skip it. */
export function I3d({ name, className, float = false }: { name: I3dName | (string & {}); className?: string; float?: boolean }) {
  return <img src={i3dUrl(name)} alt="" aria-hidden="true" loading="lazy" decoding="async" draggable={false} className={cn('i3d select-none', float && 'anim-float', className)} />
}

/** An icon on a soft round plate, for steps and feature lists */
export function IconPlate({ name, className, size = 'md' }: { name: I3dName; className?: string; size?: 'sm' | 'md' | 'lg' }) {
  const box = size === 'lg' ? 'h-24 w-24' : size === 'sm' ? 'h-12 w-12' : 'h-16 w-16'
  const pic = size === 'lg' ? 'h-16 w-16' : size === 'sm' ? 'h-8 w-8' : 'h-11 w-11'
  return (
    <span className={cn('inline-flex flex-none items-center justify-center rounded-full bg-gradient-to-br from-paper to-gold-tint ring-1 ring-gold-light shadow-[var(--shadow-soft)]', box, className)}>
      <I3d name={name} className={pic} />
    </span>
  )
}
