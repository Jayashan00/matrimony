import { useMemo } from 'react'
import type { Lang } from '../types'
import { optLabel, type OptGroup } from '../data/options'
import { site } from '../site.config'
import { useStore } from '../store/useStore'
import { en } from './en'
import { si } from './si'
import { ta } from './ta'

/** Every piece of interface text has a key. English is the reference list. */
export type TKey = keyof typeof en
export type Dict = Record<TKey, string>

const DICTS: Record<Lang, Dict> = { en, si, ta }

export const LANGS: { code: Lang; label: string; short: string }[] = [
  { code: 'si', label: 'සිංහල', short: 'සිං' },
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'ta', label: 'தமிழ்', short: 'த' },
]

export type TFn = (key: TKey, vars?: Record<string, string | number>) => string

export function translate(lang: Lang, key: TKey, vars?: Record<string, string | number>): string {
  // When {n} is exactly 1 and a "key.one" entry exists, that wording is used ("1 ad" rather than "1 ads")
  if (vars?.n === 1 && `${key}.one` in en) key = `${key}.one` as TKey
  let text = DICTS[lang][key] ?? en[key] ?? key
  if (vars) for (const name in vars) text = text.replaceAll(`{${name}}`, String(vars[name]))
  return text
}

/**
 * const { t, opt, lang } = useT()
 *   t('nav.search')            interface text
 *   opt('district', 'kandy')   an option label (district, religion, profession ...)
 */
export function useT() {
  const lang = useStore((s) => s.lang)
  return useMemo(() => {
    const t: TFn = (key, vars) => translate(lang, key, vars)
    const opt = (group: OptGroup, key?: string) => optLabel(group, key, lang)
    return { t, opt, lang, brand: site.name[lang] }
  }, [lang])
}
