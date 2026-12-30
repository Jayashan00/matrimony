# Mangala Page: matrimony frontend

A Sri Lankan marriage-proposal site for a matchmaker with branches, in Sinhala, English and Tamil.
React 19, TypeScript, Vite, Tailwind CSS 4. Frontend only: see "What is real" below.

Sinhala setup guide: [README-SINHALA.md](README-SINHALA.md) ·
what comes next: [docs/ROADMAP.md](docs/ROADMAP.md) ·
backend contract: [docs/API.md](docs/API.md)

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check, then build into dist/
npm run preview    # serve the build
```

Node 20 or newer.

## Deploy on Vercel

Import the repository, framework preset "Vite". `vercel.json` sends every path to `index.html`
so page links work after a refresh.

## Try every role

The sign-in page lists six demonstration accounts (password `demo1234`): three members, branch
staff, the admin (matchmaker) and the super admin (developers). Tap one to sign in as that person.

## How it works

| Who | What they do |
| --- | --- |
| Visitor | Sees the list. Is asked to join free before opening an ad (a setting). |
| Member | Joins with name, gender, birth date and mobile. Sees the other gender. Phone, address and protected photo are locked until a bank slip is approved. Sends a request; after it is accepted, a short chat, then WhatsApp. Posts an ad: declaration, fee, office approval. |
| Branch staff | Slips, ads and requests of their own branch. Adds ads for walk-in clients. |
| Admin | Everything in the business: all fees and rules, branches, staff, married couples, Excel in and out, reports. |
| Super admin | System overview, role table, activity log, admins, backup and restore. |

## Where things are

| To change | Open |
| --- | --- |
| Brand name, contact details, starting fees and branches | `src/site.config.ts` |
| Fees, bank accounts, chat limit, switches, home photos | Admin > Settings (no code) |
| Who may do what | `src/lib/policy.ts` |
| Every action, with its role check | `src/api/index.ts` |
| Record shapes | `src/types.ts` |
| Text in three languages | `src/i18n/en.ts`, `si.ts`, `ta.ts` (the build fails if a key is missing in one) |
| Starting sample data and demo accounts | `src/data/demo.ts`, `src/data/seed.ts` |
| Excel reading and writing, column headings it understands | `src/lib/excel.ts` |
| Member pages | `src/pages/` |
| Admin pages | `src/pages/admin/` |
| Super admin page (English only) | `src/pages/super/Super.tsx` |
| Pay-by-slip screen | `src/components/PaySheet.tsx` |
| Pull-out wedding card | `src/components/WeddingCard.tsx` |
| Icons (which line icon each name draws) | `src/components/LineIcon.tsx` (Lucide icons, ISC licence) |
| Logo mark, rings, heart | `src/components/art.tsx` |
| Decorative photographs and blur stand-ins | `src/photos.ts` (credits: `docs/PHOTOS.md`) |
| Colours, typefaces, buttons, cards | `src/index.css` (the `@theme` block at the top) |

## The look

Modelled on the large matrimony sites: a white page, strong dark headings, a warm red for the
main action and a teal for the second, and photographs across the home page (a three-photo first
screen with the search bar on it, a photo wall behind the join card, photo cards for ads).
Typefaces: Mukta for English, Noto Sans Sinhala and Noto Sans Tamil for those languages, all
bundled with the site. The pull-out wedding card keeps its ivory and gold.

## Pictures

- **Decorative photographs** are free stock photographs of Sri Lankan weddings from Pexels. They
  are listed in `src/photos.ts`, credited in `docs/PHOTOS.md`, and loaded from Pexels' own image
  address. If one cannot load, its place keeps a soft grey tone. To ship your own copies, put
  them in `public/photos` and change the lines in `src/photos.ts`.
  The people in them are not members: they are decoration only.
- **Profile pictures**: a member's own photo when the viewer may see it. When it is locked the
  card shows a blur with a lock; the blur is a stock portrait fetched at 24 x 30 pixels, never
  the member's own file, which is not sent to the browser until the viewer is approved.
  Sample ads have no photographs, so they show the same blur with a "Sample" label.
- **Married couples** show the photo the office uploads for that couple. Until then the wedding
  card cover shows a wedding detail (hands, flowers) in which nobody can be recognised.

## Long text

Anything a person types (an address such as `3/22,dunukewatta,dumkalawatta,matale`, an email,
a long name) may be one long run with no spaces. `overflow-wrap: anywhere` on the page, columns
that are allowed to shrink (`minmax(0,1fr)`), and tables inside sideways-scrolling boxes keep it
inside its card at every width.

## What is real and what is a stand-in

- There is no server. Members, ads, payments, requests and chats are kept in the browser
  (`localStorage`, key `mangala-site-v3`). Another device sees none of it.
- The role checks run in the browser. They model the rules; they do not protect anything.
- The 72 ads, four couples, fees, bank account and branch names are samples.
- The demonstration accounts and their password are in the source.
- "Sent on WhatsApp" is the member's say-so; the site cannot see WhatsApp.
- Google Drive sync is designed in `docs/ROADMAP.md`, not running.

Do not load real clients' details into this build on a public address.

## Checks

`npm run build` type-checks first. The build was also run through an automated journey
(visitor, member, admin, staff, super admin; 109 steps) and a layout scan at four widths in
three languages. Those scripts are not part of this repository.

## Before going live

- Build the backend to `docs/API.md` and remove `src/data/demo.ts`.
- Set the real name, contact details, fees, bank account and branches.
- Have a native speaker read the Sinhala and Tamil text.
- Have a lawyer review the terms, privacy text and declaration. Sri Lanka's Personal Data
  Protection Act's core provisions take effect on 1 January 2027.
- Set `demo`, `placeholderPrices` and `legalIsTemplate` to `false` in `src/site.config.ts`.
