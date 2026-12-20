/**
 * APP STATE
 * ---------
 * Everything the visitor does is kept in the browser (localStorage) so the site works without a server.
 * When a backend is added, replace the bodies of these actions with API calls. The pages only use
 * these actions, so nothing else needs to change. See README for the list.
 */
import { useMemo } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Interest, Lang, Profile, ProfileDraft, SavedSearch, User, ViewerPrefs } from '../types'
import { getSampleProfiles } from '../data/seed'
import { site } from '../site.config'
import { sha256, uid } from '../lib/utils'

export const COMPARE_LIMIT = 3
type AuthResult = { ok: true } | { ok: false; error: 'exists' | 'notFound' | 'wrongPassword' }

interface Store {
  lang: Lang
  setLang: (lang: Lang) => void

  users: User[]
  sessionId: string | null
  register: (name: string, contact: string, password: string) => Promise<AuthResult>
  login: (contact: string, password: string) => Promise<AuthResult>
  loginDemo: () => void
  logout: () => void
  renameUser: (name: string) => void

  ads: Profile[]
  saveAd: (draft: ProfileDraft, id?: string) => string
  setAdStatus: (id: string, status: Profile['status']) => void
  deleteAd: (id: string) => void
  draft: Partial<ProfileDraft> | null
  setDraft: (draft: Partial<ProfileDraft> | null) => void

  shortlist: string[]
  toggleShortlist: (id: string) => boolean
  compare: string[]
  toggleCompare: (id: string) => 'added' | 'removed' | 'full'
  clearCompare: () => void
  recent: string[]
  addRecent: (id: string) => void
  interests: Interest[]
  sendInterest: (profileId: string, message: string) => void
  withdrawInterest: (profileId: string) => void
  savedSearches: SavedSearch[]
  saveSearch: (name: string, query: string) => void
  deleteSearch: (id: string) => void
  prefs: ViewerPrefs | null
  setPrefs: (prefs: ViewerPrefs | null) => void
  reports: { profileId: string; reason: string; date: string }[]
  reportAd: (profileId: string, reason: string) => void
  view: 'cards' | 'list'
  setView: (view: 'cards' | 'list') => void
  clearDeviceData: () => void
}

