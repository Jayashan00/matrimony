# Roadmap

Where the project stands, what the research found, and what comes next.
Written for the developer and the client together; nothing here needs the code open.

Last updated: 30 December 2026

---

## 1. What the research found

Sites looked at: the large Indian services (Shaadi, BharatMatrimony, Jeevansathi), newer
privacy-first ones, Sri Lankan proposal sites and the Sunday newspaper proposal pages.

| Finding | What it means for this site | Source |
| --- | --- | --- |
| The common business model is free to join and look, pay to see contact details. | Joining and browsing are free; phone, address and private photo are unlocked for a fee. | [Apptunix](https://www.apptunix.com/blog/?p=56742) |
| Members expect to control who sees photos and contact details, separately. Blurring a photo and revealing it selectively is now standard. | Three photo settings: everyone, blurred until the office approves, blurred until the owner accepts the person. | [millionmatches](https://millionmatches.in/features), [Digittrix 2026](https://digittrix.com/blogs/best-matchmaking-and-matrimony-services-in-india-2026-expert-playbook) |
| Assisted service, where a person at the company handles introductions for the family, is the premium tier everywhere. | This is the client's whole model. Staff answer requests for clients who have no account, and add clients at the counter. | [Digittrix 2026](https://digittrix.com/blogs/best-matchmaking-and-matrimony-services-in-india-2026-expert-playbook) |
| The biggest service runs 120+ walk-in outlets that help people register and pay. | Branches are a strength, not a legacy. Every ad and every staff member belongs to a branch; income is shown per branch. | [Matrimony.com profile](https://yespress.io/matrimony-com-limited) |
| Visible "verified" marks, and photos checked by an admin before they appear. | Verified and Featured marks set by staff; every new ad waits for the office. | [Apptunix](https://www.apptunix.com/blog/?p=56742) |
| Fraud on matrimony sites is rising: fake profiles, then requests for money. The Indian home ministry issued an advisory. | A conduct line in every chat, "never send money" on the payment screen, one request per ad, no re-sending after a decline, report buttons, admin can block a member. | [Oneindia on the MHA advisory](https://www.oneindia.com/india/from-match-to-money-trap-how-matrimonial-apps-are-being-misused-by-scammers-7946410.html) |
| In Sri Lanka parents usually start the proposal, and horoscope details matter. | Joining asks "who is getting married?", ads can be posted for a son or daughter, and horoscope fields and filters are kept. | [Poruwa.lk](https://www.poruwa.lk/blog/?p=3830), [Sunday Observer proposals](https://www.sundayobserver.lk/category/marriage-proposals/bridegroom/) |
| Sri Lanka's Personal Data Protection Act: the core rules on processing personal data come into operation on 1 January 2027. Data-subject rights and penalties had no start date as of November 2026. | The site stores phone numbers, addresses, photos, religion and payment slips. Consent is recorded when someone joins and when they post (date kept). The backend must add the rest; see section 4. Have a lawyer confirm what applies to the client. | [Daily FT](https://www.ft.lk/front-page/Data-protection-compliance-regime-takes-effect-on-1-Jan-2027/44-795776), [The Morning](https://www.themorning.lk/articles/PhpuUcbXhyWGjLWrhoGD) |
| Both parties must be 18 or older to register a marriage under the general law. | Nobody under 18 can join, be posted or be imported from Excel. | [Registrar General's Department](https://rgd.gov.lk/web/index.php/en/services/civil-registration/marriage/marriage-registration) |

---

## 2. Done in this build (frontend)

**For a member**
- Join free with four details. Lands on proposals of the other gender.
- Phone, address and protected photo stay locked. A locked photo is a blurred stand-in; the real picture is not on the page.
- Pay by bank slip: upload a photo of the slip, or send it on WhatsApp. Nothing opens until the office approves.
- Send a request. The other side is told and accepts or declines.
- After acceptance: a chat with a message limit each (10 to start with), then share a WhatsApp number by choice.
- Post an ad: declaration to tick, pay the posting fee, the office approves or asks for more details.
- Bell with notices; payments list; ad status with the next step spelled out.

**For the matchmaker (admin)**
- "Today" page: slips to check, ads waiting, requests to answer, reports. Income this month and per branch.
- Approve or reject slips, with a note. Record cash taken at the counter.
- Approve, ask for more details, reject, edit, pause, mark married, verify, feature, delete.
- Answer requests for clients who have no account.
- Married couples for the wedding card, with their own photo.
- Branches and branch staff.
- Excel: bring in a hand-typed sheet (columns matched by meaning, duplicates caught), download the register.
- Settings: every fee, the chat limit, how long an ad runs, bank accounts, WhatsApp number, three switches, home page photos.

**For branch staff**: the same daily screens, limited to their own branch. No settings, Excel, branches or staff.

**For the developers (super admin)**: what the system holds, the role table, the activity log, admins, backup, restore, reset.

**Underneath**
- One role table (`src/lib/policy.ts`) and one action layer (`src/api`). Every button goes through it.
- Three languages throughout. The super admin page alone is English only.
- Checked by an automated journey of 109 steps covering every role, and a layout scan at four widths in three languages.

Features added that were not on the list: branch staff as a separate role, counter payments, the office answering for walk-in clients, the "ask me first" photo setting, one request per ad, the activity log, backup and restore, the report queue, duplicate checks on Excel import.

---

## 3. What is not real yet

This build has no server. Everything is kept in the visitor's own browser.

- A member on one phone cannot see an ad posted from another phone.
- The role checks run in the browser. They show how the rules work; they do not protect anything.
- The demonstration sign-ins and their password are in the code.
- Slips sent on WhatsApp are marked by the member pressing "I have sent it"; the site cannot see WhatsApp.
- Automatic Google Drive sync is designed (section 5) but not running.

Do not put real clients' details into this build on a public address.

---

## 4. Next: the backend (phase 2)

Size: large. This is what makes the site real.

**Shape**
- A database (PostgreSQL), private file storage for photos and slips, and a small API that implements `docs/API.md`.
- Sign-in by mobile number with a one-time code by SMS. People who are not used to computers do not keep passwords.
- The frontend changes in one folder only: each function in `src/api` becomes one HTTP call.

**Security rules the backend must keep**
1. Locked details never leave the server for someone who is not approved. The ad endpoint returns two shapes: public, and unlocked.
2. Private photos sit in private storage. The site hands out a link that expires in minutes, only to an approved viewer. The blurred stand-in is a generic picture, never the real photo blurred.
3. Every endpoint checks the role table in `src/lib/policy.ts`, and branch staff are limited to their branch.
4. Passwords, if kept at all, are stored with a slow hash (argon2 or bcrypt). Sessions in secure, http-only cookies.
5. Limits on sign-in attempts, requests per day and messages.
6. The activity log is append-only.
7. Payment slips are private, and deleted after a set period.
8. Daily backups, encrypted at rest.

**Personal data law**: keep the consent date (already recorded), collect only what is needed, give members a way to see and delete their data, write down who at the client is responsible, and agree a breach procedure. A Sri Lankan lawyer should review the terms, the privacy text and the declaration before launch.

---

## 5. Excel and Google Drive, kept in step (phase 3)

Size: medium. Needs phase 2.

The aim: the office keeps using its sheet, the site keeps its database, and the two never disagree or double up.

**How**
- The register lives as one Google Sheet in the client's Drive. (An .xlsx file in Drive has to be saved as a Google Sheet once; after that it can still be downloaded as Excel at any time.)
- The site's database is the master. The sheet is a live mirror that staff may also type into.
- **Site to sheet**: whenever an ad is approved, edited, paused or marked married, the server writes that one row, found by its ad number.
- **Sheet to site**: a small script in the sheet tells the server when a row changes. The server reads the row with the same reader the import screen uses now.
- **A new row typed in the sheet** has no ad number. The server creates the ad, then writes the new ad number back into the row. From then on the two are tied together.
- **No duplicates**: a row is matched by ad number, then by phone number and gender, then by name and birth date. A doubtful match is not guessed; it goes to a "needs a decision" list in the admin panel.
- **Two people changing the same thing**: the later change wins, field by field, and both are in the activity log. Status and payment columns belong to the site and are locked in the sheet.
- **If the connection fails**: changes wait in a queue and are retried; a nightly job compares everything.

Until then the Excel screen in the admin panel does the same job by hand: bring in, download.

---

## 6. Later (phase 4)

Small to medium pieces, in the order they would help most:

1. SMS or WhatsApp message to the member when a slip is approved or a request arrives.
2. Online card and bank payments beside the slip, so approvals can be automatic.
3. Identity check for the Verified mark (NIC photo seen by staff, never shown to members).
4. Suggested matches each week from the partner preferences already collected.
5. Horoscope porondam matching.
6. An installable phone app from the same code.
7. Printable proposal sheet for the branch counter.

---

## 7. Needed from the client

| Needed | Why |
| --- | --- |
| The Excel sheet as it is used today | To match its exact column headings and test the import on real rows |
| Brand name, logo, domain | The current name is a placeholder |
| Fees: posting, contact, photo; and whether a fee is charged when a marriage is arranged | Starting values in the settings are examples |
| Bank account details and the office WhatsApp number | Shown on the payment screen |
| Branch names, and who works at each | To set up staff sign-ins |
| Should visitors open full ads without joining? Is the caste field wanted? | Two switches in the settings |
| Terms, privacy text and the declaration, reviewed by a lawyer | The current text is a general template |
| The client's own photos for the home page, and couples who agree to be shown | The home page uses free stock photographs of Sri Lankan weddings; the wedding card shows a wedding detail (hands, flowers) until the couple's own photo is uploaded |
