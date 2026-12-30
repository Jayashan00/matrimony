/**
 * THE EXCEL REGISTER
 * ------------------
 * The office keeps its clients in an Excel sheet. This file reads such a sheet into ads and
 * writes the ads back out in the same shape, so the sheet and the site can hold the same list.
 *
 * Reading is forgiving on purpose, because the sheet was typed by hand:
 *   - column headings are matched by meaning (English, Sinhala or Tamil), in any order;
 *   - dates may be real Excel dates, 1998-03-14, 14/03/1998 or 14.03.1998;
 *   - height may be 162, 162cm, 5'4", 5 ft 4 or 5.4;
 *   - words like Male / පිරිමි / ஆண் and Buddhist / බෞද්ධ / பௌத்தம் are understood.
 * Anything it cannot read is listed as a problem on that row instead of being guessed silently.
 *
 * When the real sheet arrives, add its headings to the "aliases" lists below if any are missed.
 * The automatic two-way sync with Google Drive is a backend job; its design is in docs/ROADMAP.md.
 */
import type { Education, Ethnicity, Gender, Lang, MaritalStatus, PostedBy, Profile, ProfileDraft, Religion, Branch } from '../types'
import { OPT, optLabel, type OptGroup } from '../data/options'
import { ageOf, phoneKey } from './utils'

export type Cell = string | number | boolean | Date | null | undefined

export type FieldKey =
  | 'id' | 'status' | 'branch' | 'gender' | 'name' | 'dob' | 'age' | 'height' | 'maritalStatus' | 'religion' | 'ethnicity' | 'caste' | 'motherTongue'
  | 'district' | 'city' | 'country' | 'education' | 'profession' | 'workplace' | 'father' | 'mother' | 'brothers' | 'sisters' | 'lagna' | 'nakath'
  | 'person' | 'phone' | 'whatsapp' | 'address' | 'email' | 'about' | 'partnerAgeMin' | 'partnerAgeMax' | 'postedBy' | 'source' | 'updatedAt'

interface Column {
  key: FieldKey
  /** Heading written when the register is downloaded */
  header: string
  width: number
  /** Other headings that mean the same thing, lower case */
  aliases: string[]
}

