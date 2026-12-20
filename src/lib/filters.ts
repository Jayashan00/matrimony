import type { Filters, Lang, Profile, SortKey, ViewerPrefs } from '../types'
import { ABOUT, aboutKey } from '../data/seed'
import { AGE_MAX, AGE_MIN, HEIGHT_MAX, HEIGHT_MIN, OPT, type L3, type OptGroup } from '../data/options'
import { ageOf } from './utils'
import { matchScore } from './match'

export const DEFAULT_FILTERS: Filters = {
  q: '',
  gender: '',
  ageMin: AGE_MIN,
  ageMax: AGE_MAX,
  heightMin: HEIGHT_MIN,
  heightMax: HEIGHT_MAX,
  religion: [],
  ethnicity: [],
  marital: [],
  district: [],
  country: [],
  livingIn: '',
  education: [],
  profession: [],
  motherTongue: [],
  postedBy: [],
  lagna: [],
  horoscope: '',
  diet: '',
  nonDrinker: false,
  nonSmoker: false,
  verified: false,
  withPhoto: false,
  sort: 'newest',
  page: 1,
}

/** Filters that hold a list of option keys, and their short name in the page address */
export const LIST_PARAMS = {
  religion: 'rel',
  ethnicity: 'eth',
  marital: 'ms',
  district: 'dist',
  country: 'ctry',
  education: 'edu',
  profession: 'job',
  motherTongue: 'mt',
  postedBy: 'by',
  lagna: 'lagna',
} as const

export type ListFilterKey = keyof typeof LIST_PARAMS

/** Which option group each list filter draws its labels from */
export const LIST_GROUP: Record<ListFilterKey, OptGroup> = {
  religion: 'religion',
  ethnicity: 'ethnicity',
  marital: 'maritalStatus',
  district: 'district',
  country: 'country',
  education: 'education',
  profession: 'profession',
  motherTongue: 'motherTongue',
  postedBy: 'postedBy',
  lagna: 'lagna',
}

const SORTS: SortKey[] = ['newest', 'oldest', 'ageAsc', 'ageDesc', 'heightAsc', 'heightDesc', 'match']
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))
const num = (v: string | null, fallback: number) => {
  const n = v === null ? NaN : parseInt(v, 10)
  return Number.isFinite(n) ? n : fallback
}

export function parseFilters(sp: URLSearchParams): Filters {
  const f: Filters = { ...DEFAULT_FILTERS }
  f.q = sp.get('q') ?? ''
  const g = sp.get('g')
  f.gender = g === 'male' || g === 'female' ? g : ''
  f.ageMin = clamp(num(sp.get('amin'), AGE_MIN), AGE_MIN, AGE_MAX)
  f.ageMax = clamp(num(sp.get('amax'), AGE_MAX), f.ageMin, AGE_MAX)
  f.heightMin = clamp(num(sp.get('hmin'), HEIGHT_MIN), HEIGHT_MIN, HEIGHT_MAX)
  f.heightMax = clamp(num(sp.get('hmax'), HEIGHT_MAX), f.heightMin, HEIGHT_MAX)
  for (const key of Object.keys(LIST_PARAMS) as ListFilterKey[]) {
    const raw = sp.get(LIST_PARAMS[key])
    const valid = OPT[LIST_GROUP[key]] as Record<string, L3>
    f[key] = raw ? raw.split(',').filter((k) => k in valid) : []
  }
  const live = sp.get('live')
  f.livingIn = live === 'lk' || live === 'abroad' ? live : ''
  const horo = sp.get('horo')
  f.horoscope = horo === 'required' || horo === 'notRequired' ? horo : ''
  f.diet = sp.get('diet') === 'veg' ? 'veg' : ''
  f.nonDrinker = sp.get('nodrink') === '1'
  f.nonSmoker = sp.get('nosmoke') === '1'
  f.verified = sp.get('verified') === '1'
  f.withPhoto = sp.get('photo') === '1'
  const sort = sp.get('sort') as SortKey | null
  f.sort = sort && SORTS.includes(sort) ? sort : 'newest'
  f.page = Math.max(1, num(sp.get('page'), 1))
  return f
}

export function filtersToParams(f: Filters): URLSearchParams {
  const sp = new URLSearchParams()
  if (f.q.trim()) sp.set('q', f.q.trim())
  if (f.gender) sp.set('g', f.gender)
  if (f.ageMin !== AGE_MIN) sp.set('amin', String(f.ageMin))
  if (f.ageMax !== AGE_MAX) sp.set('amax', String(f.ageMax))
  if (f.heightMin !== HEIGHT_MIN) sp.set('hmin', String(f.heightMin))
  if (f.heightMax !== HEIGHT_MAX) sp.set('hmax', String(f.heightMax))
  for (const key of Object.keys(LIST_PARAMS) as ListFilterKey[]) {
    if (f[key].length) sp.set(LIST_PARAMS[key], f[key].join(','))
  }
  if (f.livingIn) sp.set('live', f.livingIn)
  if (f.horoscope) sp.set('horo', f.horoscope)
  if (f.diet) sp.set('diet', f.diet)
  if (f.nonDrinker) sp.set('nodrink', '1')
  if (f.nonSmoker) sp.set('nosmoke', '1')
  if (f.verified) sp.set('verified', '1')
  if (f.withPhoto) sp.set('photo', '1')
  if (f.sort !== 'newest') sp.set('sort', f.sort)
  if (f.page > 1) sp.set('page', String(f.page))
  return sp
}

