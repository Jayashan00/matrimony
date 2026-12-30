/**
 * ADMIN PANEL: things the matchmaker sets up
 * ------------------------------------------
 * Married couples, branches, staff, the Excel register and the settings (every amount,
 * the bank accounts, the chat limit and the switches).
 */
import { useRef, useState, type FormEvent } from 'react'
import { Camera, Download, Pencil, Plus, Trash2, Upload } from 'lucide-react'
import type { BankAccount, Branch, Role, Settings, Story, User } from '../../types'
import { useT } from '../../i18n'
import { ApiError, api, attempt } from '../../api'
import { toast, useCurrentUser, useStore } from '../../store/useStore'
import { keysOf } from '../../data/options'
import { can } from '../../lib/policy'
import { COLUMNS, downloadRegister, guessMapping, readTable, rowsToAds, type Cell, type FieldKey, type ImportRow, type RowAction } from '../../lib/excel'
import { cn, formatDate, resizeImage, uid } from '../../lib/utils'
import { LineIcon } from '../../components/LineIcon'
import { Field, Modal } from '../../components/ui'
import { StoryFace } from '../../components/WeddingCard'
import { AdminShell, Empty } from './shell'

function useAct() {
  const { t } = useT()
  return (fn: () => unknown, done: string) => {
    const result = attempt(fn)
    toast(result.ok ? done : t(`error.${result.code}`), result.ok ? 'ok' : 'error')
    return result.ok
  }
}

