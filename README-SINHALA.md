# මංගල පිටුව: ස්ථාපනය, GitHub සහ Vercel උපදෙස්

සිංහල, English සහ தமிழ் භාෂා තුනෙන්ම ක්‍රියා කරන මංගල දැන්වීම් වෙබ් අඩවියේ සම්පූර්ණ frontend එක මෙහි ඇත.
තාක්ෂණය: React + TypeScript + Vite + Tailwind CSS.

---

## 1. පළමුව අවශ්‍ය දේ

| අවශ්‍ය දේ | ලබා ගන්නා තැන |
| --- | --- |
| Node.js 20 හෝ ඊට අලුත් | https://nodejs.org (LTS version එක) |
| Git | https://git-scm.com |
| GitHub ගිණුමක් | https://github.com |
| Vercel ගිණුමක් | https://vercel.com ("Continue with GitHub" තෝරන්න) |

Node හරියට install වී ඇත්දැයි බැලීමට terminal එකේ:

```bash
node -v
npm -v
```

---

## 2. ඔබේ පරිගණකයේ ධාවනය කිරීම

1. `mangala-frontend.zip` ගොනුව unzip කරන්න.
2. එම folder එක තුළ terminal එකක් විවෘත කරන්න (VS Code නම්: Terminal → New Terminal).
3. මෙම commands දෙක ධාවනය කරන්න:

```bash
npm install
npm run dev
```

4. Browser එකේ `http://localhost:5173` විවෘත කරන්න.

Deploy කිරීමට පෙර build එක වැඩදැයි පරීක්ෂා කිරීමට:

```bash
npm run build
npm run preview
```

---

## 3. GitHub වෙත push කිරීම

1. https://github.com/new වෙත යන්න.
2. Repository name: `mangala-frontend` ලෙස දෙන්න. **Private** තෝරන්න.
   "Add a README" සලකුණු **නොකරන්න**. "Create repository" ඔබන්න.
3. Project folder එකේ terminal එකේ මෙම commands එකින් එක ධාවනය කරන්න.
   `YOUR-USERNAME` වෙනුවට ඔබේ GitHub username එක යොදන්න.

```bash
git init
git add .
git commit -m "Mangala frontend: first version"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/mangala-frontend.git
git push -u origin main
```

පළමු වර push කරන විට GitHub වෙත sign in වීමට browser කවුළුවක් විවෘත වේ. Sign in වූ පසු push එක සම්පූර්ණ වේ.

> `node_modules` සහ `dist` folders push නොවේ. `.gitignore` ගොනුව මගින් ඒවා ඉවත් කර ඇත. එය නිවැරදියි.

පසුව වෙනස්කමක් කළ විට:

```bash
git add .
git commit -m "කළ වෙනස්කම කෙටියෙන්"
git push
```

---

## 4. Vercel හි deploy කිරීම

1. https://vercel.com වෙත ගොස් GitHub ගිණුමෙන් sign in වන්න.
2. **Add New… → Project** තෝරන්න.
3. "Import Git Repository" යටතේ `mangala-frontend` සොයා **Import** ඔබන්න.
   (Repository එක නොපෙනේ නම් "Adjust GitHub App Permissions" ඔබා එම repository එකට අවසර දෙන්න.)
4. Settings ස්වයංක්‍රීයව හඳුනා ගනී. ඒවා මෙසේ තිබිය යුතුය:

| Setting | අගය |
| --- | --- |
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |

5. **Deploy** ඔබන්න. විනාඩියකින් පමණ `https://mangala-frontend-xxxx.vercel.app` වැනි link එකක් ලැබේ.
6. එම link එක client ට යවන්න.

මින් පසු ඔබ `git push` කරන සෑම වරකම Vercel ස්වයංක්‍රීයව අලුත් version එක deploy කරයි.

**Client ගේම domain එකක් (උදා: `example.lk`) සම්බන්ධ කිරීමට:**
Vercel project එක → Settings → Domains → domain එක ඇතුළත් කර, එහි පෙන්වන DNS records domain එක මිලදී ගත් තැන යොදන්න.

---

## 5. Client ට යැවීමට පෙර වෙනස් කළ යුතු දේ

සියල්ල එකම ගොනුවක ඇත: **`src/site.config.ts`**

