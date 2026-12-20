import { Minus, Plus } from 'lucide-react'
import { useT } from '../i18n'
import { keysOf, type OptGroup } from '../data/options'

/** Small form controls shared by the post-ad form and the account page */

export function OptSelect({
  id,
  group,
  value,
  onChange,
  keys,
  placeholder,
  invalid,
}: {
  id: string
  group: OptGroup
  value: string
  onChange: (value: string) => void
  keys?: string[]
  placeholder?: string
  invalid?: boolean
}) {
  const { t, opt } = useT()
  return (
    <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid || undefined}>
      <option value="">{placeholder ?? t('common.choose')}</option>
      {(keys ?? keysOf(group)).map((k) => (
        <option key={k} value={k}>
          {opt(group, k)}
        </option>
      ))}
    </select>
  )
}

export function Stepper({ id, value, onChange, max = 12 }: { id: string; value: number; onChange: (n: number) => void; max?: number }) {
  const { t } = useT()
  return (
    <div className="inline-flex items-center rounded-xl border border-line bg-paper">
      <button type="button" className="flex h-11 w-11 items-center justify-center hover:bg-gold-tint disabled:opacity-40" onClick={() => onChange(Math.max(0, value - 1))} disabled={value <= 0} aria-label={t('common.less')}>
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <output id={id} className="w-10 text-center font-semibold tabular-nums">
        {value}
      </output>
      <button type="button" className="flex h-11 w-11 items-center justify-center hover:bg-gold-tint disabled:opacity-40" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={t('common.more')}>
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}

export function CheckGroup<T extends string>({ group, keys, value, onChange }: { group: OptGroup; keys: T[]; value: T[]; onChange: (value: T[]) => void }) {
  const { opt } = useT()
  return (
    <div className="grid gap-x-4 sm:grid-cols-2">
      {keys.map((k) => (
        <label key={k} className="check">
          <input type="checkbox" checked={value.includes(k)} onChange={() => onChange(value.includes(k) ? value.filter((x) => x !== k) : [...value, k])} />
          {opt(group, k)}
        </label>
      ))}
    </div>
  )
}