export const COLUMNS: Column[] = [
  { key: 'id', header: 'Ad No', width: 11, aliases: ['id', 'ad no', 'ad number', 'no', 'ref', 'reference', 'serial', 'අංකය', 'දැන්වීම් අංකය', 'இலக்கம்', 'இல'] },
  { key: 'status', header: 'Status', width: 14, aliases: ['status', 'state', 'තත්ත්වය', 'நிலை'] },
  { key: 'branch', header: 'Branch', width: 16, aliases: ['branch', 'office', 'ශාඛාව', 'கிளை'] },
  { key: 'gender', header: 'Gender', width: 9, aliases: ['gender', 'sex', 'bride/groom', 'bride or groom', 'type', 'ස්ත්‍රී/පුරුෂ', 'ස්ත්‍රී පුරුෂ භාවය', 'පාර්ශවය', 'பாலினம்'] },
  { key: 'name', header: 'Name', width: 22, aliases: ['name', 'full name', 'client name', 'නම', 'සම්පූර්ණ නම', 'பெயர்'] },
  { key: 'dob', header: 'Date of birth', width: 14, aliases: ['date of birth', 'dob', 'birth date', 'birthday', 'උපන් දිනය', 'பிறந்த தேதி', 'பிறந்த திகதி'] },
  { key: 'age', header: 'Age', width: 6, aliases: ['age', 'වයස', 'வயது'] },
  { key: 'height', header: 'Height (cm)', width: 12, aliases: ['height', 'height (cm)', 'height cm', 'උස', 'உயரம்'] },
  { key: 'maritalStatus', header: 'Marital status', width: 15, aliases: ['marital status', 'civil status', 'married', 'විවාහක තත්ත්වය', 'සිවිල් තත්ත්වය', 'திருமண நிலை'] },
  { key: 'religion', header: 'Religion', width: 14, aliases: ['religion', 'ආගම', 'மதம்', 'சமயம்'] },
  { key: 'ethnicity', header: 'Ethnicity', width: 12, aliases: ['ethnicity', 'race', 'nationality', 'ජාතිය', 'இனம்'] },
  { key: 'caste', header: 'Caste', width: 12, aliases: ['caste', 'කුලය', 'சாதி'] },
  { key: 'motherTongue', header: 'Mother tongue', width: 13, aliases: ['mother tongue', 'language', 'මව් භාෂාව', 'භාෂාව', 'தாய்மொழி'] },
  { key: 'district', header: 'District', width: 14, aliases: ['district', 'දිස්ත්‍රික්කය', 'மாவட்டம்'] },
  { key: 'city', header: 'City', width: 14, aliases: ['city', 'town', 'area', 'නගරය', 'நகரம்'] },
  { key: 'country', header: 'Country', width: 13, aliases: ['country', 'living in', 'රට', 'நாடு'] },
  { key: 'education', header: 'Education', width: 18, aliases: ['education', 'qualification', 'qualifications', 'අධ්‍යාපනය', 'கல்வி'] },
  { key: 'profession', header: 'Profession', width: 18, aliases: ['profession', 'occupation', 'job', 'රැකියාව', 'වෘත්තිය', 'தொழில்'] },
  { key: 'workplace', header: 'Workplace', width: 18, aliases: ['workplace', 'work place', 'employer', 'company', 'සේවා ස්ථානය', 'பணியிடம்'] },
  { key: 'father', header: "Father's occupation", width: 18, aliases: ["father's occupation", 'father occupation', 'father', 'පියාගේ රැකියාව', 'தந்தையின் தொழில்'] },
  { key: 'mother', header: "Mother's occupation", width: 18, aliases: ["mother's occupation", 'mother occupation', 'mother', 'මවගේ රැකියාව', 'தாயின் தொழில்'] },
  { key: 'brothers', header: 'Brothers', width: 9, aliases: ['brothers', 'සහෝදරයන්', 'சகோதரர்கள்'] },
  { key: 'sisters', header: 'Sisters', width: 8, aliases: ['sisters', 'සහෝදරියන්', 'சகோதரிகள்'] },
  { key: 'lagna', header: 'Lagna', width: 11, aliases: ['lagna', 'lagnaya', 'ලග්නය', 'லக்னம்', 'ராசி'] },
  { key: 'nakath', header: 'Nakshatra', width: 13, aliases: ['nakshatra', 'nakatha', 'nakath', 'star', 'නැකත', 'நட்சத்திரம்'] },
  { key: 'person', header: 'Contact person', width: 18, aliases: ['contact person', 'contact name', 'guardian', 'සම්බන්ධ කරගත යුතු අය', 'தொடர்பு நபர்'] },
  { key: 'phone', header: 'Phone', width: 15, aliases: ['phone', 'mobile', 'telephone', 'contact no', 'contact number', 'tel', 'දුරකථන', 'දුරකථන අංකය', 'தொலைபேசி'] },
  { key: 'whatsapp', header: 'WhatsApp', width: 15, aliases: ['whatsapp', 'whats app', 'වට්ස්ඇප්'] },
  { key: 'address', header: 'Address', width: 30, aliases: ['address', 'home address', 'ලිපිනය', 'முகவரி'] },
  { key: 'email', header: 'Email', width: 22, aliases: ['email', 'e-mail', 'ඊමේල්', 'மின்னஞ்சல்'] },
  { key: 'about', header: 'About', width: 40, aliases: ['about', 'details', 'description', 'notes', 'remarks', 'විස්තර', 'සටහන්', 'விவரம்'] },
  { key: 'partnerAgeMin', header: 'Partner age from', width: 10, aliases: ['partner age from', 'partner min age', 'expected age from'] },
  { key: 'partnerAgeMax', header: 'Partner age to', width: 10, aliases: ['partner age to', 'partner max age', 'expected age to'] },
  { key: 'postedBy', header: 'Posted by', width: 11, aliases: ['posted by', 'registered by', 'ලියාපදිංචි කළේ'] },
  { key: 'source', header: 'Source', width: 9, aliases: ['source'] },
  { key: 'updatedAt', header: 'Updated', width: 12, aliases: ['updated', 'last updated'] },
]

