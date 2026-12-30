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
/**
 * public    = every signed-in member sees the photo
 * onRequest = shown blurred; a member sees it after the office approves their request (and fee)
 * ask       = as onRequest, and the owner must also have accepted that member's request
 */
export type PhotoPrivacy = 'public' | 'onRequest' | 'ask'
export type Role = 'member' | 'staff' | 'admin' | 'super'
/** pending_payment → pending_review → active. more_info = the office asked the poster to add something. */
export type AdStatus = 'pending_payment' | 'pending_review' | 'more_info' | 'active' | 'paused' | 'rejected' | 'married'
/** site = posted by a member, office = entered by staff for a walk-in client, import = came from the Excel register */
export type AdSource = 'site' | 'office' | 'import'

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
  /** Home address. Locked like the phone number. */
  address?: string
}

export interface Profile {
  id: string
  ownerId?: string
  sample?: boolean
  status: AdStatus
  branchId?: string
  source?: AdSource
  /** What the office wrote when it asked for more details or rejected the ad */
  adminNote?: string
  /** When the poster ticked the declaration */
  agreedAt?: string
  /** Sample ads only: marks the ad as having a picture, so the photo lock can be tried out. No file is behind it; a plain shape is shown. */
  avatar?: string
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

export type ProfileDraft = Omit<Profile, 'id' | 'ownerId' | 'createdAt' | 'updatedAt' | 'verified' | 'featured' | 'sample' | 'status' | 'branchId' | 'source' | 'adminNote' | 'agreedAt' | 'avatar'>

export interface User {
  id: string
  name: string
  /** Mobile number or email, lower case, no spaces. Used to sign in. */
  contact: string
  passHash: string
  createdAt: string
  role: Role
  gender?: Gender
  dob?: string
  /** Staff only: the branch they work at */
  branchId?: string
  blocked?: boolean
  agreedAt?: string
  /** Demonstration account listed on the sign-in page */
  demo?: boolean
}

export type PayPurpose = 'post' | 'contact' | 'photo'
export type PayMethod = 'slip' | 'whatsapp' | 'office' | 'free'
export type PayStatus = 'pending' | 'approved' | 'rejected'

/** One payment a member says they made. The office checks the slip and approves or rejects it. */
export interface Payment {
  id: string
  /** Short code the member writes on the slip or in the WhatsApp message */
  ref: string
  userId: string
  purpose: PayPurpose
  adId: string
  amount: number
  method: PayMethod
  /** Picture of the bank slip, when it was uploaded on the site */
  slip?: string
  status: PayStatus
  note?: string
  createdAt: string
  reviewedAt?: string
  reviewedBy?: string
}

export type RequestStatus = 'pending' | 'accepted' | 'declined'

/** "I would like to talk to this family." The other side accepts before any chat opens. */
export interface ChatRequest {
  id: string
  fromUserId: string
  toAdId: string
  message: string
  status: RequestStatus
  createdAt: string
  respondedAt?: string
  /** owner = the member answered, office = staff answered for a client who has no account */
  respondedBy?: 'owner' | 'office'
}

export interface Message {
  id: string
  requestId: string
  fromUserId: string
  text: string
  /** whatsapp = the sender chose to share their WhatsApp number */
  kind: 'text' | 'whatsapp'
  at: string
}

export type NoticeType =
  | 'request_new'
  | 'request_accepted'
  | 'request_declined'
  | 'message_new'
  | 'payment_approved'
  | 'payment_rejected'
  | 'ad_approved'
  | 'ad_more_info'
  | 'ad_rejected'

export interface Notice {
  id: string
  userId: string
  type: NoticeType
  adId?: string
  requestId?: string
  at: string
  read: boolean
}

export interface BankAccount {
  id: string
  bank: string
  branch: string
  name: string
  number: string
}

/** Everything the matchmaker can change from the admin panel */
export interface Settings {
  fees: {
    /** To publish an ad */
    post: number
    /** To see the phone number and address of one ad */
    contact: number
    /** To see the protected photo of one ad */
    photo: number
    /** Payable when a marriage is arranged through the service. 0 = not charged. */
    success: number
  }
  /** How many days a paid ad stays live */
  adDays: number
  /** Messages each person may send in one chat before moving to WhatsApp */
  chatLimit: number
  /** Office WhatsApp number that receives slips */
  whatsapp: string
  bankAccounts: BankAccount[]
  /** New and edited ads wait for the office before they go live */
  approveAds: boolean
  /** Visitors who have not joined may open a full ad */
  guestsCanOpenAds: boolean
  /** Show the optional caste field on forms, ads and filters */
  showCaste: boolean
  /** Photos the office uploaded for the two arches on the home page */
  photos: { hero?: string; about?: string }
}

export interface Branch {
  id: string
  name: string
  /** Short code used in the Excel register, e.g. KDY */
  code: string
  district: string
  phone: string
  active: boolean
}

/** A couple shown in the pull-out wedding card */
export interface Story {
  id: string
  /** true = an invented example. Real couples are added by the office with their permission. */
  sample: boolean
  bride: string
  groom: string
  /** Sample couples only: the two names written in each language */
  names?: Record<Lang, [string, string]>
  date: string
  district: string
  /** The couple's own photo, uploaded by the office */
  photo?: string
}

export interface AuditEntry {
  id: string
  at: string
  userId: string
  userName: string
  role: Role
  action: string
  target: string
  detail?: string
}

export interface AdReport {
  id: string
  profileId: string
  reason: string
  date: string
  byUserId?: string
  resolved?: boolean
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