function PhotoPicker({ value, onChange, max = 900 }: { value?: string; onChange: (v?: string) => void; max?: number }) {
  const { t } = useT()
  const ref = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="flex h-24 w-20 flex-none items-center justify-center overflow-hidden rounded-lg border border-line bg-ivory">
        {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <Camera className="h-7 w-7 text-ink-soft" strokeWidth={1.5} aria-hidden="true" />}
      </span>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        className="sr-only"
        aria-label={t('post.photoChoose')}
        onChange={async (e) => {
          const file = e.target.files?.[0]
          if (!file) return
          setBusy(true)
          try {
            onChange(await resizeImage(file, max, 0.8))
          } catch {
            toast(t('pay.slipFailed'), 'error')
          }
          setBusy(false)
          e.target.value = ''
        }}
      />
      <button type="button" onClick={() => ref.current?.click()} className="btn btn-outline btn-sm">
        <Camera className="h-4 w-4" aria-hidden="true" />
        {busy ? t('common.loading') : value ? t('post.photoChange') : t('post.photoChoose')}
      </button>
      {value && (
        <button type="button" onClick={() => onChange(undefined)} className="btn btn-quiet btn-sm !text-kumkum">
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          {t('post.photoRemove')}
        </button>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ married couples */

type StoryForm = Omit<Story, 'id'> & { id?: string }
const blankStory = (): StoryForm => ({ sample: false, bride: '', groom: '', date: new Date().toISOString().slice(0, 10), district: 'colombo' })

export function AdminCouples() {
  const { t, opt, lang } = useT()
  const stories = useStore((s) => s.stories)
  const act = useAct()
  const [form, setForm] = useState<StoryForm | null>(null)
  const save = (e: FormEvent) => {
    e.preventDefault()
    if (!form) return
    // Names typed by the office are shown as typed in every language
    if (act(() => api.admin.saveStory({ ...form, bride: form.bride.trim(), groom: form.groom.trim(), names: undefined }), t('admin.saved'))) setForm(null)
  }
  return (
    <AdminShell
      title={t('admin.nav.couples')}
      lead={t('admin.couples.lead')}
      permission="stories.manage"
      actions={
        <button type="button" onClick={() => setForm(blankStory())} className="btn btn-gold">
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t('admin.couples.add')}
        </button>
      }
    >
      {stories.length === 0 ? (
        <Empty icon="ring" text={t('admin.couples.none')} />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {stories.map((s) => (
            <li key={s.id} className="card flex min-w-0 items-center gap-3 p-4 sm:gap-4" data-couple={s.id}>
              <StoryFace story={s} className="h-16 w-16" />
              <div className="min-w-0 flex-1">
                <p className="display truncate text-xl">
                  {s.names?.[lang]?.join(' & ') ?? `${s.bride} & ${s.groom}`}
                  {s.sample && <span className="tag ml-2 bg-ivory text-ink-soft">{t('card.sample')}</span>}
                </p>
                <p className="text-sm text-ink-soft">
                  {formatDate(s.date, lang)}, {opt('district', s.district)}
                </p>
              </div>
              <button type="button" onClick={() => setForm({ ...s })} className="btn btn-quiet btn-sm !px-2.5" aria-label={t('common.edit')}>
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => act(() => api.admin.removeStory(s.id), t('admin.removed'))} className="btn btn-quiet btn-sm !px-2.5 !text-kumkum" aria-label={t('common.delete')}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {form && (
        <Modal title={form.id ? t('admin.couples.edit') : t('admin.couples.add')} onClose={() => setForm(null)}>
          <form onSubmit={save} className="grid gap-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label={t('admin.couples.bride')} htmlFor="st-bride">
                <input id="st-bride" className="input" value={form.bride} onChange={(e) => setForm({ ...form, bride: e.target.value })} maxLength={30} required />
              </Field>
              <Field label={t('admin.couples.groom')} htmlFor="st-groom">
                <input id="st-groom" className="input" value={form.groom} onChange={(e) => setForm({ ...form, groom: e.target.value })} maxLength={30} required />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t('admin.couples.date')} htmlFor="st-date">
                <input id="st-date" type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
              </Field>
              <Field label={t('field.district')} htmlFor="st-district">
                <select id="st-district" className="input" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })}>
                  {keysOf('district').map((k) => (
                    <option key={k} value={k}>
                      {opt('district', k)}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label={t('admin.couples.photo')} hint={t('admin.couples.photoHint')}>
              <PhotoPicker value={form.photo} onChange={(photo) => setForm({ ...form, photo })} />
            </Field>
            <label className="check">
              <input type="checkbox" checked={form.sample} onChange={(e) => setForm({ ...form, sample: e.target.checked })} />
              {t('admin.couples.sample')}
            </label>
            <label className="check items-start font-medium">
              <input type="checkbox" className="mt-1" required={!form.sample} />
              {t('admin.couples.consent')}
            </label>
            <button type="submit" className="btn btn-primary w-full">
              {t('admin.save')}
            </button>
          </form>
        </Modal>
      )}
    </AdminShell>
  )
}

/* ------------------------------------------------------------------ branches */

type BranchForm = Omit<Branch, 'id'> & { id?: string }

export function AdminBranches() {
  const { t, opt } = useT()
  const branches = useStore((s) => s.branches)
  const ads = useStore((s) => s.ads)
  const act = useAct()
  const [form, setForm] = useState<BranchForm | null>(null)
  return (
    <AdminShell
      title={t('admin.nav.branches')}
      lead={t('admin.branches.lead')}
      permission="branches.manage"
      actions={
        <button type="button" onClick={() => setForm({ name: '', code: '', district: 'colombo', phone: '', active: true })} className="btn btn-gold">
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t('admin.branches.add')}
        </button>
      }
    >
      <ul className="grid gap-3 sm:grid-cols-2">
        {branches.map((b) => (
          <li key={b.id} className={cn('card flex min-w-0 items-center gap-3 p-4 sm:gap-4', !b.active && 'opacity-60')} data-branch={b.code}>
            <LineIcon name="office" className="h-12 w-12 flex-none" />
            <div className="min-w-0 flex-1">
              <p className="display truncate text-xl">
                {b.name} <span className="tag bg-ivory text-ink-soft">{b.code}</span>
              </p>
              <p className="text-sm text-ink-soft">
                {opt('district', b.district)}
                {b.phone ? `, ${b.phone}` : ''}
                <span className="mx-2 text-line" aria-hidden="true">
                  |
                </span>
                {t('admin.ads.count', { n: ads.filter((a) => a.branchId === b.id).length })}
              </p>
            </div>
            <button type="button" onClick={() => setForm({ ...b })} className="btn btn-quiet btn-sm !px-2.5" aria-label={t('common.edit')}>
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => act(() => api.admin.removeBranch(b.id), t('admin.removed'))} className="btn btn-quiet btn-sm !px-2.5 !text-kumkum" aria-label={t('common.delete')}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      {form && (
        <Modal title={form.id ? t('admin.branches.edit') : t('admin.branches.add')} onClose={() => setForm(null)}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (act(() => api.admin.saveBranch({ ...form, name: form.name.trim(), code: form.code.trim().toUpperCase() }), t('admin.saved'))) setForm(null)
            }}
            className="grid gap-4"
          >
            <Field label={t('admin.branches.name')} htmlFor="br-name">
              <input id="br-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={40} required />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t('admin.branches.code')} htmlFor="br-code" hint={t('admin.branches.codeHint')}>
                <input id="br-code" className="input uppercase" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} maxLength={5} required />
              </Field>
              <Field label={t('field.district')} htmlFor="br-district">
                <select id="br-district" className="input" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })}>
                  {keysOf('district').map((k) => (
                    <option key={k} value={k}>
                      {opt('district', k)}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label={t('field.phone')} htmlFor="br-phone" optional>
              <input id="br-phone" className="input" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} maxLength={20} />
            </Field>
            <label className="check">
              <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
              {t('admin.branches.active')}
            </label>
            <button type="submit" className="btn btn-primary w-full">
              {t('admin.save')}
            </button>
          </form>
        </Modal>
      )}
    </AdminShell>
  )
}

/* ------------------------------------------------------------------ staff */

interface StaffForm {
  id?: string
  name: string
  contact: string
  password: string
  role: Extract<Role, 'staff' | 'admin'>
  branchId: string
}

export function StaffManager({ roles }: { roles: StaffForm['role'][] }) {
  const { t } = useT()
  const me = useCurrentUser()
  const users = useStore((s) => s.users)
  const branches = useStore((s) => s.branches)
  const [form, setForm] = useState<StaffForm | null>(null)
  const staff = users.filter((u) => (roles as Role[]).includes(u.role))
  const save = async (e: FormEvent) => {
    e.preventDefault()
    if (!form) return
    try {
      await api.admin.saveStaff({ ...form, password: form.password || undefined, branchId: form.role === 'staff' ? form.branchId : undefined })
      toast(t('admin.saved'))
      setForm(null)
    } catch (error) {
      if (!(error instanceof ApiError)) throw error
      toast(t(`error.${error.code}`), 'error')
    }
  }
  const remove = (u: User) => {
    const result = attempt(() => api.admin.removeStaff(u.id))
    toast(result.ok ? t('admin.removed') : t(`error.${result.code}`), result.ok ? 'ok' : 'error')
  }
  return (
    <>
      <div className="flex justify-end">
        <button type="button" onClick={() => setForm({ name: '', contact: '', password: '', role: roles[0], branchId: branches[0]?.id ?? '' })} className="btn btn-gold">
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t('admin.staff.add')}
        </button>
      </div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {staff.map((u) => (
          <li key={u.id} className="card flex min-w-0 items-center gap-3 p-4 sm:gap-4" data-staff={u.contact}>
            <LineIcon name="id-card" className="h-12 w-12 flex-none" />
            <div className="min-w-0 flex-1">
              <p className="display truncate text-xl">{u.name}</p>
              <p className="truncate text-sm text-ink-soft">
                {t(`role.${u.role}`)}
                {u.branchId ? `, ${branches.find((b) => b.id === u.branchId)?.name ?? ''}` : ''}
                <span className="mx-2 text-line" aria-hidden="true">
                  |
                </span>
                {u.contact}
              </p>
            </div>
            <button type="button" onClick={() => setForm({ id: u.id, name: u.name, contact: u.contact, password: '', role: u.role as StaffForm['role'], branchId: u.branchId ?? branches[0]?.id ?? '' })} className="btn btn-quiet btn-sm !px-2.5" aria-label={t('common.edit')}>
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </button>
            {u.id !== me?.id && (
              <button type="button" onClick={() => remove(u)} className="btn btn-quiet btn-sm !px-2.5 !text-kumkum" aria-label={t('common.delete')}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </li>
        ))}
      </ul>
      {form && (
        <Modal title={form.id ? t('admin.staff.edit') : t('admin.staff.add')} onClose={() => setForm(null)}>
          <form onSubmit={save} className="grid gap-4">
            <Field label={t('join.name')} htmlFor="sf-name">
              <input id="sf-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={50} required />
            </Field>
            <Field label={t('admin.staff.signIn')} htmlFor="sf-contact" hint={t('admin.staff.signInHint')}>
              <input id="sf-contact" className="input" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} maxLength={60} required autoComplete="off" />
            </Field>
            <Field label={t('auth.password')} htmlFor="sf-password" hint={form.id ? t('admin.staff.passwordKeep') : t('auth.passwordHint')}>
              <input id="sf-password" className="input" type="text" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} minLength={6} maxLength={60} required={!form.id} autoComplete="off" />
            </Field>
            {roles.length > 1 && (
              <Field label={t('admin.staff.role')} htmlFor="sf-role">
                <select id="sf-role" className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as StaffForm['role'] })}>
                  {roles.map((r) => (
                    <option key={r} value={r}>
                      {t(`role.${r}`)}
                    </option>
                  ))}
                </select>
              </Field>
            )}
            {form.role === 'staff' && (
              <Field label={t('admin.branch')} htmlFor="sf-branch">
                <select id="sf-branch" className="input" value={form.branchId} onChange={(e) => setForm({ ...form, branchId: e.target.value })}>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </Field>
            )}
            <button type="submit" className="btn btn-primary w-full">
              {t('admin.save')}
            </button>
          </form>
        </Modal>
      )}
    </>
  )
}

