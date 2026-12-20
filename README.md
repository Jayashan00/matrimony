# Mangala Page: frontend

A marriage-proposals (මංගල දැන්වීම්) website for Sri Lanka in **Sinhala, English and Tamil**.
Frontend only: React, TypeScript, Vite, Tailwind CSS.

සිංහල උපදෙස්: [README-SINHALA.md](README-SINHALA.md)

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check, then build to dist/
npm run preview    # serve the built site
```

Needs Node.js 20 or newer.

## Deploy on Vercel

Import the GitHub repository in Vercel. The preset is detected as **Vite**
(build `npm run build`, output `dist`). `vercel.json` sends every path to `index.html`
so page links work after a refresh.

## Where things are

| What | File |
| --- | --- |
| Brand name, contact details, packages, page size | `src/site.config.ts` |
| Colours and fonts | `src/index.css` (`@theme` block) |
| Interface text | `src/i18n/en.ts`, `si.ts`, `ta.ts` |
| Option lists (districts, religions, professions, lagna, nakshatra) | `src/data/options.ts` |
| Sample ads | `src/data/seed.ts` |
| Married couples shown in the wedding card | `src/data/stories.ts` |
| Home page photo slots, demo note | `src/site.config.ts` (`photos`, `demo`) |
| Logo, characters, ornaments, icons (all drawn in code) | `src/components/art.tsx` |
| The pull-out wedding card | `src/components/WeddingCard.tsx` |
| Motion helpers and keyframes | `src/components/motion.tsx`, lower half of `src/index.css` |
| All data actions (sign in, ads, shortlist, interests) | `src/store/useStore.ts` |
| Filtering, sorting, address parameters | `src/lib/filters.ts` |
| Match score | `src/lib/match.ts` |
| Pages | `src/pages/` |
| Shared components | `src/components/` |

## Photos

The two arches on the home page show drawn artwork until a photo is named in
`src/site.config.ts`:

```ts
photos: { hero: '/photos/hero.jpg', about: '/photos/about.jpg' },
```

Put the files in `public/photos/` (tall, about 1000 x 1250 px), or give a full
`https://` link. Free stock such as [Pexels](https://www.pexels.com/license/) is fine
for these two decorative slots.

Do not put stock photos of people on ads or in the married-couples list. The people
pictured are not members, and stock licences do not allow implying that they endorse
a service. An ad without a photo shows an illustrated character instead.

## Married couples

`src/data/stories.ts` feeds the pull-out card and the small card beside the hero.
The four entries shipped are samples (`sample: true`) and are labelled as samples on
the page. Replace them with couples who have agreed to be shown, set `sample: false`,
and optionally give `photo`. With the list empty the section is not shown.

## Motion

Petals, the gold shimmer, the floating arch, items that appear on scroll, the counting
numbers, the drifting row of ads and the pull-out card are all CSS or small hooks in
`src/components/motion.tsx`. Everything stops for visitors whose device asks for
reduced motion.

## Adding a language string

Add the key to `en.ts` first, then to `si.ts` and `ta.ts`. The build fails if a
language is missing a key, so nothing is left untranslated by accident.
Use it with `const { t } = useT()` and `t('your.key')`.

## What is real and what is a stand-in

There is no server yet, so:

- The 72 ads are generated samples, not real people. Their phone numbers are masked.
- Accounts, posted ads, shortlist, saved searches and interests are stored in the
  visitor's own browser (`localStorage`). Nothing is shared between visitors.
- "Send interest" and "Report this ad" are recorded locally and are not delivered to anyone.
- The Contact form opens the visitor's email app.
- The four married couples are samples and are labelled so. The home page figures (ads, districts, countries) are counted from the ads actually present.
- The footer says the site is a demonstration version (`demo: true` in `src/site.config.ts`).

## Connecting a backend

Pages never touch storage directly. They call the actions in `src/store/useStore.ts`.
Replace the body of each action with an API call:

| Action | Purpose |
| --- | --- |
| `register`, `login`, `logout`, `renameUser` | accounts |
| `saveAd`, `setAdStatus`, `deleteAd` | the visitor's own ads |
| `sendInterest`, `withdrawInterest` | interests |
| `reportAd` | reports |
| `usePublicProfiles`, `useProfile` | reading ads (replace `getSampleProfiles()`) |

Remove `loginDemo` and the demo button in `src/pages/SignIn.tsx` at the same time,
and the `footer.sampleNote` and `auth.demoNote` lines in the three language files.

## Before going live

- Set the real brand name, contact details and prices in `src/site.config.ts`.
- Have a native speaker read the Sinhala and Tamil text (`src/i18n/si.ts`, `ta.ts`).
- Replace the sample couples in `src/data/stories.ts` with real ones, or empty the list.
- Replace the Terms and Privacy text (keys starting `terms.` and `privacy.`) with
  wording reviewed for the business, then set `legalIsTemplate: false`.
- Review the Help page answers (`help.a1` to `help.a8`) against how the business
  actually verifies ads and handles reports.