const clean = (v: Cell) => (v === null || v === undefined ? '' : v instanceof Date ? v.toISOString().slice(0, 10) : String(v)).trim()
const norm = (v: string) => v.toLowerCase().replace(/[\s_\-.:/()]+/g, ' ').trim()

/** Which of our fields each column of the sheet most likely is ('' = leave this column out) */
export function guessMapping(headers: string[]): (FieldKey | '')[] {
  const taken = new Set<FieldKey>()
  return headers.map((raw) => {
    const h = norm(raw)
    if (!h) return ''
    const exact = COLUMNS.find((c) => !taken.has(c.key) && (norm(c.header) === h || c.aliases.some((a) => norm(a) === h)))
    const loose = exact ?? COLUMNS.find((c) => !taken.has(c.key) && c.aliases.some((a) => a.length > 3 && h.includes(norm(a))))
    if (!loose) return ''
    taken.add(loose.key)
    return loose.key
  })
}

/* ------------------------------------------------------------------ reading values */

const WORDS: Record<Gender, string[]> = {
  male: ['m', 'male', 'man', 'boy', 'groom', 'bridegroom', 'son', 'පිරිමි', 'පුරුෂ', 'මනාලයා', 'ஆண்', 'மணமகன்'],
  female: ['f', 'female', 'woman', 'girl', 'bride', 'daughter', 'ගැහැණු', 'කාන්තා', 'ස්ත්‍රී', 'මනාලිය', 'பெண்', 'மணமகள்'],
}
function readGender(v: string): Gender | undefined {
  const s = norm(v)
  return WORDS.male.includes(s) ? 'male' : WORDS.female.includes(s) ? 'female' : undefined
}

/** Finds the option whose key or label (in any of the three languages) matches what was typed */
function readOption(group: OptGroup, v: string): string | undefined {
  const s = norm(v)
  if (!s) return undefined
  const entries = Object.entries(OPT[group]) as [string, Record<Lang, string>][]
  const hit =
    entries.find(([key, label]) => norm(key) === s || (['en', 'si', 'ta'] as Lang[]).some((l) => norm(label[l]) === s)) ??
    entries.find(([, label]) => (['en', 'si', 'ta'] as Lang[]).some((l) => norm(label[l]).length > 3 && (norm(label[l]).startsWith(s) || s.startsWith(norm(label[l])))))
  return hit?.[0]
}

function readDate(v: Cell): string | undefined {
  if (v instanceof Date && !Number.isNaN(v.getTime())) return v.toISOString().slice(0, 10)
  if (typeof v === 'number' && v > 3000 && v < 80000) return new Date(Math.round((v - 25569) * 86400000)).toISOString().slice(0, 10) // Excel day number
  const s = clean(v)
  let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/)
  if (m) return iso(+m[1], +m[2], +m[3])
  m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/)
  if (m) return iso(+m[3], +m[2], +m[1])
  return undefined
}
function iso(y: number, m: number, d: number): string | undefined {
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1930 || y > new Date().getFullYear()) return undefined
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

