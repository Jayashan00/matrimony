/**
 * APP STATE
 * ---------
 * This file only HOLDS the data. Everything a server would normally keep (members, ads, payments,
 * requests, chats, settings, branches) sits in the browser so the site can be tried without a backend.
 *
 * Every change to that data goes through src/api, which checks the signed-in person's role first.
 * When the backend is ready, src/api is the only folder that has to change: each function there
 * becomes one HTTP call (listed in docs/API.md).
 *
 * Things that belong to one device (language, shortlist, compare, saved searches) are changed here directly.
 */
import { useMemo } from 'react'
import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import type {
  AdReport,
  AuditEntry,
  Branch,
  ChatRequest,
  Lang,
  Message,
  Notice,
  Payment,
  Profile,
  ProfileDraft,
  SavedSearch,
  Settings,
  Story,
  User,
  ViewerPrefs,
} from '../types'
import { buildDemoData } from '../data/demo'
import { site } from '../site.config'
import { uid } from '../lib/utils'

export const COMPARE_LIMIT = 3

/**
 * Browser storage holds only a few megabytes. If it fills up (many slips and photos), the change
 * stays on screen but is not saved; the layout listens for this event and says so.
 */
const safeStorage: StateStorage = {
  getItem: (name) => localStorage.getItem(name),
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value)
    } catch {
      window.dispatchEvent(new Event('storage-full'))
    }
  },
  removeItem: (name) => localStorage.removeItem(name),
}

/** What a server would keep */
export interface ServerData {
  users: User[]
  ads: Profile[]
  payments: Payment[]
  requests: ChatRequest[]
  messages: Message[]
  notices: Notice[]
  settings: Settings
  branches: Branch[]
  stories: Story[]
  audit: AuditEntry[]
  reports: AdReport[]
}

interface Store extends ServerData {
  lang: Lang
  setLang: (lang: Lang) => void
  sessionId: string | null

  draft: Partial<ProfileDraft> | null
  setDraft: (draft: Partial<ProfileDraft> | null) => void
  shortlist: string[]
  toggleShortlist: (id: string) => boolean
  compare: string[]
  toggleCompare: (id: string) => 'added' | 'removed' | 'full'
  clearCompare: () => void
  recent: string[]
  addRecent: (id: string) => void
  savedSearches: SavedSearch[]
  saveSearch: (name: string, query: string) => void
  deleteSearch: (id: string) => void
  prefs: ViewerPrefs | null
  setPrefs: (prefs: ViewerPrefs | null) => void
  view: 'cards' | 'list'
  setView: (view: 'cards' | 'list') => void
  clearDeviceData: () => void
}

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      ...buildDemoData(),
      lang: site.defaultLang,
      setLang: (lang) => set({ lang }),
      sessionId: null,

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
      savedSearches: [],
      saveSearch: (name, query) =>
        set((s) => ({ savedSearches: [{ id: uid(), name: name.trim(), query, date: new Date().toISOString() }, ...s.savedSearches].slice(0, 20) })),
      deleteSearch: (id) => set((s) => ({ savedSearches: s.savedSearches.filter((x) => x.id !== id) })),
      prefs: null,
      setPrefs: (prefs) => set({ prefs }),
      view: 'cards',
      setView: (view) => set({ view }),
      clearDeviceData: () => set({ shortlist: [], compare: [], recent: [], savedSearches: [], prefs: null, draft: null }),
    }),
    { name: 'mangala-site-v3', version: 3, migrate: (state) => state as Store, storage: createJSONStorage(() => safeStorage) },
  ),
)

export function useCurrentUser(): User | null {
  return useStore((s) => s.users.find((u) => u.id === s.sessionId) ?? null)
}

export const useSettings = () => useStore((s) => s.settings)

/** Every ad that is live on the site */
export function usePublicProfiles(): Profile[] {
  const ads = useStore((s) => s.ads)
  return useMemo(() => ads.filter((a) => a.status === 'active'), [ads])
}

/** Finds any ad by its number, whatever its status. The page decides who may see it. */
export function useProfile(id: string | undefined): Profile | undefined {
  const ads = useStore((s) => s.ads)
  return useMemo(() => (id ? ads.find((a) => a.id === id) : undefined), [ads, id])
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
