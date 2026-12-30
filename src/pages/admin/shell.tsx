/**
 * ADMIN PANEL: the frame every admin page sits in
 * -----------------------------------------------
 * A menu down the side (across the top on phones), each item with a picture and, where something
 * is waiting, a number. Items the signed-in person may not use are left out (src/lib/policy.ts).
 */
import { useMemo, type ReactNode } from 'react'
import { NavLink, Navigate, useLocation } from 'react-router-dom'
import { useT, type TKey } from '../../i18n'
import { useCurrentUser, useStore } from '../../store/useStore'
import { can, type Permission } from '../../lib/policy'
import { cn } from '../../lib/utils'
import { LineIcon, type IconName } from '../../components/LineIcon'

/** What is waiting for the office right now */
export function useWaiting() {
  const user = useCurrentUser()
  const payments = useStore((s) => s.payments)
  const ads = useStore((s) => s.ads)
  const requests = useStore((s) => s.requests)
  const reports = useStore((s) => s.reports)
  return useMemo(() => {
    const mine = (branchId?: string) => user?.role !== 'staff' || !branchId || branchId === user.branchId
    const adById = new Map(ads.map((a) => [a.id, a]))
    return {
      payments: payments.filter((p) => p.status === 'pending' && mine(adById.get(p.adId)?.branchId)).length,
      ads: ads.filter((a) => (a.status === 'pending_review' || a.status === 'pending_payment') && mine(a.branchId)).length,
      requests: requests.filter((r) => r.status === 'pending' && adById.get(r.toAdId) && !adById.get(r.toAdId)?.ownerId && mine(adById.get(r.toAdId)?.branchId)).length,
      reports: reports.filter((r) => !r.resolved).length,
    }
  }, [payments, ads, requests, reports, user])
}

const NAV: { to: string; key: string; icon: IconName; permission: Permission; count?: 'payments' | 'ads' | 'requests' | 'reports' }[] = [
  { to: '/admin', key: 'home', icon: 'bar-chart', permission: 'admin.open' },
  { to: '/admin/payments', key: 'payments', icon: 'receipt', permission: 'payments.review', count: 'payments' },
  { to: '/admin/ads', key: 'ads', icon: 'memo', permission: 'ads.manage', count: 'ads' },
  { to: '/admin/requests', key: 'requests', icon: 'love-letter', permission: 'requests.office', count: 'requests' },
  { to: '/admin/members', key: 'members', icon: 'busts', permission: 'members.view' },
  { to: '/admin/couples', key: 'couples', icon: 'ring', permission: 'stories.manage' },
  { to: '/admin/reports', key: 'reports', icon: 'warning', permission: 'reports.manage', count: 'reports' },
  { to: '/admin/excel', key: 'excel', icon: 'ledger', permission: 'excel.use' },
  { to: '/admin/branches', key: 'branches', icon: 'office', permission: 'branches.manage' },
  { to: '/admin/staff', key: 'staff', icon: 'id-card', permission: 'staff.manage' },
  { to: '/admin/settings', key: 'settings', icon: 'gear', permission: 'settings.edit' },
]

export function AdminShell({ title, lead, actions, children, permission = 'admin.open' }: { title: string; lead?: string; actions?: ReactNode; children: ReactNode; permission?: Permission }) {
  const { t } = useT()
  const user = useCurrentUser()
  const location = useLocation()
  const waiting = useWaiting()
  const branch = useStore((s) => s.branches.find((b) => b.id === user?.branchId))
  if (!user) return <Navigate to={`/sign-in?next=${encodeURIComponent(location.pathname)}`} replace />
  if (!can(user.role, permission)) return <Navigate to={can(user.role, 'admin.open') ? '/admin' : '/account'} replace />

  return (
    <div className="mx-auto max-w-[1184px] px-4 py-6 lg:grid lg:grid-cols-[14.5rem_minmax(0,1fr)] lg:items-start lg:gap-8">
      <aside className="no-print lg:sticky lg:top-24">
        <div className="mb-3 hidden rounded-2xl border border-line bg-paper p-4 lg:block">
          <p className="text-sm text-gold-deep">{t(`role.${user.role}`)}</p>
          <p className="truncate text-lg font-medium">{user.name}</p>
          {branch && <p className="truncate text-sm text-ink-soft">{branch.name}</p>}
        </div>
        <nav aria-label={t('nav.admin')} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-3 lg:mx-0 lg:block lg:space-y-1 lg:overflow-visible lg:px-0 lg:pb-0">
          {NAV.filter((n) => can(user.role, n.permission)).map((n) => {
            const count = n.count ? waiting[n.count] : 0
            return (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === '/admin'}
                className={({ isActive }) =>
                  cn(
                    'flex flex-none items-center gap-2.5 rounded-full border px-3.5 py-2 text-[0.9375rem] font-semibold whitespace-nowrap transition-colors lg:rounded-xl lg:px-3 lg:py-2.5',
                    isActive ? 'border-gold bg-gold-tint text-wine' : 'border-line bg-paper text-ink hover:border-gold lg:border-transparent lg:bg-transparent',
                  )
                }
              >
                <LineIcon name={n.icon} bare className="h-5 w-5 flex-none" />
                <span className="lg:min-w-0 lg:flex-1 lg:truncate">{t(`admin.nav.${n.key}` as TKey)}</span>
                {count > 0 && <span className="rounded-full bg-kumkum px-2 text-sm font-semibold text-paper tabular-nums">{count}</span>}
              </NavLink>
            )
          })}
        </nav>
      </aside>
      <div className="mt-3 min-w-0 lg:mt-0">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="display foil text-4xl">{title}</h1>
            {lead && <p className="mt-1 max-w-2xl text-ink-soft">{lead}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </header>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  )
}

export function Stat({ icon, label, value, tone }: { icon: IconName; label: string; value: ReactNode; tone?: 'alert' }) {
  return (
    <div className={cn('card flex items-center gap-3 p-4', tone === 'alert' && 'border-gold bg-gold-tint')}>
      <LineIcon name={icon} className="h-11 w-11 flex-none" />
      <div className="min-w-0">
        <p className="display text-[1.65rem] !leading-none whitespace-nowrap tabular-nums">{value}</p>
        <p className="mt-1 text-sm text-ink-soft">{label}</p>
      </div>
    </div>
  )
}

export function Empty({ icon, text }: { icon: IconName; text: string }) {
  return (
    <div className="card p-8 text-center">
      <LineIcon name={icon} className="mx-auto h-16 w-16" />
      <p className="mt-3 text-ink-soft">{text}</p>
    </div>
  )
}