const normalise = (contact: string) => contact.trim().toLowerCase().replace(/\s+/g, '')

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      lang: site.defaultLang,
      setLang: (lang) => set({ lang }),

      users: [],
      sessionId: null,
      register: async (name, contact, password) => {
        const key = normalise(contact)
        if (get().users.some((u) => u.contact === key)) return { ok: false, error: 'exists' }
        const user: User = { id: uid(), name: name.trim(), contact: key, passHash: await sha256(password), createdAt: new Date().toISOString() }
        set((s) => ({ users: [...s.users, user], sessionId: user.id }))
        return { ok: true }
      },
      login: async (contact, password) => {
        const user = get().users.find((u) => u.contact === normalise(contact))
        if (!user) return { ok: false, error: 'notFound' }
        if (user.passHash !== (await sha256(password))) return { ok: false, error: 'wrongPassword' }
        set({ sessionId: user.id })
        return { ok: true }
      },
      loginDemo: () => {
        const existing = get().users.find((u) => u.contact === 'demo')
        if (existing) return set({ sessionId: existing.id })
        const user: User = { id: uid(), name: 'Demo', contact: 'demo', passHash: '', createdAt: new Date().toISOString() }
        set((s) => ({ users: [...s.users, user], sessionId: user.id }))
      },
      logout: () => set({ sessionId: null }),
      renameUser: (name) => set((s) => ({ users: s.users.map((u) => (u.id === s.sessionId ? { ...u, name: name.trim() } : u)) })),

      ads: [],
      saveAd: (draft, id) => {
        const now = new Date().toISOString()
        if (id) {
          set((s) => ({ ads: s.ads.map((a) => (a.id === id ? { ...a, ...draft, updatedAt: now } : a)) }))
          return id
        }
        const highest = get().ads.reduce((max, a) => Math.max(max, parseInt(a.id.split('-')[1] ?? '0', 10) || 0), 2000)
        const newId = `${site.idPrefix}-${highest + 1}`
        const ad: Profile = {
          ...draft,
          id: newId,
          ownerId: get().sessionId ?? undefined,
          status: 'active',
          createdAt: now,
          updatedAt: now,
          verified: false,
          featured: false,
        }
        set((s) => ({ ads: [ad, ...s.ads], draft: null }))
        return newId
      },
      setAdStatus: (id, status) => set((s) => ({ ads: s.ads.map((a) => (a.id === id ? { ...a, status } : a)) })),
      deleteAd: (id) => set((s) => ({ ads: s.ads.filter((a) => a.id !== id) })),
      draft: null,
      setDraft: (draft) => set({ draft }),

      shortlist: [],
      toggleShortlist: (id) => {
        const has = get().shortlist.includes(id)
        set((s) => ({ shortlist: has ? s.shortlist.filter((x) => x !== id) : [id, ...s.shortlist] }))
        return !has
      },
      compare: [],
      toggleCompare: (id) => {
        const list = get().compare
        if (list.includes(id)) {
          set({ compare: list.filter((x) => x !== id) })
          return 'removed'
        }
        if (list.length >= COMPARE_LIMIT) return 'full'
        set({ compare: [...list, id] })
        return 'added'
      },
      clearCompare: () => set({ compare: [] }),
      recent: [],
      addRecent: (id) => set((s) => ({ recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, 12) })),
      interests: [],
      sendInterest: (profileId, message) =>
        set((s) => ({
          interests: [{ profileId, message: message.trim(), date: new Date().toISOString() }, ...s.interests.filter((i) => i.profileId !== profileId)],
        })),
      withdrawInterest: (profileId) => set((s) => ({ interests: s.interests.filter((i) => i.profileId !== profileId) })),
      savedSearches: [],
      saveSearch: (name, query) =>
        set((s) => ({ savedSearches: [{ id: uid(), name: name.trim(), query, date: new Date().toISOString() }, ...s.savedSearches].slice(0, 20) })),
      deleteSearch: (id) => set((s) => ({ savedSearches: s.savedSearches.filter((x) => x.id !== id) })),
      prefs: null,
      setPrefs: (prefs) => set({ prefs }),
      reports: [],
      reportAd: (profileId, reason) => set((s) => ({ reports: [...s.reports, { profileId, reason, date: new Date().toISOString() }] })),
      view: 'cards',
      setView: (view) => set({ view }),
      clearDeviceData: () =>
        set({ shortlist: [], compare: [], recent: [], interests: [], savedSearches: [], prefs: null, draft: null, reports: [] }),
    }),
    { name: 'mangala-site-v1' },
  ),
)

export function useCurrentUser(): User | null {
  return useStore((s) => s.users.find((u) => u.id === s.sessionId) ?? null)
}

/** Every ad visitors can see: sample ads plus ads posted on this device that are not paused */
export function usePublicProfiles(): Profile[] {
  const ads = useStore((s) => s.ads)
  return useMemo(() => [...ads.filter((a) => a.status === 'active'), ...getSampleProfiles()], [ads])
}

/** Finds any ad by its number, including the visitor's own paused ads */
export function useProfile(id: string | undefined): Profile | undefined {
  const ads = useStore((s) => s.ads)
  return useMemo(() => (id ? (ads.find((a) => a.id === id) ?? getSampleProfiles().find((p) => p.id === id)) : undefined), [ads, id])
}

export function useProfilesByIds(ids: string[]): Profile[] {
  const all = usePublicProfiles()
  return useMemo(() => ids.map((id) => all.find((p) => p.id === id)).filter((p): p is Profile => Boolean(p)), [all, ids])
}

interface ToastItem {
  id: string
  text: string
  kind: 'ok' | 'error'
}
interface ToastStore {
  items: ToastItem[]
  push: (text: string, kind?: ToastItem['kind']) => void
  dismiss: (id: string) => void
}

export const useToasts = create<ToastStore>((set) => ({
  items: [],
  push: (text, kind = 'ok') => {
    const id = uid()
    set((s) => ({ items: [...s.items.slice(-2), { id, text, kind }] }))
    setTimeout(() => set((s) => ({ items: s.items.filter((t) => t.id !== id) })), 3800)
  },
  dismiss: (id) => set((s) => ({ items: s.items.filter((t) => t.id !== id) })),
}))

export const toast = (text: string, kind: ToastItem['kind'] = 'ok') => useToasts.getState().push(text, kind)