function readHeight(v: Cell): number | undefined {
  const s = clean(v).toLowerCase()
  if (!s) return undefined
  const feet = s.match(/^(\d)\s*(?:'|ft|feet|අඩි)\s*(\d{1,2})?/) ?? s.match(/^(\d)[.](\d{1,2})$/)
  if (feet) return Math.round((+feet[1] * 12 + +(feet[2] ?? 0)) * 2.54)
  const n = parseFloat(s)
  if (Number.isNaN(n)) return undefined
  if (n >= 120 && n <= 215) return Math.round(n)
  if (n >= 4 && n < 7.5) return Math.round((Math.floor(n) * 12 + Math.round((n % 1) * 10)) * 2.54)
  return undefined
}

const readInt = (v: Cell) => {
  const n = parseInt(clean(v), 10)
  return Number.isNaN(n) ? undefined : n
}

/* ------------------------------------------------------------------ rows to ads */

export type RowAction = 'add' | 'update' | 'skip'
export interface ImportRow {
  /** Row number in the sheet, for the office to find it */
  line: number
  data: ProfileDraft
  branchId?: string
  /** Things on this row that could not be read. A row with a blocking problem cannot be imported. */
  problems: string[]
  blocked: boolean
  /** An ad already on the site that looks like the same person */
  match?: { id: string; by: 'id' | 'phone' | 'name' }
  action: RowAction
}

const blankDraft = (): ProfileDraft => ({
  postedBy: 'parents',
  gender: 'female',
  name: '',
  hideName: false,
  dob: '',
  heightCm: 160,
  maritalStatus: 'never',
  religion: 'other',
  ethnicity: 'other',
  motherTongue: 'si',
  district: '',
  country: 'lk',
  education: 'al',
  profession: '',
  diet: 'nonveg',
  drinking: 'no',
  smoking: 'no',
  about: '',
  family: { brothers: 0, sisters: 0 },
  horoscope: { matchRequired: false },
  partner: { ageMin: 20, ageMax: 40, religions: [], maritalStatus: ['never'], livingIn: '' },
  contact: { person: '', phone: '' },
  photoPrivacy: 'onRequest',
})

export function rowsToAds(rows: Cell[][], mapping: (FieldKey | '')[], existing: Profile[], branches: Branch[], defaultBranch: string): ImportRow[] {
  const col = (row: Cell[], key: FieldKey) => {
    const i = mapping.indexOf(key)
    return i < 0 ? undefined : row[i]
  }
  const byPhone = new Map<string, string>()
  const byName = new Map<string, string>()
  for (const ad of existing) {
    const pk = phoneKey(ad.contact.phone)
    if (pk.length >= 9) byPhone.set(`${pk}|${ad.gender}`, ad.id)
    byName.set(`${norm(ad.name)}|${ad.dob}`, ad.id)
  }
  const seen = new Set<string>()
  const out: ImportRow[] = []

  rows.forEach((row, index) => {
    if (row.every((c) => clean(c) === '')) return
    const problems: string[] = []
    let blocked = false
    const d = blankDraft()
    const text = (key: FieldKey) => clean(col(row, key))
    const option = <T extends string>(group: OptGroup, key: FieldKey, label: string): T | undefined => {
      const raw = text(key)
      if (!raw) return undefined
      const hit = readOption(group, raw)
      if (!hit) problems.push(`${label}: "${raw}"`)
      return hit as T | undefined
    }

    const gender = readGender(text('gender'))
    if (gender) d.gender = gender
    else {
      problems.push(`Gender: "${text('gender')}"`)
      blocked = true
    }
    d.name = text('name')
    if (!d.name) {
      problems.push('Name is empty')
      blocked = true
    }
    const dob = readDate(col(row, 'dob'))
    const age = readInt(col(row, 'age'))
    if (dob) d.dob = dob
    else if (age && age >= 18 && age <= 80) {
      d.dob = `${new Date().getFullYear() - age}-01-01`
      problems.push('Date of birth worked out from the age')
    } else {
      problems.push(`Date of birth: "${text('dob') || text('age')}"`)
      blocked = true
    }
    if (d.dob && ageOf(d.dob) < 18) {
      problems.push('Under 18')
      blocked = true
    }
    const height = readHeight(col(row, 'height'))
    if (height) d.heightCm = height
    else if (text('height')) problems.push(`Height: "${text('height')}"`)

    d.maritalStatus = option<MaritalStatus>('maritalStatus', 'maritalStatus', 'Marital status') ?? d.maritalStatus
    d.religion = option<Religion>('religion', 'religion', 'Religion') ?? d.religion
    d.ethnicity = option<Ethnicity>('ethnicity', 'ethnicity', 'Ethnicity') ?? (d.religion === 'hindu' ? 'tamil' : d.religion === 'islam' ? 'moor' : d.religion === 'buddhist' ? 'sinhalese' : d.ethnicity)
    d.motherTongue = option<Lang>('motherTongue', 'motherTongue', 'Mother tongue') ?? (d.ethnicity === 'tamil' || d.ethnicity === 'moor' ? 'ta' : 'si')
    d.district = option<string>('district', 'district', 'District') ?? ''
    d.country = option<string>('country', 'country', 'Country') ?? 'lk'
    d.education = option<Education>('education', 'education', 'Education') ?? d.education
    d.profession = option<string>('profession', 'profession', 'Profession') ?? ''
    d.postedBy = option<PostedBy>('postedBy', 'postedBy', 'Posted by') ?? d.postedBy
    d.caste = text('caste') || undefined
    d.city = text('city') || undefined
    d.workplace = text('workplace') || undefined
    d.about = text('about')
    // A profession we have no word for is kept, in the workplace line, so nothing typed is lost
    if (!d.profession && text('profession')) d.workplace = [text('profession'), d.workplace].filter(Boolean).join(', ')
    d.family = {
      fatherOccupation: readOption('profession', text('father')),
      motherOccupation: readOption('profession', text('mother')),
      brothers: readInt(col(row, 'brothers')) ?? 0,
      sisters: readInt(col(row, 'sisters')) ?? 0,
      notes: [text('father') && !readOption('profession', text('father')) ? `Father: ${text('father')}` : '', text('mother') && !readOption('profession', text('mother')) ? `Mother: ${text('mother')}` : ''].filter(Boolean).join('. ') || undefined,
    }
    d.horoscope = { matchRequired: false, lagna: readOption('lagna', text('lagna')), nakath: readOption('nakath', text('nakath')) }
    const myAge = d.dob ? ageOf(d.dob) : 25
    d.partner = { ...d.partner, ageMin: readInt(col(row, 'partnerAgeMin')) ?? (d.gender === 'female' ? myAge : Math.max(18, myAge - 8)), ageMax: readInt(col(row, 'partnerAgeMax')) ?? (d.gender === 'female' ? myAge + 8 : myAge) }
    d.contact = { person: text('person'), phone: text('phone'), whatsapp: text('whatsapp') || undefined, email: text('email') || undefined, address: text('address') || undefined }
    if (!d.contact.phone) problems.push('No phone number')

    const branchText = norm(text('branch'))
    const branch = branchText ? branches.find((b) => norm(b.name) === branchText || norm(b.code) === branchText) : undefined
    if (branchText && !branch) problems.push(`Branch: "${text('branch')}"`)

    // Is this person already on the site, or twice in the sheet?
    const idText = text('id').toUpperCase()
    const pk = phoneKey(d.contact.phone)
    const phoneId = pk.length >= 9 ? `${pk}|${d.gender}` : ''
    const nameId = `${norm(d.name)}|${d.dob}`
    let match: ImportRow['match']
    if (idText && existing.some((a) => a.id === idText)) match = { id: idText, by: 'id' }
    else if (phoneId && byPhone.has(phoneId)) match = { id: byPhone.get(phoneId) as string, by: 'phone' }
    else if (byName.has(nameId)) match = { id: byName.get(nameId) as string, by: 'name' }
    const repeat = seen.has(phoneId || nameId)
    seen.add(phoneId || nameId)
    if (repeat) problems.push('Same person appears earlier in this sheet')

    out.push({
      line: index + 2,
      data: d,
      branchId: branch?.id ?? defaultBranch,
      problems,
      blocked,
      match,
      action: blocked || repeat ? 'skip' : match?.by === 'id' ? 'update' : match ? 'skip' : 'add',
    })
  })
  return out
}

/* ------------------------------------------------------------------ files */

/** Reads the first sheet of an .xlsx file, or a .csv file, into rows of cells */
export async function readTable(file: File): Promise<Cell[][]> {
  if (/\.csv$/i.test(file.name) || file.type === 'text/csv') return parseCsv(await file.text())
  const { readSheet } = await import('read-excel-file/browser')
  return (await readSheet(file)) as Cell[][]
}

export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  const src = text.replace(/^\uFEFF/, '')
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') {
        cell += '"'
        i++
      } else if (ch === '"') quoted = false
      else cell += ch
    } else if (ch === '"' && cell === '') quoted = true // a quote opens a quoted cell only at its start, so 5'3" stays as typed
    else if (ch === ',') {
      row.push(cell)
      cell = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
    } else cell += ch
  }
  if (cell || row.length) {
    row.push(cell)
    rows.push(row)
  }
  return rows
}

