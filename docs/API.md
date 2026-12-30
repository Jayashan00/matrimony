# API contract

The frontend does every write through `src/api/index.ts`. Each function there stands for one
endpoint below. Build the backend to this list and the screens work unchanged.

Roles: **member**, **staff** (one branch), **admin** (the matchmaker), **super** (developers).
The role table is `src/lib/policy.ts`. The backend must check it on every call; checks in the
browser are for convenience only.

## Rules that apply everywhere

1. **Locked fields.** `contact.phone`, `contact.whatsapp`, `contact.email`, `contact.address` and a
   non-public `photo` are sent only to: the ad's owner, staff in scope, or a member with an
   approved payment for that ad (`contact` or `photo`). For a photo set to `ask`, the owner must
   also have accepted that member's request. Everyone else gets the ad without those fields.
2. **Photos** are returned as short-lived signed links, never as permanent public addresses.
   A locked photo is represented by `photoState: "locked" | "pending" | "ask"`, with no image.
3. **Branch scope.** Staff act only on ads whose `branchId` is their own, or empty.
4. **Activity log.** Every staff, admin and super action is written to the log by the server.
5. **Ids** are created by the server. Ad numbers are `PREFIX-number`, counting up.

## Sign-in

| Function | Endpoint | Who | Notes |
| --- | --- | --- | --- |
| `api.auth.register` | `POST /auth/register` | anyone | name, gender, dob (18+), mobile, consent time. Send a one-time code by SMS. |
| `api.auth.login` | `POST /auth/login` | anyone | Limit attempts. Refuse blocked accounts. |
| `api.auth.logout` | `POST /auth/logout` | signed in | |
| `api.auth.rename` | `PATCH /me` | signed in | |

## Ads

| Function | Endpoint | Who | Notes |
| --- | --- | --- | --- |
| (read) | `GET /ads`, `GET /ads/:id` | anyone / member | List: live ads only, never locked fields. One ad: rule 1. Guests only if the setting allows. |
| `api.ads.submit` (new) | `POST /ads` | member | Status `pending_payment` if a posting fee is set, else `pending_review` or `active`. |
| `api.ads.submit` (office) | `POST /admin/ads` | staff+ | For a client with no account. Live at once, `source: office`, records the counter fee. |
| `api.ads.submit` (edit) | `PATCH /ads/:id` | owner, staff in scope | Owner's edit of a `more_info` or `rejected` ad returns it to `pending_review`. |
| `api.ads.setStatus` | `PATCH /ads/:id/status` | owner (pause, resume), staff in scope (also `married`) | |
| `api.ads.review` | `POST /admin/ads/:id/review` | staff in scope | `approve`, `more_info` (note), `reject` (note). Approve also approves a waiting posting slip. Notifies the owner. |
| `api.ads.mark` | `PATCH /admin/ads/:id` | staff in scope | `verified`, `featured`, `branchId` |
| `api.ads.remove` | `DELETE /ads/:id` | owner, admin+ | |
| `api.ads.report` | `POST /ads/:id/reports` | anyone | Limit per person. |
| `api.ads.resolveReport` | `POST /admin/reports/:id/resolve` | staff+ | Optionally pauses the ad. |

## Payments

| Function | Endpoint | Who | Notes |
| --- | --- | --- | --- |
| `api.payments.create` | `POST /payments` | member | purpose `post`, `contact` or `photo`; slip image upload, or "sent on WhatsApp". The amount comes from the server's settings, never from the browser. One open payment per member, ad and purpose. |
| `api.payments.review` | `POST /admin/payments/:id/review` | staff+ | Approve or reject with a note. Notifies the member. |
| `api.payments.recordAtOffice` | `POST /admin/payments` | staff+ | Cash at the counter for a member; approved at once. |
| (read) | `GET /me/payments`, `GET /admin/payments` | member / staff+ | Slip images by signed link, staff only. |

## Requests and chat

| Function | Endpoint | Who | Notes |
| --- | --- | --- | --- |
| `api.requests.send` | `POST /requests` | member | One per member and ad, ever. Not to one's own ad. Notifies the owner. |
| `api.requests.respond` | `POST /requests/:id/respond` | the ad's owner; staff in scope when the ad has no owner | Notifies the sender. |
| `api.requests.withdraw` | `DELETE /requests/:id` | the sender | |
| `api.messages.send` | `POST /requests/:id/messages` | the two people in an accepted request | Text messages count against `settings.chatLimit` per person. Sharing a WhatsApp number does not count. 500 characters. |
| (read) | `GET /requests`, `GET /requests/:id/messages` | the two people; staff only after a report | |
| `api.notices.read` | `POST /notifications/read` | signed in | |

## Admin

| Function | Endpoint | Who |
| --- | --- | --- |
| `api.admin.saveSettings` | `PUT /admin/settings` | admin+ |
| `api.admin.saveBranch`, `removeBranch` | `POST/PUT/DELETE /admin/branches` | admin+ (a branch in use cannot be deleted) |
| `api.admin.saveStory`, `removeStory` | `POST/PUT/DELETE /admin/stories` | staff+ |
| `api.admin.blockMember` | `PATCH /admin/members/:id` | admin+ |
| `api.admin.saveStaff`, `removeStaff` | `POST/PUT/DELETE /admin/staff` | admin+ for staff; super only for admins |
| `api.admin.importAds` | `POST /admin/import` | admin+ |
| `api.admin.noteExport` | `GET /admin/export` | admin+ |

## Super

| Function | Endpoint | Who |
| --- | --- | --- |
| `api.super.backup` | `GET /super/backup` | super |
| `api.super.restore` | `POST /super/restore` | super |
| `api.super.reset` | not for production | super |

## Data shapes

`src/types.ts` is the single description of every record: `User`, `Profile` (an ad), `Payment`,
`ChatRequest`, `Message`, `Notice`, `Settings`, `Branch`, `Story`, `AuditEntry`, `AdReport`.

## Connecting it

1. Add `src/api/http.ts` with a small `fetch` wrapper that sends the session cookie.
2. Replace the body of each function in `src/api/index.ts` with a call to it.
3. Replace the reads: the pages read from `useStore`; load those lists from the API on entry
   (ads, my payments, my requests, notices; admin lists on the admin pages).
4. Delete `src/data/demo.ts` and the demonstration sign-ins, and set `demo: false` in `src/site.config.ts`.
