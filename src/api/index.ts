/**
 * THE ACTION LAYER
 * ----------------
 * Every change a person can make goes through one function in this file. Each function
 *   1. finds out who is signed in,
 *   2. checks the role table in src/lib/policy.ts,
 *   3. makes the change, and
 *   4. writes the activity log and any notification.
 *
 * In this frontend-only build the "server" is the browser's own storage, so these checks are a
 * model of the real thing, not protection. docs/API.md lists the HTTP endpoint each function
 * stands for; a backend must repeat every check there and never send locked details
 * (phone, address, private photo) to a browser that has not been approved for them.
 */
import { useMemo } from 'react'
import type {
  AdReport,
  AdStatus,
  Branch,
  ChatRequest,
  Gender,
  Message,
  NoticeType,
  Payment,
  PayPurpose,
  Profile,
  ProfileDraft,
  Role,
  Settings,
  Story,
  User,
} from '../types'
import { useCurrentUser, useStore, type ServerData } from '../store/useStore'
import { buildDemoData } from '../data/demo'
import { can, type Permission } from '../lib/policy'
import { site } from '../site.config'
import { isPhone, phoneKey, sha256, shortCode, uid } from '../lib/utils'

export type ApiErrorCode = 'signIn' | 'forbidden' | 'notFound' | 'exists' | 'wrongPassword' | 'blocked' | 'limit' | 'already' | 'invalid' | 'inUse'

export class ApiError extends Error {
  code: ApiErrorCode
  constructor(code: ApiErrorCode) {
    super(code)
    this.code = code
  }
}

const db = () => useStore.getState()
const put = useStore.setState
const now = () => new Date().toISOString()

/** How a sign-in name is stored and compared: phone numbers by their digits, anything else in lower case */
export const contactKey = (v: string) => {
  const clean = v.trim().toLowerCase().replace(/\s+/g, '')
  return isPhone(clean) ? phoneKey(clean) : clean
}

function me(): User | null {
  const s = db()
  return s.users.find((u) => u.id === s.sessionId) ?? null
}
function need(): User {
  const user = me()
  if (!user) throw new ApiError('signIn')
  if (user.blocked) throw new ApiError('blocked')
  return user
}
function allow(permission: Permission): User {
  const user = need()
  if (!can(user.role, permission)) throw new ApiError('forbidden')
  return user
}
/** Branch staff work only on their own branch's ads and on ads that have no branch yet */
const inScope = (user: User, ad: Profile) => user.role !== 'staff' || !ad.branchId || ad.branchId === user.branchId

function audit(user: User, action: string, target: string, detail?: string) {
  put((s) => ({ audit: [{ id: uid(), at: now(), userId: user.id, userName: user.name, role: user.role, action, target, detail }, ...s.audit].slice(0, 400) }))
}
function notify(userId: string | undefined, type: NoticeType, refs: { adId?: string; requestId?: string } = {}) {
  if (!userId) return
  put((s) => ({ notices: [{ id: uid(), userId, type, at: now(), read: false, ...refs }, ...s.notices].slice(0, 300) }))
}
const patchAd = (id: string, patch: Partial<Profile>) => put((s) => ({ ads: s.ads.map((a) => (a.id === id ? { ...a, ...patch } : a)) }))
const findAd = (id: string) => {
  const ad = db().ads.find((a) => a.id === id)
  if (!ad) throw new ApiError('notFound')
  return ad
}

/* ------------------------------------------------------------------ who may see what */

export type Lock = 'open' | 'pending' | 'locked'
export interface Access {
  /** Signed in as branch staff, admin or super admin */
  staff: boolean
  own: boolean
  /** Phone number and address */
  contact: Lock
  /** ask = the owner has to accept this member's request first; none = the ad has no photo */
  photo: Lock | 'ask' | 'none'
}