export function AdminStaff() {
  const { t } = useT()
  const user = useCurrentUser()
  return (
    <AdminShell title={t('admin.nav.staff')} lead={t('admin.staff.lead')} permission="staff.manage">
      <StaffManager roles={can(user?.role, 'admins.manage') ? ['staff', 'admin'] : ['staff']} />
    </AdminShell>
  )
}

/* ------------------------------------------------------------------ settings */

export function AdminSettings() {
  const { t } = useT()
  const saved = useStore((s) => s.settings)
  const act = useAct()
  const [s, setS] = useState<Settings>(saved)
  const num = (v: string) => Number(v.replace(/\D/g, '')) || 0
  const fee = (key: keyof Settings['fees']) => (
    <Field label={t(`admin.set.fee.${key}`)} htmlFor={`fee-${key}`} hint={t(`admin.set.fee.${key}Hint`)}>
      <div className="relative">
        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-soft">Rs.</span>
        <input id={`fee-${key}`} className="input !pl-11 tabular-nums" inputMode="numeric" value={s.fees[key]} onChange={(e) => setS({ ...s, fees: { ...s.fees, [key]: num(e.target.value) } })} maxLength={7} />
      </div>
    </Field>
  )
  const bank = (i: number, patch: Partial<BankAccount>) => setS({ ...s, bankAccounts: s.bankAccounts.map((b, n) => (n === i ? { ...b, ...patch } : b)) })
  const toggle = (key: 'approveAds' | 'guestsCanOpenAds' | 'showCaste') => (
    <label className="check items-start">
      <input type="checkbox" className="mt-1" checked={s[key]} onChange={(e) => setS({ ...s, [key]: e.target.checked })} />
      <span>
        <span className="block font-semibold">{t(`admin.set.${key}`)}</span>
        <span className="block text-sm text-ink-soft">{t(`admin.set.${key}Hint`)}</span>
      </span>
    </label>
  )

  return (
    <AdminShell title={t('admin.nav.settings')} lead={t('admin.set.lead')} permission="settings.edit">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          act(() => api.admin.saveSettings(s), t('admin.saved'))
        }}
        className="grid gap-5"
      >
        <section className="card p-5 sm:p-6">
          <h2 className="display text-2xl">{t('admin.set.fees')}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {fee('post')}
            {fee('contact')}
            {fee('photo')}
            {fee('success')}
          </div>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="display text-2xl">{t('admin.set.rules')}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label={t('admin.set.adDays')} htmlFor="set-days">
              <input id="set-days" className="input tabular-nums" inputMode="numeric" value={s.adDays} onChange={(e) => setS({ ...s, adDays: num(e.target.value) })} maxLength={4} />
            </Field>
            <Field label={t('admin.set.chatLimit')} htmlFor="set-chat" hint={t('admin.set.chatLimitHint')}>
              <input id="set-chat" className="input tabular-nums" inputMode="numeric" value={s.chatLimit} onChange={(e) => setS({ ...s, chatLimit: num(e.target.value) })} maxLength={3} />
            </Field>
          </div>
          <div className="mt-4 grid gap-3">
            {toggle('approveAds')}
            {toggle('guestsCanOpenAds')}
            {toggle('showCaste')}
          </div>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="display text-2xl">{t('admin.set.paying')}</h2>
          <Field label={t('admin.set.whatsapp')} htmlFor="set-wa" hint={t('admin.set.whatsappHint')} className="mt-4 max-w-sm">
            <input id="set-wa" className="input" type="tel" value={s.whatsapp} onChange={(e) => setS({ ...s, whatsapp: e.target.value })} maxLength={20} placeholder="07X XXX XXXX" />
          </Field>
          <h3 className="mt-5 font-semibold">{t('admin.set.bank')}</h3>
          <div className="mt-2 grid gap-3">
            {s.bankAccounts.map((b, i) => (
              <div key={b.id} className="grid gap-2 rounded-xl border border-line p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
                <input className="input" aria-label={t('admin.set.bankName')} placeholder={t('admin.set.bankName')} value={b.bank} onChange={(e) => bank(i, { bank: e.target.value })} />
                <input className="input" aria-label={t('admin.set.bankBranch')} placeholder={t('admin.set.bankBranch')} value={b.branch} onChange={(e) => bank(i, { branch: e.target.value })} />
                <input className="input" aria-label={t('admin.set.bankHolder')} placeholder={t('admin.set.bankHolder')} value={b.name} onChange={(e) => bank(i, { name: e.target.value })} />
                <input className="input tabular-nums" aria-label={t('admin.set.bankNumber')} placeholder={t('admin.set.bankNumber')} value={b.number} onChange={(e) => bank(i, { number: e.target.value })} />
                <button type="button" onClick={() => setS({ ...s, bankAccounts: s.bankAccounts.filter((_, n) => n !== i) })} className="btn btn-quiet !px-2.5 !text-kumkum" aria-label={t('common.delete')}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setS({ ...s, bankAccounts: [...s.bankAccounts, { id: uid(), bank: '', branch: '', name: '', number: '' }] })} className="btn btn-outline btn-sm mt-3">
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t('admin.set.bankAdd')}
          </button>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="display text-2xl">{t('admin.set.photos')}</h2>
          <p className="mt-1 text-ink-soft">{t('admin.set.photosHint')}</p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <Field label={t('admin.set.photoHero')}>
              <PhotoPicker value={s.photos.hero} onChange={(hero) => setS({ ...s, photos: { ...s.photos, hero } })} max={1000} />
            </Field>
            <Field label={t('admin.set.photoAbout')}>
              <PhotoPicker value={s.photos.about} onChange={(about) => setS({ ...s, photos: { ...s.photos, about } })} max={1000} />
            </Field>
          </div>
        </section>

        <div className="sticky bottom-20 z-10 flex justify-end lg:bottom-4">
          <button type="submit" className="btn btn-primary px-10">
            {t('admin.save')}
          </button>
        </div>
      </form>
    </AdminShell>
  )
}

