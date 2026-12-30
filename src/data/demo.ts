/**
 * STARTING DATA
 * -------------
 * What the site holds the first time it opens in a browser: the sample ads, the demonstration
 * sign-ins, a few sample payments and requests so every admin screen has something to show,
 * the starting fees and the sample branches.
 *
 * None of this is real. A backend replaces this file with its database.
 */
import type { Branch, ChatRequest, Notice, Payment, Profile, Settings, Story, User } from '../types'
import type { ServerData } from '../store/useStore'
import { site } from '../site.config'
import { hashOf } from '../lib/utils'
import { getSampleProfiles } from './seed'

/** sha-256 of site.demoPassword ('demo1234') */
const DEMO_HASH = '0ead2060b65992dca4769af601a1b3a35ef38cfad2c2c465bb160ea764157c5d'
const T0 = '2026-12-01T04:30:00.000Z'

export const DEMO_USERS: User[] = [
  { id: 'u-kumari', name: 'Kumari Perera', contact: '0710000001', passHash: DEMO_HASH, createdAt: T0, role: 'member', gender: 'female', dob: '1998-03-14', agreedAt: T0, demo: true },
  { id: 'u-nimal', name: 'Nimal Fernando', contact: '0710000002', passHash: DEMO_HASH, createdAt: T0, role: 'member', gender: 'male', dob: '1994-08-02', agreedAt: T0, demo: true },
  { id: 'u-sanduni', name: 'Sanduni Silva', contact: '0710000003', passHash: DEMO_HASH, createdAt: T0, role: 'member', gender: 'female', dob: '1996-11-21', agreedAt: T0, demo: true },
  { id: 'u-staff', name: 'Kandy branch staff', contact: 'staff', passHash: DEMO_HASH, createdAt: T0, role: 'staff', branchId: 'br-kdy', demo: true },
  { id: 'u-admin', name: 'Matchmaker', contact: 'admin', passHash: DEMO_HASH, createdAt: T0, role: 'admin', demo: true },
  { id: 'u-super', name: 'Developer', contact: 'super', passHash: DEMO_HASH, createdAt: T0, role: 'super', demo: true },
]

const NORTH_EAST = ['jaffna', 'kilinochchi', 'mullaitivu', 'vavuniya', 'mannar', 'trincomalee', 'batticaloa', 'ampara']
const HILL = ['kandy', 'matale', 'nuwaraeliya', 'badulla', 'kurunegala', 'kegalle', 'anuradhapura', 'polonnaruwa', 'monaragala', 'ratnapura']
const TONES = ['', '', '-dark', '-dark', '-light']

/** Gives each sample ad a branch, a source and a stand-in picture */
function dress(p: Profile): Profile {
  const h = hashOf(p.id)
  const tone = TONES[h % TONES.length]
  const face =
    p.gender === 'female'
      ? p.religion === 'islam' && h % 4 !== 0
        ? 'woman-headscarf'
        : h % 3 === 0
          ? 'woman-curly'
          : 'woman'
      : h % 5 === 0
        ? 'man-beard'
        : h % 3 === 1
          ? 'man-curly'
          : 'man'
  const hasPicture = h % 6 !== 0
  return {
    ...p,
    branchId: NORTH_EAST.includes(p.district) ? 'br-jaf' : HILL.includes(p.district) ? 'br-kdy' : 'br-ho',
    source: h % 5 < 2 ? 'office' : 'site',
    avatar: hasPicture ? face + tone : undefined,
    photoPrivacy: !hasPicture ? 'public' : p.photoPrivacy === 'onRequest' && h % 4 === 1 ? 'ask' : p.photoPrivacy,
    agreedAt: p.createdAt,
  }
}

const SAMPLE_STORIES: Story[] = [
  { id: 's1', sample: true, bride: 'Nimasha', groom: 'Kavindu', names: { en: ['Nimasha', 'Kavindu'], si: ['නිමාෂා', 'කවිඳු'], ta: ['நிமாஷா', 'கவிந்து'] }, date: '2026-05-15', district: 'kandy' },
  { id: 's2', sample: true, bride: 'Tharani', groom: 'Arun', names: { en: ['Tharani', 'Arun'], si: ['තාරණී', 'අරුන්'], ta: ['தாரணி', 'அருண்'] }, date: '2026-08-27', district: 'jaffna' },
  { id: 's3', sample: true, bride: 'Ayesha', groom: 'Imran', names: { en: ['Ayesha', 'Imran'], si: ['අයේෂා', 'ඉම්රාන්'], ta: ['ஆயிஷா', 'இம்ரான்'] }, date: '2026-09-20', district: 'colombo' },
  { id: 's4', sample: true, bride: 'Shanelle', groom: 'Dilan', names: { en: ['Shanelle', 'Dilan'], si: ['ෂනෙල්', 'ඩිලාන්'], ta: ['ஷனெல்', 'டிலான்'] }, date: '2026-11-07', district: 'gampaha' },
]