export function accessTo(ad: Profile, user: User | null, s: Pick<ServerData, 'payments' | 'requests' | 'settings' | 'ads'>): Access {
  const staff = can(user?.role, 'ads.manage')
  const own = Boolean(user && ad.ownerId === user.id)
  const hasPicture = Boolean(ad.photo || ad.avatar)
  if (staff || own) return { staff, own, contact: 'open', photo: hasPicture ? 'open' : 'none' }

  const paid = (purpose: PayPurpose): Lock => {
    if (!user) return 'locked'
    if (s.settings.fees[purpose] === 0) return 'open'
    const mine = s.payments.filter((p) => p.userId === user.id && p.adId === ad.id && p.purpose === purpose)
    return mine.some((p) => p.status === 'approved') ? 'open' : mine.some((p) => p.status === 'pending') ? 'pending' : 'locked'
  }

  let photo: Access['photo'] = 'none'
  if (hasPicture) {
    if (ad.photoPrivacy === 'public') photo = 'open'
    else if (ad.photoPrivacy === 'onRequest') photo = paid('photo')
    else {
      const accepted =
        user &&
        s.requests.some(
          (r) =>
            r.status === 'accepted' &&
            ((r.fromUserId === user.id && r.toAdId === ad.id) || (r.fromUserId === ad.ownerId && s.ads.find((a) => a.id === r.toAdId)?.ownerId === user.id)),
        )
      photo = accepted ? paid('photo') : 'ask'
    }
  }
  return { staff, own, contact: paid('contact'), photo }
}

export function useAccess(ad: Profile): Access {
  const user = useCurrentUser()
  const payments = useStore((s) => s.payments)
  const requests = useStore((s) => s.requests)
  const settings = useStore((s) => s.settings)
  const ads = useStore((s) => s.ads)
  return useMemo(() => accessTo(ad, user, { payments, requests, settings, ads }), [ad, user, payments, requests, settings, ads])
}

/** How many chat messages a person has used and has left in one conversation */
export function chatUsage(requestId: string, userId: string, s: Pick<ServerData, 'messages' | 'settings'>) {
  const used = s.messages.filter((m) => m.requestId === requestId && m.fromUserId === userId && m.kind === 'text').length
  return { used, left: Math.max(0, s.settings.chatLimit - used), limit: s.settings.chatLimit }
}

/* ------------------------------------------------------------------ the actions */

export interface JoinInput {
  name: string
  gender: Gender
  dob: string
  contact: string
  password: string
}

