/**
 * ICONS
 * -----
 * Every picture-icon on the site is a plain line icon from the Lucide set (free, ISC licence),
 * drawn thin and in the theme gold. Screens ask for an icon by what it means ("receipt", "ring",
 * "office"); this file decides which drawing that is, so the whole site changes in one place.
 */
import {
  Banknote, BarChart3, Bell, BookOpen, Briefcase, Building2, CalendarDays, Camera, Check, CircleAlert, ClipboardList, Cloud, Coins, Download, Eye, FileText,
  Flower2, Folder, Gem, Globe, GraduationCap, Handshake, Heart, HeartHandshake, Home, Hourglass, IdCard, Image, Inbox, KeyRound, Landmark, Laptop, Lightbulb,
  Link2, Lock, LockKeyhole, LockOpen, Mail, MapPin, Megaphone, MessageCircle, NotebookPen, PartyPopper, Phone, Puzzle, Receipt, RefreshCw, Save, ScrollText,
  Search, Send, Settings, ShieldCheck, Sparkles, Star, ThumbsUp, TrendingUp, Trophy, Upload, UserRound, Users, Ban, Award, Crown, type LucideIcon,
} from 'lucide-react'
import { cn } from '../lib/utils'

const ICONS = {
  bank: Landmark, 'bar-chart': BarChart3, bell: Bell, bouquet: Flower2, bride: UserRound, 'bride-dark': UserRound, 'bride-light': UserRound, briefcase: Briefcase,
  bulb: Lightbulb, busts: Users, calendar: CalendarDays, call: Phone, camera: Camera, 'card-index': ClipboardList, 'chart-up': TrendingUp, check: Check,
  'cherry-blossom': Flower2, church: Landmark, clipboard: ClipboardList, cloud: Cloud, coin: Coins, cross: Ban, crown: Crown, 'crystal-ball': Sparkles, dharma: Sparkles,
  diya: Sparkles, dove: Send, envelope: Mail, eyes: Eye, 'folded-hands': HeartHandshake, folder: Folder, gear: Settings, globe: Globe, graduation: GraduationCap,
  groom: UserRound, 'groom-dark': UserRound, 'groom-light': UserRound, handshake: Handshake, heart: Heart, 'heart-hands': HeartHandshake, 'heart-ribbon': Heart,
  hibiscus: Flower2, hourglass: Hourglass, house: Home, hugging: HeartHandshake, 'id-card': IdCard, inbox: Inbox, incoming: Download, key: KeyRound, laptop: Laptop,
  ledger: BookOpen, link: Link2, locked: Lock, 'locked-key': LockKeyhole, lotus: Flower2, 'love-letter': Mail, man: UserRound, megaphone: Megaphone, memo: NotebookPen,
  'money-bag': Banknote, mosque: Landmark, office: Building2, 'old-man': UserRound, 'old-woman': UserRound, outbox: Upload, page: FileText, party: PartyPopper,
  phone: Phone, picture: Image, pin: MapPin, prohibited: Ban, puzzle: Puzzle, receipt: Receipt, ring: Gem, rosette: Award, sari: UserRound, save: Save,
  scroll: ScrollText, search: Search, shield: ShieldCheck, sparkles: Sparkles, speech: MessageCircle, star: Star, sync: RefreshCw, temple: Landmark,
  'thumbs-up': ThumbsUp, trophy: Trophy, 'two-hearts': Heart, unlocked: LockOpen, warning: CircleAlert, waving: ThumbsUp, wedding: Heart, woman: UserRound, writing: NotebookPen,
} satisfies Record<string, LucideIcon>

export type IconName = keyof typeof ICONS

/**
 * A decorative line icon on a pale round plate, sized by `className` (for example "h-12 w-12").
 * `bare` draws only the line icon at that size, for menus and for places that have their own frame.
 * It carries no meaning of its own, so screen readers skip it.
 */
export function LineIcon({ name, className, bare = false }: { name: IconName | (string & {}); className?: string; bare?: boolean }) {
  const Icon = (ICONS as Record<string, LucideIcon>)[name] ?? Sparkles
  if (bare) return <Icon strokeWidth={1.5} aria-hidden="true" className={cn('flex-none text-gold', className)} />
  return (
    <span aria-hidden="true" className={cn('inline-flex flex-none items-center justify-center rounded-full bg-gold-tint text-gold', className)}>
      <Icon strokeWidth={1.5} className="h-[48%] w-[48%]" />
    </span>
  )
}

/** An icon in a pale round plate, for steps and feature lists */
export function IconPlate({ name, className, size = 'md' }: { name: IconName; className?: string; size?: 'sm' | 'md' | 'lg' }) {
  const box = size === 'lg' ? 'h-20 w-20' : size === 'sm' ? 'h-11 w-11' : 'h-14 w-14'
  const pic = size === 'lg' ? 'h-9 w-9' : size === 'sm' ? 'h-5 w-5' : 'h-6 w-6'
  return (
    <span className={cn('inline-flex flex-none items-center justify-center rounded-full bg-gold-tint', box, className)}>
      <LineIcon name={name} bare className={pic} />
    </span>
  )
}