export function defaultSettings(): Settings {
  const d = site.defaults
  return {
    fees: { ...d.fees },
    adDays: d.adDays,
    chatLimit: d.chatLimit,
    whatsapp: site.contact.whatsapp,
    bankAccounts: d.bankAccounts.map((b) => ({ ...b })),
    approveAds: true,
    guestsCanOpenAds: false,
    showCaste: true,
    photos: { hero: site.photos.hero || undefined, about: site.photos.about || undefined },
  }
}

export function buildDemoData(): ServerData {
  const samples = getSampleProfiles().map(dress)
  const firstOf = (gender: Profile['gender']) => samples.find((p) => p.gender === gender && p.country === 'lk' && p.postedBy === 'self') ?? samples[0]
  const own = (base: Profile, id: string, user: User, extra: Partial<Profile>): Profile => ({
    ...base,
    id,
    ownerId: user.id,
    name: user.name.split(' ')[0],
    hideName: false,
    dob: user.dob ?? base.dob,
    postedBy: 'self',
    source: 'site',
    featured: false,
    createdAt: T0,
    updatedAt: T0,
    ...extra,
  })
  const [kumari, nimal, sanduni] = DEMO_USERS
  const prefix = site.idPrefix
  const demoAds: Profile[] = [
    own(firstOf('female'), `${prefix}-2001`, kumari, { avatar: 'woman', photoPrivacy: 'ask', verified: true }),
    own(firstOf('male'), `${prefix}-2002`, nimal, { avatar: 'man-curly', photoPrivacy: 'public', verified: true }),
    own(firstOf('female'), `${prefix}-2003`, sanduni, { avatar: 'woman-curly-dark', photoPrivacy: 'onRequest', verified: false, status: 'pending_review' }),
  ]
  const fees = site.defaults.fees
  const otherBride = samples.find((p) => p.gender === 'female' && p.id !== firstOf('female').id) ?? samples[0]
  const payments: Payment[] = [
    { id: 'pay-1', ref: 'P-7KQ4', userId: sanduni.id, purpose: 'post', adId: `${prefix}-2003`, amount: fees.post, method: 'whatsapp', status: 'pending', createdAt: '2026-12-28T05:10:00.000Z' },
    { id: 'pay-2', ref: 'P-M2XD', userId: nimal.id, purpose: 'contact', adId: otherBride.id, amount: fees.contact, method: 'whatsapp', status: 'pending', createdAt: '2026-12-29T09:40:00.000Z' },
    { id: 'pay-3', ref: 'P-A9TR', userId: kumari.id, purpose: 'post', adId: `${prefix}-2001`, amount: fees.post, method: 'office', status: 'approved', createdAt: T0, reviewedAt: T0, reviewedBy: 'u-admin' },
    { id: 'pay-4', ref: 'P-C4WN', userId: nimal.id, purpose: 'post', adId: `${prefix}-2002`, amount: fees.post, method: 'office', status: 'approved', createdAt: T0, reviewedAt: T0, reviewedBy: 'u-admin' },
  ]
  const officeAd = samples.find((p) => p.gender === 'female' && p.source === 'office') ?? samples[1]
  const requests: ChatRequest[] = [{ id: 'req-1', fromUserId: nimal.id, toAdId: officeAd.id, message: '', status: 'pending', createdAt: '2026-12-29T10:05:00.000Z' }]
  const notices: Notice[] = []
  const branches: Branch[] = site.defaults.branches.map((b) => ({ ...b }))
  return {
    users: DEMO_USERS.map((u) => ({ ...u })),
    ads: [...demoAds, ...samples],
    payments,
    requests,
    messages: [],
    notices,
    settings: defaultSettings(),
    branches,
    stories: SAMPLE_STORIES.map((s) => ({ ...s })),
    audit: [],
    reports: [],
  }
}