| වෙනස් කළ යුතු දේ | තැන |
| --- | --- |
| වෙබ් අඩවියේ නම (භාෂා තුනෙන්ම) | `name` |
| දුරකථන, WhatsApp, email, ලිපිනය | `contact` |
| දැන්වීම් අංකවල මුල් අකුරු (MP-1001) | `idPrefix` |
| මුලින්ම විවෘත වන භාෂාව | `defaultLang` |
| පැකේජ සහ මිල ගණන් | `plans` |
| "මිල ගණන් උදාහරණ පමණි" සටහන ඉවත් කිරීම | `placeholderPrices: false` |
| "ආදර්ශ පාඨයකි" සටහන ඉවත් කිරීම | `legalIsTemplate: false` |
| මුල් පිටුවේ ආරුක්කු දෙකේ ඡායාරූප | `photos` (6 වන කොටස බලන්න) |
| පහළින්ම ඇති "ආදර්ශන අනුවාදය" සටහන ඉවත් කිරීම | `demo: false` (backend එක සම්බන්ධ කළ පසු පමණි) |

වෙනත් දේ:

| වෙනස් කළ යුතු දේ | ගොනුව |
| --- | --- |
| වර්ණ සහ අකුරු | `src/index.css` (ඉහළින්ම ඇති `@theme` කොටස) |
| සිංහල පාඨ | `src/i18n/si.ts` |
| English පාඨ | `src/i18n/en.ts` |
| தமிழ் පාඨ | `src/i18n/ta.ts` |
| දිස්ත්‍රික්ක, ආගම්, රැකියා වැනි ලැයිස්තු | `src/data/options.ts` |
| ආදර්ශ දැන්වීම් | `src/data/seed.ts` |
| මංගල කාඩ්පතේ පෙන්වන විවාහ වූ යුවළයන් | `src/data/stories.ts` (7 වන කොටස බලන්න) |
| Logo එක, චරිත, මල් සැරසිලි, icons | `src/components/art.tsx` |
| එළියට අදින මංගල කාඩ්පත | `src/components/WeddingCard.tsx` |
| Animations | `src/index.css` (පහළ කොටස), `src/components/motion.tsx` |
| Browser tab එකේ නම සහ icon එක | `index.html`, `public/favicon.svg` |

නම "මංගල පිටුව / Mangala Page" යනු තාවකාලික නමකි. Client ගේ සැබෑ නම යොදන්න.

---

## 6. සැබෑ ඡායාරූප එක් කිරීම (Pexels වැනි තැනකින්)

මුල් පිටුවේ ආරුක්කු දෙක තුළ දැනට ඇත්තේ ඇඳි චිත්‍ර ය. ඒ වෙනුවට සැබෑ මංගල ඡායාරූප දැමීමට:

1. https://www.pexels.com වෙත ගොස් `sri lankan wedding`, `kandyan bride`, `tamil wedding`, `wedding couple` වැනි වචනවලින් සොයන්න.
2. කැමති ඡායාරූපය තෝරා **Free download** ඔබන්න. සිරස් (portrait) ඡායාරූප වඩාත් ගැළපේ.
3. ගොනු `hero.jpg` සහ `about.jpg` ලෙස නම් කර **`public/photos/`** folder එකට දමන්න.
4. `src/site.config.ts` ගොනුවේ මෙසේ ලියන්න:

```ts
photos: {
  hero: '/photos/hero.jpg',
  about: '/photos/about.jpg',
},
```

5. Save කරන්න. ආරුක්කුව තුළ ඡායාරූපය පෙන්වයි. පේළියක් හිස්ව (`''`) තැබුවහොත් ඇඳි චිත්‍රය පෙන්වයි.

ගොනුවක් වෙනුවට සම්පූර්ණ link එකක්ද (උදා: `https://images.pexels.com/...`) දිය හැකිය.

> **වැදගත්:** stock ඡායාරූප යොදන්නේ සැරසිල්ලට පමණි (ආරුක්කු දෙක). දැන්වීම්වලට හෝ "විවාහ වූ යුවළයන්" ලැයිස්තුවට stock ඡායාරූප **යොදන්න එපා**.
> එම ඡායාරූපවල සිටින අය මෙම වෙබ් අඩවියේ සාමාජිකයන් නොවේ. ඡායාරූපයේ සිටින අය ඔබේ සේවාව අනුමත කරන බවක් ඇඟවීම Pexels නීති අනුවද තහනම්ය: https://www.pexels.com/license/
> දැන්වීමක ඡායාරූපයක් නැති විට වෙබ් අඩවිය ඇඳි චරිතයක් පෙන්වයි.