/** The register as rows of plain values, first row the headings. Words are written in English. */
export function adsToRows(ads: Profile[], branches: Branch[]): (string | number)[][] {
  const en = (group: OptGroup, key?: string) => (key ? optLabel(group, key, 'en') : '')
  const branchName = (id?: string) => branches.find((b) => b.id === id)?.name ?? ''
  const rows: (string | number)[][] = [COLUMNS.map((c) => c.header)]
  for (const a of ads) {
    const value: Record<FieldKey, string | number> = {
      id: a.id,
      status: a.status,
      branch: branchName(a.branchId),
      gender: a.gender === 'female' ? 'Female' : 'Male',
      name: a.name,
      dob: a.dob,
      age: ageOf(a.dob),
      height: a.heightCm,
      maritalStatus: en('maritalStatus', a.maritalStatus),
      religion: en('religion', a.religion),
      ethnicity: en('ethnicity', a.ethnicity),
      caste: a.caste ?? '',
      motherTongue: en('motherTongue', a.motherTongue),
      district: en('district', a.district),
      city: a.city ?? '',
      country: en('country', a.country),
      education: en('education', a.education),
      profession: en('profession', a.profession),
      workplace: a.workplace ?? '',
      father: en('profession', a.family.fatherOccupation),
      mother: en('profession', a.family.motherOccupation),
      brothers: a.family.brothers,
      sisters: a.family.sisters,
      lagna: en('lagna', a.horoscope.lagna),
      nakath: en('nakath', a.horoscope.nakath),
      person: a.contact.person,
      phone: a.contact.phone,
      whatsapp: a.contact.whatsapp ?? '',
      address: a.contact.address ?? '',
      email: a.contact.email ?? '',
      about: a.about,
      partnerAgeMin: a.partner.ageMin,
      partnerAgeMax: a.partner.ageMax,
      postedBy: en('postedBy', a.postedBy),
      source: a.source ?? 'site',
      updatedAt: a.updatedAt.slice(0, 10),
    }
    rows.push(COLUMNS.map((c) => value[c.key]))
  }
  return rows
}

/** Downloads the register as an .xlsx file */
export async function downloadRegister(ads: Profile[], branches: Branch[], fileName: string) {
  const { default: writeExcelFile } = await import('write-excel-file/browser')
  const rows = adsToRows(ads, branches)
  const data = rows.map((row, r) => row.map((value) => (r === 0 ? { value, fontWeight: 'bold' as const, backgroundColor: '#F3E2AB' } : { value })))
  await writeExcelFile(data, { columns: COLUMNS.map((c) => ({ width: c.width })), stickyRowsCount: 1 }).toFile(fileName)
}
