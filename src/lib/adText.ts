import type { Lang, Profile } from '../types'
import type { TFn, TKey } from '../i18n'
import type { OptGroup } from '../data/options'
import { ABOUT, PARTNER_NOTES, aboutKey } from '../data/seed'
import { ageOf } from './utils'

type OptFn = (group: OptGroup, key?: string) => string

/** "Nimali, 27" or, when the name is private, "Bride, 27" */
export function adTitle(p: Profile, opt: OptFn): string {
  const who = p.hideName || !p.name.trim() ? opt('gender', p.gender) : p.name.trim()
  return `${who}, ${ageOf(p.dob)}`
}

/** The opening line of the ad, the way a newspaper notice starts */
export function adHeadline(p: Profile, t: TFn): string {
  const who = p.postedBy === 'parents' || p.postedBy === 'self' || p.postedBy === 'sibling' ? p.postedBy : 'other'
  return t(`headline.${who}_${p.gender}` as TKey)
}

export function adLocation(p: Profile, opt: OptFn): string {
  const district = opt('district', p.district)
  const place = p.city?.trim() ? `${p.city.trim()}, ${district}` : district
  return p.country === 'lk' ? place : `${opt('country', p.country)} (${district})`
}

/** Sample ads carry their text in all three languages; ads posted by people show what was typed. */
export function aboutText(p: Profile, lang: Lang): string {
  if (p.about.trim()) return p.about
  if (p.aboutTemplate !== undefined) return ABOUT[aboutKey(p)][p.aboutTemplate]?.[lang] ?? ''
  return ''
}

export function partnerNotes(p: Profile, lang: Lang): string {
  if (p.partner.notes?.trim()) return p.partner.notes
  if (p.partner.notesTemplate !== undefined) return PARTNER_NOTES[p.partner.notesTemplate]?.[lang] ?? ''
  return ''
}
