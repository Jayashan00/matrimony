/**
 * SUPER ADMIN: the developers' dashboard
 * --------------------------------------
 * Not part of the matchmaker's daily work, so it is in English only.
 * It shows what the system holds, who may do what, what was done, and lets the developers
 * create admins, take a backup, restore one, or go back to the starting sample data.
 */
import { useMemo, useRef, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Download, RotateCcw, Upload } from 'lucide-react'
import type { Role } from '../../types'
import { api, attempt } from '../../api'
import { toast, useCurrentUser, useStore, type ServerData } from '../../store/useStore'
import { PERMISSIONS, can, type Permission } from '../../lib/policy'
import { site } from '../../site.config'
import { cn } from '../../lib/utils'
import { Modal } from '../../components/ui'
import { StaffManager } from '../admin/AdminManage'
import { Stat } from '../admin/shell'

const ROLES: Role[] = ['member', 'staff', 'admin', 'super']

export default function Super() {
  const user = useCurrentUser()
  const s = useStore()
  const [confirmReset, setConfirmReset] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const storage = useMemo(() => {
    try {
      return Math.round(((localStorage.getItem('mangala-site-v3') ?? '').length * 2) / 1024)
    } catch {
      return 0
    }
    // recalculated whenever the stored data changes
  }, [s.ads, s.users, s.payments, s.messages, s.stories, s.settings])

  if (!user) return <Navigate to="/sign-in?next=/super" replace />
  if (!can(user.role, 'super.open')) return <Navigate to="/" replace />

  const backup = () => {
    const data = api.super.backup()
    const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast('Backup downloaded')
  }
  const restore = async (file?: File) => {
    if (!file) return
    try {
      const data = JSON.parse(await file.text()) as ServerData
      const result = attempt(() => api.super.restore(data))
      toast(result.ok ? 'Backup restored' : 'That file is not a backup from this site, or does not contain your account', result.ok ? 'ok' : 'error')
    } catch {
      toast('That file could not be read', 'error')
    }
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div className="mx-auto max-w-[1184px] px-4 py-8" lang="en">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="display foil text-4xl">Super admin</h1>
          <p className="mt-1 text-ink-soft">The developers&apos; view. The matchmaker works in the admin panel.</p>
        </div>
        <Link to="/admin" className="btn btn-outline">
          Open the admin panel
        </Link>
      </header>

      {site.demo && (
        <p className="card mt-5 border-gold bg-gold-tint p-4 text-[0.9375rem]">
          <strong>Frontend-only build.</strong> All data below lives in this browser&apos;s storage, and the role checks run in the browser. Nothing here is secure until the backend in docs/API.md is in place.
        </p>
      )}

      <h2 className="display mt-8 text-2xl">What the system holds</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon="busts" label="Members" value={s.users.filter((u) => u.role === 'member').length} />
        <Stat icon="id-card" label="Staff and admins" value={s.users.filter((u) => u.role !== 'member').length} />
        <Stat icon="memo" label="Ads (all states)" value={s.ads.length} />
        <Stat icon="receipt" label="Payments" value={s.payments.length} />
        <Stat icon="love-letter" label="Requests" value={s.requests.length} />
        <Stat icon="speech" label="Chat messages" value={s.messages.length} />
        <Stat icon="office" label="Branches" value={s.branches.length} />
        <Stat icon="save" label="Browser storage used" value={`${storage} KB`} />
      </div>

      <h2 className="display mt-10 text-2xl">Admins and staff</h2>
      <p className="mt-1 text-ink-soft">Admins can add branch staff themselves. Only a super admin can add or remove an admin.</p>
      <div className="mt-3">
        <StaffManager roles={['admin', 'staff']} />
      </div>

      <h2 className="display mt-10 text-2xl">Who may do what</h2>
      <p className="mt-1 text-ink-soft">From src/lib/policy.ts. The backend must enforce the same table on every endpoint.</p>
      <div className="card mt-3 overflow-x-auto">
        <table className="w-full min-w-[34rem] text-left text-[0.9375rem]">
          <thead className="border-b border-line text-sm text-ink-soft">
            <tr>
              <th className="px-4 py-2.5 font-semibold">Permission</th>
              {ROLES.map((r) => (
                <th key={r} className="px-3 py-2.5 text-center font-semibold capitalize">
                  {r}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(Object.keys(PERMISSIONS) as Permission[]).map((p) => (
              <tr key={p} className="border-b border-line last:border-b-0">
                <td className="px-4 py-2 font-mono text-sm">{p}</td>
                {ROLES.map((r) => (
                  <td key={r} className={cn('px-3 py-2 text-center', can(r, p) ? 'text-leaf' : 'text-line')}>
                    {can(r, p) ? '●' : '–'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="display mt-10 text-2xl">Activity log</h2>
      <p className="mt-1 text-ink-soft">Every admin action, newest first. The last 400 are kept.</p>
      <div className="card mt-3 max-h-[28rem] overflow-auto">
        {s.audit.length === 0 ? (
          <p className="p-6 text-center text-ink-soft">Nothing has been done yet.</p>
        ) : (
          <table className="w-full min-w-[40rem] text-left text-[0.9375rem]">
            <thead className="sticky top-0 border-b border-line bg-paper text-sm text-ink-soft">
              <tr>
                <th className="px-4 py-2.5 font-semibold">When</th>
                <th className="px-4 py-2.5 font-semibold">Who</th>
                <th className="px-4 py-2.5 font-semibold">Action</th>
                <th className="px-4 py-2.5 font-semibold">On</th>
                <th className="px-4 py-2.5 font-semibold">Detail</th>
              </tr>
            </thead>
            <tbody>
              {s.audit.slice(0, 150).map((a) => (
                <tr key={a.id} className="border-b border-line last:border-b-0" data-audit={a.action}>
                  <td className="px-4 py-2 text-sm whitespace-nowrap tabular-nums">{a.at.slice(0, 16).replace('T', ' ')}</td>
                  <td className="px-4 py-2">
                    {a.userName} <span className="text-sm text-ink-soft">({a.role})</span>
                  </td>
                  <td className="px-4 py-2 font-mono text-sm">{a.action}</td>
                  <td className="px-4 py-2 tabular-nums">{a.target}</td>
                  <td className="px-4 py-2 text-sm text-ink-soft">{a.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <h2 className="display mt-10 text-2xl">Backup</h2>
      <div className="card mt-3 flex flex-wrap items-center gap-3 p-5">
        <button type="button" onClick={backup} className="btn btn-primary">
          <Download className="h-4 w-4" aria-hidden="true" />
          Download a backup
        </button>
        <input ref={fileRef} id="restore-file" type="file" accept="application/json,.json" className="sr-only" onChange={(e) => restore(e.target.files?.[0])} />
        <label htmlFor="restore-file" className="btn btn-outline has-[:focus-visible]:outline-2">
          <Upload className="h-4 w-4" aria-hidden="true" />
          Restore from a backup
        </label>
        <button type="button" onClick={() => setConfirmReset(true)} className="btn btn-danger ml-auto">
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset to the sample data
        </button>
      </div>

      {confirmReset && (
        <Modal title="Reset to the sample data?" onClose={() => setConfirmReset(false)}>
          <p>Every member, ad, payment, request and setting in this browser is replaced with the starting sample data. Download a backup first if you may want it back.</p>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button type="button" className="btn btn-outline" onClick={() => setConfirmReset(false)}>
              Keep the data
            </button>
            <button
              type="button"
              className="btn bg-kumkum text-paper hover:opacity-90"
              onClick={() => {
                api.super.reset()
                setConfirmReset(false)
                toast('Back to the sample data')
              }}
            >
              Reset
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
