import type { Lang, Profile } from '../types'
import { site } from '../site.config'

export const cn = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ')

export function ageOf(dob: string, now = new Date()): number {
  const d = new Date(dob)
  if (Number.isNaN(d.getTime())) return 0
  let age = now.getFullYear() - d.getFullYear()
  const m = now.getMonth() - d.getMonth()
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--
  return age
}

/** 163 -> 5' 4" */
export function feetInches(cm: number): string {
  const totalIn = Math.round(cm / 2.54)
  return `${Math.floor(totalIn / 12)}' ${totalIn % 12}"`
}

export function heightLabel(cm: number): string {
  return `${feetInches(cm)} (${cm} cm)`
}

export function daysSince(iso: string): number {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86400000)
}

export const isNew = (p: Profile) => daysSince(p.createdAt) < site.newForDays

const MONTHS: Record<Lang, string[]> = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  si: ['ජනවාරි', 'පෙබරවාරි', 'මාර්තු', 'අප්‍රේල්', 'මැයි', 'ජූනි', 'ජූලි', 'අගෝස්තු', 'සැප්තැම්බර්', 'ඔක්තෝබර්', 'නොවැම්බර්', 'දෙසැම්බර්'],
  ta: ['ஜனவரி', 'பெப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'ஒக்டோபர்', 'நவம்பர்', 'டிசம்பர்'],
}
const WEEKDAYS: Record<Lang, string[]> = {
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  si: ['ඉරිදා', 'සඳුදා', 'අඟහරුවාදා', 'බදාදා', 'බ්‍රහස්පතින්දා', 'සිකුරාදා', 'සෙනසුරාදා'],
  ta: ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'],
}

/**
 * 20 December 2026 / 2026 දෙසැම්බර් 20 / 20 டிசம்பர் 2026
 * The month and day names are written out here so the date reads correctly on every phone and browser.
 */
export function formatDate(iso: string | Date, lang: Lang, withWeekday = false): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const month = MONTHS[lang][d.getMonth()]
  const date = lang === 'si' ? `${d.getFullYear()} ${month} ${d.getDate()}` : `${d.getDate()} ${month} ${d.getFullYear()}`
  if (!withWeekday) return date
  const day = WEEKDAYS[lang][d.getDay()]
  return lang === 'si' ? `${date}, ${day}` : `${day}, ${date}`
}

export function formatRupees(n: number): string {
  return `Rs. ${n.toLocaleString('en-LK')}`
}

export async function sha256(text: string): Promise<string> {
  if (!globalThis.crypto?.subtle) return `plain:${text}`
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

/** Shrinks a chosen photo so it fits comfortably in browser storage. */
export function resizeImage(file: File, max = 640, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('read'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('decode'))
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        if (!ctx) return reject(new Error('canvas'))
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
export const isPhone = (v: string) => /^\+?\d{9,15}$/.test(v.replace(/[\s\-()]/g, ''))

/** wa.me needs digits only with the country code; local 07X numbers become 947X */
export function whatsappNumber(v: string): string {
  const digits = v.replace(/\D/g, '')
  return digits.startsWith('0') ? `94${digits.slice(1)}` : digits
}

export function range(from: number, to: number): number[] {
  const out: number[] = []
  for (let i = from; i <= to; i++) out.push(i)
  return out
}

/** A steady number from a piece of text, so the same ad always gets the same stand-in picture */
export function hashOf(text: string): number {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Digits only, without the leading 0 or 94, so 0771234567 and +94 77 123 4567 compare equal */
export function phoneKey(v: string): string {
  const d = v.replace(/\D/g, '')
  return d.startsWith('94') && d.length > 9 ? d.slice(2) : d.replace(/^0+/, '')
}

/** A short code a member can write on a bank slip, e.g. P-7KQ4 */
export function shortCode(prefix: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = ''
  for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)]
  return `${prefix}-${out}`
}