/* ------------------------------------------------------------------ the Excel register */

export function AdminExcel() {
  const { t, opt } = useT()
  const ads = useStore((s) => s.ads)
  const branches = useStore((s) => s.branches)
  const [table, setTable] = useState<{ name: string; headers: string[]; rows: Cell[][] } | null>(null)
  const [mapping, setMapping] = useState<(FieldKey | '')[]>([])
  const [items, setItems] = useState<ImportRow[] | null>(null)
  const [branchId, setBranchId] = useState(branches[0]?.id ?? '')
  const [publish, setPublish] = useState(true)
  const [result, setResult] = useState<{ added: number; updated: number } | null>(null)
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const onFile = async (file?: File) => {
    if (!file) return
    setBusy(true)
    setResult(null)
    try {
      const all = await readTable(file)
      const first = all.findIndex((row) => row.filter((c) => c !== null && c !== undefined && String(c).trim() !== '').length >= 2)
      if (first < 0) throw new Error('empty')
      const headers = all[first].map((c) => (c === null || c === undefined ? '' : String(c)))
      setTable({ name: file.name, headers, rows: all.slice(first + 1) })
      setMapping(guessMapping(headers))
      setItems(null)
    } catch {
      toast(t('admin.excel.unreadable'), 'error')
    }
    setBusy(false)
    if (fileRef.current) fileRef.current.value = ''
  }
  const check = () => table && setItems(rowsToAds(table.rows, mapping, ads, branches, branchId))
  const setAction = (line: number, action: RowAction) => setItems((list) => list?.map((r) => (r.line === line ? { ...r, action } : r)) ?? null)
  const runImport = () => {
    if (!items) return
    const rows = items.filter((r) => r.action !== 'skip' && !r.blocked).map((r) => ({ action: r.action as 'add' | 'update', id: r.match?.id, data: r.data, branchId: r.branchId }))
    const done = attempt(() => api.admin.importAds(rows, publish))
    if (!done.ok) return toast(t(`error.${done.code}`), 'error')
    setResult(done.value)
    setTable(null)
    setItems(null)
  }
  const download = async () => {
    setBusy(true)
    try {
      await downloadRegister(ads, branches, `register-${new Date().toISOString().slice(0, 10)}.xlsx`)
      api.admin.noteExport(ads.length)
    } catch {
      toast(t('admin.excel.unreadable'), 'error')
    }
    setBusy(false)
  }

  const counts = items && {
    add: items.filter((r) => r.action === 'add').length,
    update: items.filter((r) => r.action === 'update').length,
    skip: items.filter((r) => r.action === 'skip').length,
    blocked: items.filter((r) => r.blocked).length,
  }
  const step = items ? 3 : table ? 2 : 1

  return (
    <AdminShell title={t('admin.nav.excel')} lead={t('admin.excel.lead')} permission="excel.use">
      {result && (
        <p className="card mb-4 flex items-center gap-3 border-leaf bg-leaf-tint p-4 font-medium" data-import-result>
          <LineIcon name="check" className="h-9 w-9 flex-none" />
          {t('admin.excel.done', { added: result.added, updated: result.updated })}
        </p>
      )}

      <section className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-start gap-4">
          <LineIcon name="inbox" className="h-14 w-14 flex-none" />
          <div className="min-w-0 flex-1 basis-64">
            <h2 className="display text-2xl">{t('admin.excel.importTitle')}</h2>
            <p className="mt-1 text-ink-soft">{t('admin.excel.importText')}</p>
            <ol className="mt-3 flex flex-wrap gap-2 text-sm font-semibold">
              {[t('admin.excel.s1'), t('admin.excel.s2'), t('admin.excel.s3')].map((label, i) => (
                <li key={label} className={cn('rounded-full px-3 py-1', step === i + 1 ? 'bg-wine text-paper' : step > i + 1 ? 'bg-leaf-tint text-leaf' : 'bg-ivory text-ink-soft')}>
                  {i + 1}. {label}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {step === 1 && (
          <div className="mt-5">
            <input ref={fileRef} id="excel-file" type="file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
            <label htmlFor="excel-file" className="btn btn-primary has-[:focus-visible]:outline-2">
              <Upload className="h-4 w-4" aria-hidden="true" />
              {busy ? t('common.loading') : t('admin.excel.choose')}
            </label>
            <p className="mt-2 text-sm text-ink-soft">{t('admin.excel.formats')}</p>
          </div>
        )}

        {step === 2 && table && (
          <div className="mt-5">
            <p className="font-semibold">
              {table.name} <span className="font-normal text-ink-soft">({t('admin.excel.rows', { n: table.rows.length })})</span>
            </p>
            <p className="mt-1 text-sm text-ink-soft">{t('admin.excel.mapText')}</p>
            <div className="mt-3 overflow-x-auto rounded-xl border border-line">
              <table className="w-full min-w-[34rem] text-left text-[0.9375rem]">
                <thead className="border-b border-line bg-ivory text-sm text-ink-soft">
                  <tr>
                    <th className="px-3 py-2 font-semibold">{t('admin.excel.column')}</th>
                    <th className="px-3 py-2 font-semibold">{t('admin.excel.example')}</th>
                    <th className="px-3 py-2 font-semibold">{t('admin.excel.goesTo')}</th>
                  </tr>
                </thead>
                <tbody>
                  {table.headers.map((h, i) => (
                    <tr key={i} className="border-b border-line last:border-b-0">
                      <td className="px-3 py-2 font-medium">{h || `(${i + 1})`}</td>
                      <td className="max-w-48 truncate px-3 py-2 text-ink-soft">{String(table.rows.find((r) => r[i] !== null && r[i] !== undefined && r[i] !== '')?.[i] ?? '')}</td>
                      <td className="px-3 py-1.5">
                        <select className={cn('input !min-h-10 !py-1', !mapping[i] && 'text-ink-soft')} aria-label={h} value={mapping[i] ?? ''} onChange={(e) => setMapping(mapping.map((m, n) => (n === i ? (e.target.value as FieldKey | '') : m)))}>
                          <option value="">{t('admin.excel.ignore')}</option>
                          {COLUMNS.map((c) => (
                            <option key={c.key} value={c.key}>
                              {c.header}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Field label={t('admin.excel.defaultBranch')} htmlFor="excel-branch" hint={t('admin.excel.defaultBranchHint')} className="mt-4 max-w-sm">
              <select id="excel-branch" className="input" value={branchId} onChange={(e) => setBranchId(e.target.value)}>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </Field>
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" onClick={check} className="btn btn-primary">
                {t('admin.excel.check')}
              </button>
              <button type="button" onClick={() => setTable(null)} className="btn btn-outline">
                {t('common.cancel')}
              </button>
            </div>
          </div>
        )}

        {step === 3 && items && counts && (
          <div className="mt-5">
            <ul className="flex flex-wrap gap-2 text-[0.9375rem] font-semibold" data-import-counts={`${counts.add}-${counts.update}-${counts.skip}`}>
              <li className="rounded-full bg-leaf-tint px-3 py-1 text-leaf">{t('admin.excel.cAdd', { n: counts.add })}</li>
              <li className="rounded-full bg-gold-tint px-3 py-1 text-gold-deep">{t('admin.excel.cUpdate', { n: counts.update })}</li>
              <li className="rounded-full bg-ivory px-3 py-1 text-ink-soft">{t('admin.excel.cSkip', { n: counts.skip })}</li>
              {counts.blocked > 0 && <li className="rounded-full bg-kumkum-tint px-3 py-1 text-kumkum">{t('admin.excel.cBlocked', { n: counts.blocked })}</li>}
            </ul>
            <div className="mt-3 max-h-[26rem] overflow-auto rounded-xl border border-line">
              <table className="w-full min-w-[44rem] text-left text-[0.9375rem]">
                <thead className="sticky top-0 border-b border-line bg-ivory text-sm text-ink-soft">
                  <tr>
                    <th className="px-3 py-2 font-semibold">{t('admin.excel.row')}</th>
                    <th className="px-3 py-2 font-semibold">{t('join.name')}</th>
                    <th className="px-3 py-2 font-semibold">{t('field.phone')}</th>
                    <th className="px-3 py-2 font-semibold">{t('admin.excel.found')}</th>
                    <th className="px-3 py-2 font-semibold">{t('admin.excel.action')}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((r) => (
                    <tr key={r.line} className={cn('border-b border-line align-top last:border-b-0', r.blocked && 'bg-kumkum-tint/40')}>
                      <td className="px-3 py-2 tabular-nums">{r.line}</td>
                      <td className="px-3 py-2">
                        <span className="font-medium">{r.data.name || '—'}</span>
                        <span className="block text-sm text-ink-soft">
                          {opt('gender', r.data.gender)}
                          {r.data.dob ? `, ${r.data.dob}` : ''}
                        </span>
                      </td>
                      <td className="px-3 py-2 tabular-nums">{r.data.contact.phone || '—'}</td>
                      <td className="px-3 py-2 text-sm">
                        {r.match && <span className="block font-medium text-gold-deep">{t(`admin.excel.match.${r.match.by}`, { id: r.match.id })}</span>}
                        {r.problems.map((p) => (
                          <span key={p} className={cn('block', r.blocked ? 'text-kumkum' : 'text-ink-soft')}>
                            {p}
                          </span>
                        ))}
                        {!r.match && r.problems.length === 0 && <span className="text-leaf">{t('admin.excel.fine')}</span>}
                      </td>
                      <td className="px-3 py-1.5">
                        <select className="input !min-h-10 !w-auto !py-1" aria-label={t('admin.excel.action')} value={r.action} disabled={r.blocked} onChange={(e) => setAction(r.line, e.target.value as RowAction)}>
                          <option value="add">{t('admin.excel.aAdd')}</option>
                          {r.match && <option value="update">{t('admin.excel.aUpdate', { id: r.match.id })}</option>}
                          <option value="skip">{t('admin.excel.aSkip')}</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <label className="check mt-4">
              <input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} />
              {t('admin.excel.publish')}
            </label>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={runImport} disabled={counts.add + counts.update === 0} className="btn btn-primary">
                {t('admin.excel.run', { n: counts.add + counts.update })}
              </button>
              <button type="button" onClick={() => setItems(null)} className="btn btn-outline">
                {t('common.back')}
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="card mt-5 flex flex-wrap items-start gap-4 p-5 sm:p-6">
        <LineIcon name="outbox" className="h-14 w-14 flex-none" />
        <div className="min-w-0 flex-1 basis-64">
          <h2 className="display text-2xl">{t('admin.excel.exportTitle')}</h2>
          <p className="mt-1 text-ink-soft">{t('admin.excel.exportText', { n: ads.length })}</p>
          <button type="button" onClick={download} disabled={busy} className="btn btn-outline mt-4">
            <Download className="h-4 w-4" aria-hidden="true" />
            {t('admin.excel.download')}
          </button>
        </div>
      </section>

      <section className="card mt-5 flex flex-wrap items-start gap-4 border-dashed p-5 sm:p-6">
        <LineIcon name="sync" className="h-14 w-14 flex-none" />
        <div className="min-w-0 flex-1 basis-64">
          <h2 className="display text-2xl">
            {t('admin.excel.syncTitle')} <span className="tag bg-ivory align-middle text-ink-soft">{t('admin.excel.syncOff')}</span>
          </h2>
          <p className="mt-1 text-ink-soft">{t('admin.excel.syncText')}</p>
        </div>
      </section>
    </AdminShell>
  )
}
