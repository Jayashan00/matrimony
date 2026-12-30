/**
 * WHO MAY DO WHAT
 * ---------------
 * One table for the whole site. The screens use it to decide what to show, and src/api uses it
 * to refuse an action. The backend must apply the same table on every endpoint (see docs/API.md):
 * checks made in the browser are for convenience only and can be bypassed.
 *
 * member = someone who joined the site
 * staff  = works at one branch; handles that branch's clients, slips and requests
 * admin  = the matchmaker; everything in the business, including every amount
 * super  = the developers; staff accounts for admins, backups, the activity log
 */
import type { Role } from '../types'

export const PERMISSIONS = {
  /** Open the admin panel */
  'admin.open': ['staff', 'admin', 'super'],
  /** See locked details of any ad, add ads for walk-in clients, approve, ask for more, reject, pause */
  'ads.manage': ['staff', 'admin', 'super'],
  /** Delete an ad that is not one's own */
  'ads.delete': ['admin', 'super'],
  /** Approve or reject payment slips */
  'payments.review': ['staff', 'admin', 'super'],
  /** Answer a chat request for a client who has no account */
  'requests.office': ['staff', 'admin', 'super'],
  'members.view': ['staff', 'admin', 'super'],
  'members.block': ['admin', 'super'],
  /** Married couples shown on the home page */
  'stories.manage': ['staff', 'admin', 'super'],
  'reports.manage': ['staff', 'admin', 'super'],
  /** Import and export the Excel register */
  'excel.use': ['admin', 'super'],
  'branches.manage': ['admin', 'super'],
  /** Fees, bank accounts, chat limit, switches, home page photos */
  'settings.edit': ['admin', 'super'],
  /** Create and remove branch staff */
  'staff.manage': ['admin', 'super'],
  /** Create and remove admins */
  'admins.manage': ['super'],
  'audit.view': ['admin', 'super'],
  /** The developers' dashboard: backup, restore, reset */
  'super.open': ['super'],
} as const satisfies Record<string, readonly Role[]>

export type Permission = keyof typeof PERMISSIONS

export const can = (role: Role | undefined | null, permission: Permission): boolean =>
  Boolean(role && (PERMISSIONS[permission] as readonly Role[]).includes(role))

export const isStaff = (role: Role | undefined | null) => can(role, 'admin.open')