/** Number of filters the visitor has changed (sorting and page do not count) */
export function countActive(f: Filters): number {
  let n = 0
  if (f.q.trim()) n++
  if (f.gender) n++
  if (f.ageMin !== AGE_MIN || f.ageMax !== AGE_MAX) n++
  if (f.heightMin !== HEIGHT_MIN || f.heightMax !== HEIGHT_MAX) n++
  for (const key of Object.keys(LIST_PARAMS) as ListFilterKey[]) n += f[key].length
  if (f.livingIn) n++
  if (f.horoscope) n++
  if (f.diet) n++
  if (f.nonDrinker) n++
  if (f.nonSmoker) n++
  if (f.verified) n++
  if (f.withPhoto) n++
  return n
}

const haystacks = new WeakMap<Profile, string>()
const LANGS: Lang[] = ['en', 'si', 'ta']

/** Everything a visitor might type to find this ad, in all three languages */
function haystack(p: Profile): string {
  let h = haystacks.get(p)
  if (h) return h
  const parts: string[] = [p.id, p.hideName ? '' : p.name, p.caste ?? '', p.city ?? '', p.about, p.workplace ?? '', p.partner.notes ?? '']
  const add = (group: OptGroup, key?: string) => {
    const entry = key ? (OPT[group] as Record<string, L3>)[key] : undefined
    if (entry) LANGS.forEach((lang) => parts.push(entry[lang]))
    else if (key) parts.push(key)
  }
  add('district', p.district)
  add('country', p.country)
  add('religion', p.religion)
  add('ethnicity', p.ethnicity)
  add('profession', p.profession)
  add('education', p.education)
  add('gender', p.gender)
  add('maritalStatus', p.maritalStatus)
  add('lagna', p.horoscope.lagna)
  if (p.aboutTemplate !== undefined) {
    const tpl = ABOUT[aboutKey(p)][p.aboutTemplate]
    if (tpl) LANGS.forEach((lang) => parts.push(tpl[lang]))
  }
  h = ` ${searchable(parts.join(' '))}`
  haystacks.set(p, h)
  return h
}

/** Lower case, with punctuation turned into spaces, so "MP-1010" and "mp 1010" find the same ad */
function searchable(text: string): string {
  return text
    .toLowerCase()
    .replace(/[.,;:()/"'!?\-–]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function applyFilters(list: Profile[], f: Filters): Profile[] {
  const words = searchable(f.q).split(' ').filter(Boolean)
  return list.filter((p) => {
    if (f.gender && p.gender !== f.gender) return false
    const age = ageOf(p.dob)
    if (age < f.ageMin || age > f.ageMax) return false
    if (p.heightCm < f.heightMin || p.heightCm > f.heightMax) return false
    if (f.religion.length && !f.religion.includes(p.religion)) return false
    if (f.ethnicity.length && !f.ethnicity.includes(p.ethnicity)) return false
    if (f.marital.length && !f.marital.includes(p.maritalStatus)) return false
    if (f.district.length && !f.district.includes(p.district)) return false
    if (f.country.length && !f.country.includes(p.country)) return false
    if (f.livingIn === 'lk' && p.country !== 'lk') return false
    if (f.livingIn === 'abroad' && p.country === 'lk') return false
    if (f.education.length && !f.education.includes(p.education)) return false
    if (f.profession.length && !f.profession.includes(p.profession)) return false
    if (f.motherTongue.length && !f.motherTongue.includes(p.motherTongue)) return false
    if (f.postedBy.length && !f.postedBy.includes(p.postedBy)) return false
    if (f.lagna.length && !(p.horoscope.lagna && f.lagna.includes(p.horoscope.lagna))) return false
    if (f.horoscope === 'required' && !p.horoscope.matchRequired) return false
    if (f.horoscope === 'notRequired' && p.horoscope.matchRequired) return false
    if (f.diet === 'veg' && p.diet !== 'veg') return false
    if (f.nonDrinker && p.drinking !== 'no') return false
    if (f.nonSmoker && p.smoking !== 'no') return false
    if (f.verified && !p.verified) return false
    if (f.withPhoto && !(p.photo && p.photoPrivacy === 'public')) return false
    if (words.length) {
      const h = haystack(p)
      // A typed word must begin a word in the ad. (Matching anywhere would find "යාපනය" inside "අධ්‍යාපනය".)
      if (!words.every((w) => h.includes(` ${w}`))) return false
    }
    return true
  })
}

export function sortProfiles(list: Profile[], sort: SortKey, prefs: ViewerPrefs | null): Profile[] {
  const out = [...list]
  const byNewest = (a: Profile, b: Profile) => b.createdAt.localeCompare(a.createdAt)
  switch (sort) {
    case 'oldest':
      return out.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    case 'ageAsc':
      return out.sort((a, b) => b.dob.localeCompare(a.dob))
    case 'ageDesc':
      return out.sort((a, b) => a.dob.localeCompare(b.dob))
    case 'heightAsc':
      return out.sort((a, b) => a.heightCm - b.heightCm || byNewest(a, b))
    case 'heightDesc':
      return out.sort((a, b) => b.heightCm - a.heightCm || byNewest(a, b))
    case 'match':
      return out.sort((a, b) => (matchScore(b, prefs) ?? -1) - (matchScore(a, prefs) ?? -1) || byNewest(a, b))
    default:
      return out.sort(byNewest)
  }
}