---

## 7. විවාහ වූ යුවළයන් (මංගල කාඩ්පත)

මුල් පිටුවේ "ශ්‍රී සුබ මංගලම්" කොටසේ ඇති කාඩ්පත එළියට ඇදෙන විට මනාලයා මනාලිය ළඟට එයි, යුවළගේ නම් සහ විවාහ දිනය පෙන්වයි.
එහි පෙන්වන යුවළයන් එන්නේ **`src/data/stories.ts`** ගොනුවෙනි.

දැනට ඇති යුවළයන් හතර **ආදර්ශ** ය (`sample: true`). වෙබ් අඩවියේද ඒවා "ආදර්ශයකි" ලෙස සලකුණු කර ඇත.
සැබෑ යුවළක් එක් කිරීමට (ඔවුන්ගේ කැමැත්ත ඇතිව පමණි):

```ts
{
  id: 's5',
  sample: false,
  style: 'kandyan',            // 'kandyan' | 'tamil' | 'muslim' | 'christian'
  names: { en: ['Bride', 'Groom'], si: ['මනාලිය', 'මනාලයා'], ta: ['மணமகள்', 'மணமகன்'] },
  date: '2026-12-10',          // විවාහ දිනය: අවුරුද්ද-මාසය-දිනය
  district: 'kandy',           // src/data/options.ts හි ඇති දිස්ත්‍රික්ක නමක්
  photo: '/photos/couple-5.jpg', // අවශ්‍ය නම් පමණි. යුවළ ලබා දුන් ඡායාරූපයක් විය යුතුය
},
```

- `style` අනුව ඇඳි යුවළගේ මංගල ඇඳුම වෙනස් වේ (උඩරට, දෙමළ, මුස්ලිම්, ක්‍රිස්තියානි).
- `photo` දුන් විට කාඩ්පතේ සහ මුල් පිටුවේ කුඩා කාඩ්පතේ එම ඡායාරූපය රවුමක පෙන්වයි.
- ආදර්ශ යුවළයන් සියල්ල ඉවත් කළ විට "මේ ආදර්ශ යුවළයන් ය" සටහනද ඉවත් වේ.
- ලැයිස්තුව හිස් කළහොත් එම කොටස සම්පූර්ණයෙන්ම සැඟවේ.

---

## 8. දැන ගත යුතු වැදගත් කරුණ: මෙය frontend එක පමණි

Backend එකක් තවම නැති නිසා:

- පෙන්වන දැන්වීම් 72 **ආදර්ශ දැන්වීම්** ය (සැබෑ පුද්ගලයන් නොවේ). ඒවායේ දුරකථන අංක සඟවා ඇත.
- ගිණුම්, අලුත් දැන්වීම්, කැමති ලැයිස්තුව, සුරැකි සෙවුම් ආදිය සුරැකෙන්නේ **එම browser එකේ පමණි** (localStorage).
  එක් අයෙකු පළ කරන දැන්වීමක් වෙනත් අයෙකුට නොපෙනේ.
- "කැමැත්ත දන්වන්න" සහ "පැමිණිලි කරන්න" යන ඒවා browser එකේ සටහන් වේ. කිසිවෙකුට යැවෙන්නේ නැත.
- මංගල කාඩ්පතේ පෙන්වන යුවළයන් හතරද **ආදර්ශ** ය. මුල් පිටුවේ සංඛ්‍යා (දැන්වීම්, දිස්ත්‍රික්ක, රටවල්) ගණනය වන්නේ ඇත්තටම ඇති දැන්වීම්වලිනි.
- මේ බව වෙබ් අඩවියේ පහළින්ම කුඩා සටහනකින් දක්වා ඇත.

සැබෑ පරිශීලකයන්ට විවෘත කිරීමට පෙර backend එකක් (API + database) සම්බන්ධ කළ යුතුය.
ඒ සඳහා වෙනස් කළ යුත්තේ **`src/store/useStore.ts`** ගොනුව පමණි. Pages සියල්ල එම ගොනුවේ ඇති functions
(`register`, `login`, `saveAd`, `sendInterest`, `reportAd` ආදිය) පමණක් භාවිත කරයි.
ආදර්ශ දැන්වීම් වෙනුවට API එකෙන් දැන්වීම් ගැනීමට `usePublicProfiles` වෙනස් කරන්න.

