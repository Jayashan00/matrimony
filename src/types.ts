export type Lang = 'si' | 'en' | 'ta'
export type Gender = 'male' | 'female'
export type PostedBy = 'self' | 'parents' | 'sibling' | 'relative' | 'friend'
export type MaritalStatus = 'never' | 'divorced' | 'widowed' | 'separated'
export type Religion = 'buddhist' | 'hindu' | 'islam' | 'catholic' | 'christian' | 'other'
export type Ethnicity = 'sinhalese' | 'tamil' | 'moor' | 'burgher' | 'malay' | 'other'
export type Education = 'ol' | 'al' | 'diploma' | 'bachelor' | 'professional' | 'master' | 'phd'
export type Habit = 'no' | 'occasionally' | 'yes'
export type Diet = 'veg' | 'nonveg'
export type Gana = 'deva' | 'manushya' | 'rakshasa'
export type YesNoUnknown = 'yes' | 'no' | 'unknown'
export type PhotoPrivacy = 'public' | 'onRequest'

export interface Horoscope {
  lagna?: string
  nakath?: string
  gana?: Gana
  kuja?: YesNoUnknown
  birthTime?: string
  birthPlace?: string
  matchRequired: boolean
}

export interface Family {
  fatherOccupation?: string
  motherOccupation?: string
  brothers: number
  sisters: number
  notes?: string
}

export interface PartnerPrefs {
  ageMin: number
  ageMax: number
  heightMin?: number
  religions: Religion[]
  minEducation?: Education
  maritalStatus: MaritalStatus[]
  livingIn: '' | 'lk' | 'abroad'
  notes?: string
  /** Sample ads only: index of a translated note template */
  notesTemplate?: number
}

export interface Contact {
  person: string
  phone: string
  whatsapp?: string
  email?: string
  bestTime?: string
}

export interface Profile {
  id: string
  ownerId?: string
  sample?: boolean
  status: 'active' | 'paused'
  createdAt: string
  updatedAt: string
  postedBy: PostedBy
  gender: Gender
  name: string
  hideName: boolean
  dob: string
  heightCm: number
  maritalStatus: MaritalStatus
  religion: Religion
  ethnicity: Ethnicity
  motherTongue: Lang
  caste?: string
  district: string
  city?: string
  country: string
  education: Education
  profession: string
  workplace?: string
  diet: Diet
  drinking: Habit
  smoking: Habit
  about: string
  /** Sample ads only: index of a translated "about" template */
  aboutTemplate?: number
  family: Family
  horoscope: Horoscope
  partner: PartnerPrefs
  contact: Contact
  photo?: string
  photoPrivacy: PhotoPrivacy
  verified: boolean
  featured: boolean
}

export type ProfileDraft = Omit<Profile, 'id' | 'ownerId' | 'createdAt' | 'updatedAt' | 'verified' | 'featured' | 'sample' | 'status'>

export interface User {
  id: string
  name: string
  contact: string
  passHash: string
  createdAt: string
}

export interface Interest {
  profileId: string
  message: string
  date: string
}

export interface SavedSearch {
  id: string
  name: string
  query: string
  date: string
}

export interface ViewerPrefs extends PartnerPrefs {
  seeking: Gender
  districts: string[]
}

export type SortKey = 'newest' | 'oldest' | 'ageAsc' | 'ageDesc' | 'heightAsc' | 'heightDesc' | 'match'

export interface Filters {
  q: string
  gender: '' | Gender
  ageMin: number
  ageMax: number
  heightMin: number
  heightMax: number
  religion: string[]
  ethnicity: string[]
  marital: string[]
  district: string[]
  country: string[]
  livingIn: '' | 'lk' | 'abroad'
  education: string[]
  profession: string[]
  motherTongue: string[]
  postedBy: string[]
  lagna: string[]
  horoscope: '' | 'required' | 'notRequired'
  diet: '' | Diet
  nonDrinker: boolean
  nonSmoker: boolean
  verified: boolean
  withPhoto: boolean
  sort: SortKey
  page: number
}