export const api = {
  auth: {
    /** POST /auth/register */
    async register(input: JoinInput): Promise<User> {
      const key = contactKey(input.contact)
      if (db().users.some((u) => u.contact === key)) throw new ApiError('exists')
      const user: User = {
        id: uid(),
        name: input.name.trim(),
        contact: key,
        passHash: await sha256(input.password),
        createdAt: now(),
        role: 'member',
        gender: input.gender,
        dob: input.dob,
        agreedAt: now(),
      }
      put((s) => ({ users: [...s.users, user], sessionId: user.id }))
      return user
    },
    /** POST /auth/login */
    async login(contact: string, password: string): Promise<User> {
      const key = contactKey(contact)
      const user = db().users.find((u) => u.contact === key)
      if (!user) throw new ApiError('notFound')
      if (user.passHash !== (await sha256(password))) throw new ApiError('wrongPassword')
      if (user.blocked) throw new ApiError('blocked')
      put({ sessionId: user.id })
      return user
    },
    /** Demonstration only: sign in as one of the listed accounts without typing the password */
    loginDemo(userId: string): User {
      const user = db().users.find((u) => u.id === userId && u.demo)
      if (!user || !site.demo) throw new ApiError('notFound')
      put({ sessionId: user.id })
      return user
    },
    /** POST /auth/logout */
    logout() {
      put({ sessionId: null })
    },
    /** PATCH /me */
    rename(name: string) {
      const user = need()
      put((s) => ({ users: s.users.map((u) => (u.id === user.id ? { ...u, name: name.trim() } : u)) }))
    },
  },

  ads: {
    /**
     * POST /ads, PATCH /ads/:id
     * A member's new ad waits for payment, then for the office. Staff may add an ad for a walk-in
     * client (office), which goes live at once and records the money taken at the counter.
     */
    submit(draft: ProfileDraft, id?: string, office?: { branchId: string; received: number }): { id: string; status: AdStatus } {
      const user = need()
      const staff = can(user.role, 'ads.manage')
      const s = db()
      if (id) {
        const existing = findAd(id)
        if (existing.ownerId !== user.id && !(staff && inScope(user, existing))) throw new ApiError('forbidden')
        const resubmitted = !staff && (existing.status === 'more_info' || existing.status === 'rejected')
        const status: AdStatus = resubmitted ? 'pending_review' : existing.status
        patchAd(id, { ...draft, status, updatedAt: now(), adminNote: resubmitted ? undefined : existing.adminNote, ...(staff && office ? { branchId: office.branchId } : {}) })
        if (staff && existing.ownerId !== user.id) audit(user, 'ad.edit', id)
        return { id, status }
      }
      const highest = s.ads.reduce((max, a) => Math.max(max, parseInt(a.id.split('-')[1] ?? '0', 10) || 0), 2000)
      const newId = `${site.idPrefix}-${highest + 1}`
      const asOffice = staff && Boolean(office)
      const fee = s.settings.fees.post
      const status: AdStatus = asOffice ? 'active' : fee > 0 ? 'pending_payment' : s.settings.approveAds ? 'pending_review' : 'active'
      const ad: Profile = {
        ...draft,
        id: newId,
        ownerId: asOffice ? undefined : user.id,
        status,
        source: asOffice ? 'office' : 'site',
        branchId: asOffice ? office?.branchId : undefined,
        createdAt: now(),
        updatedAt: now(),
        agreedAt: now(),
        verified: asOffice,
        featured: false,
      }
      put((st) => ({ ads: [ad, ...st.ads] }))
      if (asOffice) {
        if (office && office.received > 0) {
          const payment: Payment = { id: uid(), ref: shortCode('P'), userId: '', purpose: 'post', adId: newId, amount: office.received, method: 'office', status: 'approved', createdAt: now(), reviewedAt: now(), reviewedBy: user.id }
          put((st) => ({ payments: [payment, ...st.payments] }))
        }
        audit(user, 'ad.addForClient', newId)
      }
      return { id: newId, status }
    },
    /** PATCH /ads/:id/status. The owner may only pause and resume a live ad. */
    setStatus(id: string, status: 'active' | 'paused' | 'married') {
      const user = need()
      const ad = findAd(id)
      const staff = can(user.role, 'ads.manage') && inScope(user, ad)
      const ownerMay = ad.ownerId === user.id && (ad.status === 'active' || ad.status === 'paused') && status !== 'married'
      if (!staff && !ownerMay) throw new ApiError('forbidden')
      patchAd(id, { status })
      if (staff && ad.ownerId !== user.id) audit(user, `ad.${status}`, id)
    },
    /** POST /admin/ads/:id/review */
    review(id: string, decision: 'approve' | 'more_info' | 'reject', note = '') {
      const user = allow('ads.manage')
      const ad = findAd(id)
      if (!inScope(user, ad)) throw new ApiError('forbidden')
      if (decision === 'approve') {
        patchAd(id, { status: 'active', adminNote: undefined })
        // Approving the ad also accepts the posting slip that came with it
        put((s) => ({
          payments: s.payments.map((p) => (p.adId === id && p.purpose === 'post' && p.status === 'pending' ? { ...p, status: 'approved', reviewedAt: now(), reviewedBy: user.id } : p)),
        }))
        notify(ad.ownerId, 'ad_approved', { adId: id })
      } else if (decision === 'more_info') {
        patchAd(id, { status: 'more_info', adminNote: note.trim() })
        notify(ad.ownerId, 'ad_more_info', { adId: id })
      } else {
        patchAd(id, { status: 'rejected', adminNote: note.trim() })
        notify(ad.ownerId, 'ad_rejected', { adId: id })
      }
      audit(user, `ad.${decision}`, id, note.trim() || undefined)
    },
    /** PATCH /admin/ads/:id */
    mark(id: string, patch: Partial<Pick<Profile, 'verified' | 'featured' | 'branchId'>>) {
      const user = allow('ads.manage')
      const ad = findAd(id)
      if (!inScope(user, ad)) throw new ApiError('forbidden')
      patchAd(id, patch)
      audit(user, 'ad.mark', id, JSON.stringify(patch))
    },
    /** DELETE /ads/:id */
    remove(id: string) {
      const user = need()
      const ad = findAd(id)
      if (ad.ownerId !== user.id && !can(user.role, 'ads.delete')) throw new ApiError('forbidden')
      put((s) => ({ ads: s.ads.filter((a) => a.id !== id), requests: s.requests.filter((r) => r.toAdId !== id) }))
      if (ad.ownerId !== user.id) audit(user, 'ad.delete', id)
    },
    /** POST /ads/:id/reports. Anyone may report an ad. */
    report(id: string, reason: string) {
      const report: AdReport = { id: uid(), profileId: id, reason, date: now(), byUserId: me()?.id }
      put((s) => ({ reports: [report, ...s.reports] }))
    },
    /** POST /admin/reports/:id/resolve */
    resolveReport(reportId: string, pauseAd: boolean) {
      const user = allow('reports.manage')
      const report = db().reports.find((r) => r.id === reportId)
      if (!report) throw new ApiError('notFound')
      put((s) => ({ reports: s.reports.map((r) => (r.id === reportId ? { ...r, resolved: true } : r)) }))
      if (pauseAd) patchAd(report.profileId, { status: 'paused' })
      audit(user, pauseAd ? 'report.pauseAd' : 'report.dismiss', report.profileId)
    },
  },

  payments: {
    /** POST /payments. The member says "I have paid" and attaches the slip or sends it on WhatsApp. */
    create(input: { purpose: PayPurpose; adId: string; method: 'slip' | 'whatsapp'; slip?: string }): Payment {
      const user = need()
      const s = db()
      const ad = findAd(input.adId)
      if (input.purpose === 'post' && ad.ownerId !== user.id) throw new ApiError('forbidden')
      const open = s.payments.find((p) => p.userId === user.id && p.adId === input.adId && p.purpose === input.purpose && p.status !== 'rejected')
      if (open) return open
      const payment: Payment = {
        id: uid(),
        ref: shortCode('P'),
        userId: user.id,
        purpose: input.purpose,
        adId: input.adId,
        amount: s.settings.fees[input.purpose],
        method: input.method,
        slip: input.method === 'slip' ? input.slip : undefined,
        status: 'pending',
        createdAt: now(),
      }
      put((st) => ({ payments: [payment, ...st.payments] }))
      if (input.purpose === 'post' && ad.status === 'pending_payment') patchAd(ad.id, { status: 'pending_review' })
      return payment
    },
    /** POST /admin/payments/:id/review */
    review(id: string, approve: boolean, note = '') {
      const user = allow('payments.review')
      const payment = db().payments.find((p) => p.id === id)
      if (!payment) throw new ApiError('notFound')
      put((s) => ({
        payments: s.payments.map((p) => (p.id === id ? { ...p, status: approve ? 'approved' : 'rejected', note: note.trim() || undefined, reviewedAt: now(), reviewedBy: user.id } : p)),
      }))
      notify(payment.userId || undefined, approve ? 'payment_approved' : 'payment_rejected', { adId: payment.adId })
      if (payment.purpose === 'post') {
        const ad = db().ads.find((a) => a.id === payment.adId)
        if (ad && !approve && ad.status === 'pending_review') patchAd(ad.id, { status: 'pending_payment' })
        if (ad && approve && ad.status === 'pending_review' && !db().settings.approveAds) {
          patchAd(ad.id, { status: 'active' })
          notify(ad.ownerId, 'ad_approved', { adId: ad.id })
        }
      }
      audit(user, approve ? 'payment.approve' : 'payment.reject', payment.ref, `${payment.purpose} ${payment.adId} Rs. ${payment.amount}`)
    },
    /** POST /admin/payments. Money taken at the counter from a member who has an account. */
    recordAtOffice(input: { contact: string; adId: string; purpose: PayPurpose; amount: number }): Payment {
      const user = allow('payments.review')
      const member = db().users.find((u) => u.contact === contactKey(input.contact))
      if (!member) throw new ApiError('notFound')
      findAd(input.adId)
      const payment: Payment = {
        id: uid(),
        ref: shortCode('P'),
        userId: member.id,
        purpose: input.purpose,
        adId: input.adId,
        amount: input.amount,
        method: 'office',
        status: 'approved',
        createdAt: now(),
        reviewedAt: now(),
        reviewedBy: user.id,
      }
      put((s) => ({ payments: [payment, ...s.payments] }))
      notify(member.id, 'payment_approved', { adId: input.adId })
      audit(user, 'payment.office', payment.ref, `${input.purpose} ${input.adId} Rs. ${input.amount}`)
      return payment
    },
  },

  requests: {
    /** POST /requests */
    send(adId: string, message: string): ChatRequest {
      const user = need()
      const ad = findAd(adId)
      if (ad.ownerId === user.id) throw new ApiError('invalid')
      // One request per ad. A declined request cannot be sent again, so nobody is pestered.
      if (db().requests.some((r) => r.fromUserId === user.id && r.toAdId === adId)) throw new ApiError('already')
      const request: ChatRequest = { id: uid(), fromUserId: user.id, toAdId: adId, message: message.trim(), status: 'pending', createdAt: now() }
      put((s) => ({ requests: [request, ...s.requests] }))
      notify(ad.ownerId, 'request_new', { adId, requestId: request.id })
      return request
    },
    /** POST /requests/:id/respond. The ad's owner answers; staff answer for a client who has no account. */
    respond(id: string, accept: boolean) {
      const user = need()
      const request = db().requests.find((r) => r.id === id)
      if (!request) throw new ApiError('notFound')
      const ad = findAd(request.toAdId)
      const asOwner = ad.ownerId === user.id
      const asOffice = !ad.ownerId && can(user.role, 'requests.office') && inScope(user, ad)
      if (!asOwner && !asOffice) throw new ApiError('forbidden')
      put((s) => ({
        requests: s.requests.map((r) => (r.id === id ? { ...r, status: accept ? 'accepted' : 'declined', respondedAt: now(), respondedBy: asOwner ? 'owner' : 'office' } : r)),
      }))
      notify(request.fromUserId, accept ? 'request_accepted' : 'request_declined', { adId: ad.id, requestId: id })
      if (asOffice) audit(user, accept ? 'request.accept' : 'request.decline', ad.id)
    },
    /** DELETE /requests/:id */
    withdraw(id: string) {
      const user = need()
      const request = db().requests.find((r) => r.id === id)
      if (!request || request.fromUserId !== user.id) throw new ApiError('forbidden')
      put((s) => ({ requests: s.requests.filter((r) => r.id !== id), messages: s.messages.filter((m) => m.requestId !== id) }))
    },
  },

  messages: {
    /** POST /requests/:id/messages. Only the two people in an accepted request, and only up to the limit. */
    send(requestId: string, text: string, kind: Message['kind'] = 'text'): Message {
      const user = need()
      const s = db()
      const request = s.requests.find((r) => r.id === requestId)
      if (!request || request.status !== 'accepted') throw new ApiError('notFound')
      const ad = findAd(request.toAdId)
      const other = user.id === request.fromUserId ? ad.ownerId : user.id === ad.ownerId ? request.fromUserId : null
      if (!other) throw new ApiError('forbidden')
      if (kind === 'text' && chatUsage(requestId, user.id, s).left <= 0) throw new ApiError('limit')
      const message: Message = { id: uid(), requestId, fromUserId: user.id, text: text.trim().slice(0, 500), kind, at: now() }
      put((st) => ({ messages: [...st.messages, message] }))
      if (!s.notices.some((n) => n.userId === other && n.type === 'message_new' && n.requestId === requestId && !n.read)) notify(other, 'message_new', { adId: ad.id, requestId })
      return message
    },
  },

  notices: {
    /** POST /notifications/read */
    read(ids?: string[]) {
      const user = need()
      put((s) => ({ notices: s.notices.map((n) => (n.userId === user.id && (!ids || ids.includes(n.id)) ? { ...n, read: true } : n)) }))
    },
  },

  admin: {
    /** PUT /admin/settings */
    saveSettings(patch: Partial<Settings>) {
      const user = allow('settings.edit')
      put((s) => ({ settings: { ...s.settings, ...patch, fees: { ...s.settings.fees, ...patch.fees }, photos: { ...s.settings.photos, ...patch.photos } } }))
      audit(user, 'settings.save', 'settings', Object.keys(patch).join(', '))
    },
    /** POST /admin/branches, PUT /admin/branches/:id */
    saveBranch(branch: Omit<Branch, 'id'> & { id?: string }) {
      const user = allow('branches.manage')
      const id = branch.id ?? `br-${uid().slice(0, 6)}`
      put((s) => ({ branches: branch.id ? s.branches.map((b) => (b.id === id ? { ...branch, id } : b)) : [...s.branches, { ...branch, id }] }))
      audit(user, branch.id ? 'branch.edit' : 'branch.add', branch.name)
    },
    /** DELETE /admin/branches/:id */
    removeBranch(id: string) {
      const user = allow('branches.manage')
      const s = db()
      if (s.ads.some((a) => a.branchId === id) || s.users.some((u) => u.branchId === id)) throw new ApiError('inUse')
      put((st) => ({ branches: st.branches.filter((b) => b.id !== id) }))
      audit(user, 'branch.delete', id)
    },
    /** POST /admin/stories, PUT /admin/stories/:id */
    saveStory(story: Omit<Story, 'id'> & { id?: string }) {
      const user = allow('stories.manage')
      const id = story.id ?? `st-${uid().slice(0, 6)}`
      put((s) => ({ stories: story.id ? s.stories.map((x) => (x.id === id ? { ...story, id } : x)) : [{ ...story, id }, ...s.stories] }))
      audit(user, story.id ? 'story.edit' : 'story.add', `${story.bride} & ${story.groom}`)
    },
    /** DELETE /admin/stories/:id */
    removeStory(id: string) {
      const user = allow('stories.manage')
      put((s) => ({ stories: s.stories.filter((x) => x.id !== id) }))
      audit(user, 'story.delete', id)
    },
    /** PATCH /admin/members/:id */
    blockMember(id: string, blocked: boolean) {
      const user = allow('members.block')
      put((s) => ({ users: s.users.map((u) => (u.id === id && u.role === 'member' ? { ...u, blocked } : u)) }))
      audit(user, blocked ? 'member.block' : 'member.unblock', id)
    },
    /** POST /admin/staff, PUT /admin/staff/:id */
    async saveStaff(input: { id?: string; name: string; contact: string; password?: string; role: Extract<Role, 'staff' | 'admin'>; branchId?: string }) {
      const user = allow(input.role === 'admin' ? 'admins.manage' : 'staff.manage')
      const key = contactKey(input.contact)
      const s = db()
      if (s.users.some((u) => u.contact === key && u.id !== input.id)) throw new ApiError('exists')
      if (!input.id && !input.password) throw new ApiError('invalid')
      const passHash = input.password ? await sha256(input.password) : undefined
      if (input.id) {
        const target = s.users.find((u) => u.id === input.id)
        if (!target || target.role === 'member' || target.role === 'super') throw new ApiError('forbidden')
        if (target.role === 'admin' && !can(user.role, 'admins.manage')) throw new ApiError('forbidden')
        put((st) => ({
          users: st.users.map((u) => (u.id === input.id ? { ...u, name: input.name.trim(), contact: key, role: input.role, branchId: input.branchId, ...(passHash ? { passHash } : {}) } : u)),
        }))
      } else {
        const staff: User = { id: uid(), name: input.name.trim(), contact: key, passHash: passHash ?? '', createdAt: now(), role: input.role, branchId: input.branchId }
        put((st) => ({ users: [...st.users, staff] }))
      }
      audit(user, input.id ? 'staff.edit' : 'staff.add', input.name, input.role)
    },
    /** DELETE /admin/staff/:id */
    removeStaff(id: string) {
      const target = db().users.find((u) => u.id === id)
      if (!target || target.role === 'member' || target.role === 'super') throw new ApiError('forbidden')
      const user = allow(target.role === 'admin' ? 'admins.manage' : 'staff.manage')
      if (target.id === user.id) throw new ApiError('invalid')
      put((s) => ({ users: s.users.filter((u) => u.id !== id) }))
      audit(user, 'staff.delete', target.name)
    },
    /**
     * POST /admin/import
     * Rows read from the Excel register. update = change the ad with that number, add = a new ad.
     */
    importAds(rows: { action: 'add' | 'update'; id?: string; data: ProfileDraft; branchId?: string }[], publish: boolean): { added: number; updated: number } {
      const user = allow('excel.use')
      let next = db().ads.reduce((max, a) => Math.max(max, parseInt(a.id.split('-')[1] ?? '0', 10) || 0), 2000)
      let added = 0
      let updated = 0
      const fresh: Profile[] = []
      const patches = new Map<string, Partial<Profile>>()
      for (const row of rows) {
        if (row.action === 'update' && row.id) {
          patches.set(row.id, { ...row.data, branchId: row.branchId, updatedAt: now() })
          updated++
        } else {
          next += 1
          fresh.push({ ...row.data, id: `${site.idPrefix}-${next}`, status: publish ? 'active' : 'paused', source: 'import', branchId: row.branchId, createdAt: now(), updatedAt: now(), verified: false, featured: false })
          added++
        }
      }
      put((s) => ({ ads: [...fresh, ...s.ads.map((a) => (patches.has(a.id) ? { ...a, ...patches.get(a.id) } : a))] }))
      audit(user, 'excel.import', 'ads', `${added} added, ${updated} updated`)
      return { added, updated }
    },
    /** Written to the activity log when the register is downloaded */
    noteExport(count: number) {
      const user = allow('excel.use')
      audit(user, 'excel.export', 'ads', `${count} rows`)
    },
  },

  super: {
    /** GET /super/backup */
    backup(): ServerData {
      const user = allow('super.open')
      const { users, ads, payments, requests, messages, notices, settings, branches, stories, audit: log, reports } = db()
      audit(user, 'backup.download', 'all')
      return { users, ads, payments, requests, messages, notices, settings, branches, stories, audit: log, reports }
    },
    /** POST /super/restore */
    restore(data: ServerData) {
      const user = allow('super.open')
      if (!Array.isArray(data.users) || !Array.isArray(data.ads) || !data.settings) throw new ApiError('invalid')
      if (!data.users.some((u) => u.id === user.id)) throw new ApiError('invalid')
      put({ ...data })
      audit(user, 'backup.restore', 'all')
    },
    /** POST /super/reset. Back to the starting sample data. */
    reset() {
      allow('super.open')
      put({ ...buildDemoData(), sessionId: 'u-super' })
    },
  },
}

/** Runs an action and turns a refusal into a readable message key instead of a crash */
export function attempt<T>(fn: () => T): { ok: true; value: T } | { ok: false; code: ApiErrorCode } {
  try {
    return { ok: true, value: fn() }
  } catch (e) {
    if (e instanceof ApiError) return { ok: false, code: e.code }
    throw e
  }
}