---

## 9. අඩංගු features

**පෙනුම**
- රන් සහ ඇත්දළ පැහැති සම්භාව්‍ය මංගල පෙනුම, මුදු දෙකකින් සහ නෙළුම් පොහොට්ටුවකින් යුත් logo එක
- එළියට ඇදෙන 3D මංගල කාඩ්පත (ශ්‍රී සුබ මංගලම්): විවාහ වූ යුවළයන් පෙන්වයි
- උඩරට, දෙමළ, මුස්ලිම් සහ ක්‍රිස්තියානි මංගල ඇඳුමින් සැරසුණු ඇඳි චරිත, පෝරුව, මල්, පහන
- වැටෙන මල් පෙති, රන් දිලිසුම, scroll කරන විට මතු වන කොටස්, ගණන් වැඩි වන සංඛ්‍යා, තනිවම ගමන් කරන දැන්වීම් පේළිය
- "Reduce motion" සක්‍රීය කළ උපාංගවල animations නතර වේ

**සෙවීම**
- මනාලියන් / මනාලයන්, වයස, උස, ආගම, දිස්ත්‍රික්කය, පදිංචි රට, විවාහක තත්ත්වය, අධ්‍යාපනය, රැකියාව, ජාතිය, මව් භාෂාව, කේන්දර ගැළපීම, ලග්නය, ආහාර, මත්පැන්, දුම්පානය, පළ කළ අය, තහවුරු කළ, ඡායාරූප සහිත යන filters
- වචනයකින් හෝ දැන්වීම් අංකයෙන් සෙවීම (භාෂා තුනෙන්ම)
- Sorting: අලුත්ම, පැරණිම, වයස, උස, හොඳම ගැළපීම
- Filters සියල්ල page link එකේම සුරැකේ. Link එක share කළ හැකිය
- කාඩ්පත් පෙනුම සහ ලැයිස්තු පෙනුම
- සෙවුම් සුරැකීම, පිටු අංක

**දැන්වීම්**
- පියවර 7ක දැන්වීම් පළ කිරීමේ form එක (ස්වයංක්‍රීයව draft ලෙස සුරැකේ)
- ඡායාරූපය upload කිරීම, නම සහ ඡායාරූපය සැඟවීම
- කේන්දර විස්තර: ලග්නය, නැකත, ගණය, කුජ දෝෂය
- දැන්වීම වෙනස් කිරීම, නවතා තැබීම, මැකීම
- කැමැත්ත දැන්වීම, සම්බන්ධතා තොරතුරු, WhatsApp share, link copy, print, පැමිණිලි කිරීම

**වෙනත්**
- කැමති ලැයිස්තුව (හදවත ඔබා එක් කරන්න)
- දැන්වීම් 3ක් දක්වා සැසඳීම
- ගැළපීමේ ප්‍රතිශතය (match %)
- ගිණුම: මගේ දැන්වීම්, දැන්වූ කැමැත්ත, සුරැකි සෙවුම්, මෑතදී බැලූ, මගේ කැමැත්ත, සැකසුම්
- පැකේජ, උදව් සහ ආරක්ෂාව, අප ගැන, අප අමතන්න, භාවිත කොන්දේසි, පෞද්ගලිකත්වය
- Phone, tablet සහ computer තිරවලට ගැළපේ. Keyboard එකෙන්ද භාවිත කළ හැකිය

---

## 10. ගැටලු ආවොත්

| ගැටලුව | විසඳුම |
| --- | --- |
| `npm install` දෝෂ දෙයි | `node -v` බලන්න. Version 20ට අඩු නම් Node අලුත් කරන්න |
| Vercel හි page එකක් refresh කළ විට 404 | `vercel.json` ගොනුව push වී ඇත්දැයි බලන්න |
| Vercel build එක fail වේ | ඔබේ පරිගණකයේ `npm run build` ධාවනය කර දෝෂය බලන්න |
| `git push` ප්‍රතික්ෂේප වේ | GitHub repository එක හිස්ව සාදා ඇත්දැයි (README නැතිව) බලන්න |
| පැරණි දත්ත පෙනේ | Browser එකේ site data මකන්න, නැත්නම් ගිණුම → සැකසුම් → "මෙම දත්ත මකන්න" |
