/**
 * SAMPLE ADS
 * ----------
 * These ads are generated in the browser so the site has something to show before a backend exists.
 * They are not real people. Phone numbers are masked on purpose.
 * When the backend is ready, replace `getSampleProfiles()` with an API call (see README).
 */
import type { Education, Ethnicity, Gender, Lang, MaritalStatus, PostedBy, Profile, Religion } from '../types'
import { site } from '../site.config'
import { EDUCATION_RANK, keysOf, type L3 } from './options'

const SAMPLE_COUNT = 72
const SAMPLE_SEED = 824

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const NAMES = {
  sinhala: {
    female: ['Nimali', 'Sanduni', 'Tharushi', 'Dilini', 'Hasini', 'Kavindi', 'Ishara', 'Sachini', 'Nadeesha', 'Chathurika', 'Madhavi', 'Piumi', 'Hiruni', 'Sewwandi'],
    male: ['Kasun', 'Nuwan', 'Tharindu', 'Chamara', 'Dinesh', 'Sahan', 'Lahiru', 'Ravindu', 'Isuru', 'Malith', 'Supun', 'Janith', 'Pasindu', 'Asanka'],
  },
  tamil: {
    female: ['Priya', 'Kavitha', 'Tharani', 'Abirami', 'Nithya', 'Yalini', 'Sharmila', 'Dharshika', 'Mathusha', 'Keerthana'],
    male: ['Arun', 'Karthik', 'Pradeep', 'Vithushan', 'Sanjeevan', 'Kajan', 'Niroshan', 'Thanujan', 'Sutharsan', 'Gowtham'],
  },
  muslim: {
    female: ['Fathima', 'Ayesha', 'Shifna', 'Rizna', 'Hafsa', 'Zainab', 'Nusrath', 'Shazna'],
    male: ['Rizwan', 'Imran', 'Fazil', 'Ashfaq', 'Nusky', 'Irfan', 'Shakir', 'Azhar'],
  },
  burgher: {
    female: ['Shanelle', 'Andrea', 'Natasha', 'Rochelle'],
    male: ['Jason', 'Ryan', 'Dillon', 'Kevin'],
  },
}

const DIST = {
  sinhala: ['colombo', 'colombo', 'gampaha', 'gampaha', 'kandy', 'kandy', 'kurunegala', 'galle', 'matara', 'kalutara', 'ratnapura', 'anuradhapura', 'kegalle', 'badulla', 'hambantota', 'matale', 'polonnaruwa', 'monaragala', 'puttalam'],
  tamil: ['jaffna', 'jaffna', 'jaffna', 'colombo', 'colombo', 'batticaloa', 'trincomalee', 'vavuniya', 'nuwaraEliya', 'kilinochchi', 'mannar', 'kandy', 'mullaitivu', 'badulla'],
  muslim: ['colombo', 'colombo', 'kandy', 'ampara', 'batticaloa', 'puttalam', 'galle', 'trincomalee', 'kurunegala', 'gampaha'],
  coastal: ['colombo', 'gampaha', 'gampaha', 'puttalam', 'kalutara', 'kandy'],
}

interface Community {
  w: number
  religion: Religion
  ethnicity: Ethnicity
  tongue: Lang
  names: keyof typeof NAMES
  districts: keyof typeof DIST
}

const COMMUNITIES: Community[] = [
  { w: 46, religion: 'buddhist', ethnicity: 'sinhalese', tongue: 'si', names: 'sinhala', districts: 'sinhala' },
  { w: 18, religion: 'hindu', ethnicity: 'tamil', tongue: 'ta', names: 'tamil', districts: 'tamil' },
  { w: 12, religion: 'islam', ethnicity: 'moor', tongue: 'ta', names: 'muslim', districts: 'muslim' },
  { w: 8, religion: 'catholic', ethnicity: 'sinhalese', tongue: 'si', names: 'sinhala', districts: 'coastal' },
  { w: 5, religion: 'christian', ethnicity: 'tamil', tongue: 'ta', names: 'tamil', districts: 'tamil' },
  { w: 4, religion: 'catholic', ethnicity: 'tamil', tongue: 'ta', names: 'tamil', districts: 'tamil' },
  { w: 4, religion: 'christian', ethnicity: 'burgher', tongue: 'en', names: 'burgher', districts: 'coastal' },
  { w: 3, religion: 'islam', ethnicity: 'malay', tongue: 'en', names: 'muslim', districts: 'muslim' },
]

const JOBS: [string, Education[], number][] = [
  ['softwareEngineer', ['bachelor', 'master'], 12],
  ['engineer', ['bachelor', 'master'], 9],
  ['doctor', ['bachelor', 'master'], 7],
  ['teacher', ['diploma', 'bachelor', 'master'], 10],
  ['lecturer', ['master', 'phd'], 3],
  ['accountant', ['professional', 'bachelor'], 8],
  ['banker', ['al', 'diploma', 'bachelor'], 7],
  ['lawyer', ['bachelor', 'professional'], 3],
  ['nurse', ['diploma', 'bachelor'], 5],
  ['business', ['al', 'diploma', 'bachelor'], 6],
  ['government', ['al', 'diploma', 'bachelor'], 7],
  ['manager', ['bachelor', 'master'], 5],
  ['executive', ['diploma', 'bachelor'], 6],
  ['architect', ['bachelor'], 2],
  ['qs', ['diploma', 'bachelor'], 3],
  ['pharmacist', ['diploma', 'bachelor'], 2],
  ['forces', ['al', 'diploma'], 3],
  ['designer', ['diploma', 'bachelor'], 3],
  ['marketing', ['diploma', 'bachelor'], 4],
  ['technician', ['ol', 'al', 'diploma'], 3],
]

const ABROAD = ['au', 'au', 'uk', 'uk', 'ca', 'ca', 'ae', 'qa', 'it', 'jp', 'us', 'nz', 'kr', 'de', 'sg']

/** "About" paragraphs for sample ads, in all three languages. Index = Profile.aboutTemplate */
export const ABOUT: Record<'family_female' | 'family_male' | 'self_female' | 'self_male', L3[]> = {
  family_female: [
    {
      en: 'Our daughter is kind, well-mannered and close to her family. She studied at a leading school and is doing well in her career. She enjoys cooking, reading and travelling with family.',
      si: 'අපගේ දියණිය කරුණාවන්ත, ගුණගරුක, පවුලට ළැදි අයෙකි. ප්‍රමුඛ පාසලක අධ්‍යාපනය ලැබූ ඇය සිය වෘත්තීය ජීවිතයේ සාර්ථකව කටයුතු කරයි. ඉවුම් පිහුම්, පොත් කියවීම සහ පවුලේ අය සමඟ සංචාරය කිරීම ඇයගේ ප්‍රියතම දේවල් ය.',
      ta: 'எங்கள் மகள் அன்பானவள், நற்பண்புள்ளவள், குடும்பத்தின் மீது மிகுந்த பாசம் கொண்டவள். முன்னணிப் பாடசாலையில் கல்வி கற்ற அவள் தனது தொழிலில் சிறப்பாகச் செயற்படுகிறாள். சமையல், வாசிப்பு, குடும்பத்துடன் பயணம் செய்வது அவளுக்குப் பிடித்தவை.',
    },
    {
      en: 'She is a calm, simple and religious girl who values our traditions. She manages her work and home responsibilities well. Our family is respectable and well settled.',
      si: 'ඇය සන්සුන්, චාම්, ආගමට ළැදි, අපේ සිරිත් විරිත් අගය කරන දියණියකි. රැකියාවේ මෙන්ම නිවසේ වගකීම් ද හොඳින් ඉටු කරයි. අපේ පවුල ගෞරවනීය, ස්ථාවර පවුලකි.',
      ta: 'அவள் அமைதியான, எளிமையான, சமயப்பற்றுள்ள, எமது மரபுகளை மதிக்கும் பெண். தொழிலையும் வீட்டுப் பொறுப்புகளையும் நன்றாகக் கவனித்துக்கொள்கிறாள். எங்கள் குடும்பம் கௌரவமான, நிலையான குடும்பம்.',
    },
    {
      en: 'A cheerful, educated daughter with a pleasant character. She is fluent in English and has a steady job. She gets on well with everyone at home.',
      si: 'ප්‍රසන්න, උගත්, ප්‍රියමනාප ගතිගුණ ඇති දියණියකි. ඉංග්‍රීසි භාෂාව චතුර ලෙස හසුරුවන ඇයට ස්ථිර රැකියාවක් ඇත. නිවසේ සැමට ආදරයෙන් සලකන්නී ය.',
      ta: 'மகிழ்ச்சியான, கல்வியறிவுள்ள, இனிய குணமுள்ள மகள். ஆங்கிலத்தில் சரளமாகப் பேசக்கூடிய அவளுக்கு நிரந்தரத் தொழில் உண்டு. வீட்டில் அனைவருடனும் அன்பாகப் பழகுபவள்.',
    },
  ],
  family_male: [
    {
      en: 'Our son is a responsible, hard-working young man with no bad habits. He owns a house and a vehicle and is well established in his career. He respects elders and is close to his family.',
      si: 'අපගේ පුතා වගකීම් දරන, වෙහෙස මහන්සි වී වැඩ කරන, දුසිරිත්වලින් තොර තරුණයෙකි. තමාගේම නිවසක් සහ වාහනයක් ඇති ඔහු රැකියාවේ ස්ථාවරව සිටී. වැඩිහිටියන්ට ගරු කරන, පවුලට ළැදි අයෙකි.',
      ta: 'எங்கள் மகன் பொறுப்புள்ள, கடின உழைப்பாளி, தீய பழக்கங்கள் இல்லாத இளைஞன். சொந்த வீடும் வாகனமும் உண்டு; தொழிலில் நிலைபெற்றுள்ளான். பெரியோரை மதிப்பவன், குடும்பப் பாசம் மிக்கவன்.',
    },
    {
      en: 'He is a calm, educated son who neither drinks nor smokes. He has a permanent job with a good income. We are a respectable, close family.',
      si: 'ඔහු සන්සුන්, උගත්, මත්පැන් සහ දුම්පානයෙන් තොර පුතෙකි. හොඳ ආදායමක් සහිත ස්ථිර රැකියාවක නිරතව සිටී. අපි ගෞරවනීය, එකමුතු පවුලකි.',
      ta: 'அவன் அமைதியான, கல்வியறிவுள்ள, மது மற்றும் புகைப்பழக்கம் இல்லாத மகன். நல்ல வருமானத்துடன் நிரந்தரத் தொழிலில் உள்ளான். நாங்கள் கௌரவமான, ஒற்றுமையான குடும்பம்.',
    },
    {
      en: 'A kind and friendly son who is doing well in his profession. He likes cricket, travel and community service. He hopes to settle down and start a family soon.',
      si: 'කරුණාවන්ත, මිත්‍රශීලී පුතෙකි. සිය වෘත්තියේ සාර්ථකව කටයුතු කරයි. ක්‍රිකට්, සංචාරය සහ සමාජ සේවා කටයුතුවලට කැමැත්තක් දක්වයි. ඉක්මනින් විවාහ වී පවුල් ජීවිතයක් ආරම්භ කිරීමට බලාපොරොත්තු වෙයි.',
      ta: 'அன்பான, நட்புறவு மிக்க மகன். தனது தொழிலில் சிறப்பாகச் செயற்படுகிறான். கிரிக்கெட், பயணம், சமூக சேவை ஆகியவற்றில் ஆர்வம் உண்டு. விரைவில் திருமணம் செய்து குடும்ப வாழ்க்கையைத் தொடங்க விரும்புகிறான்.',
    },
  ],
  self_female: [
    {
      en: 'I am a simple, family-minded person who enjoys my work. I like music, cooking and short trips. I am looking for an honest and caring partner to build a peaceful life together.',
      si: 'මම චාම්, පවුලට ළැදි, මගේ රැකියාවට කැමති කෙනෙක්. සංගීතයට, ඉවුම් පිහුම්වලට සහ කෙටි සංචාරවලට කැමතියි. සාමකාමී ජීවිතයක් එකට ගොඩනගා ගැනීමට අවංක, රැකවරණය දෙන සහකරුවෙකු සොයමි.',
      ta: 'நான் எளிமையான, குடும்பப் பற்றுள்ள, என் தொழிலை விரும்பிச் செய்பவள். இசை, சமையல், சிறு பயணங்கள் எனக்குப் பிடிக்கும். அமைதியான வாழ்க்கையை ஒன்றாக அமைத்துக்கொள்ள நேர்மையான, அக்கறையுள்ள துணையைத் தேடுகிறேன்.',
    },
    {
      en: 'I value honesty, respect and a good sense of humour. My career matters to me and so does my family. I would like to meet someone educated, kind and ready for marriage.',
      si: 'අවංකකම, ගෞරවය සහ හාස්‍ය රසය මම අගය කරමි. මගේ වෘත්තිය මෙන්ම පවුල ද මට වැදගත් ය. උගත්, කරුණාවන්ත, විවාහයට සූදානම් කෙනෙකු හමුවීමට කැමැත්තෙමි.',
      ta: 'நேர்மை, மரியாதை, நகைச்சுவை உணர்வு ஆகியவற்றை நான் மதிக்கிறேன். என் தொழிலும் என் குடும்பமும் எனக்கு முக்கியம். கல்வியறிவுள்ள, அன்பான, திருமணத்துக்குத் தயாரான ஒருவரைச் சந்திக்க விரும்புகிறேன்.',
    },
    {
      en: 'I am independent and close to my parents. I enjoy reading, yoga and volunteering. I hope to find a partner who is understanding and shares similar values.',
      si: 'මම ස්වාධීන, දෙමාපියන්ට ළැදි කෙනෙක්. පොත් කියවීමට, යෝග අභ්‍යාසවලට සහ ස්වේච්ඡා සේවයට කැමතියි. අවබෝධයෙන් කටයුතු කරන, සමාන වටිනාකම් ඇති සහකරුවෙකු සොයා ගැනීමට බලාපොරොත්තු වෙමි.',
      ta: 'நான் சுதந்திரமானவள், பெற்றோர் மீது பாசம் கொண்டவள். வாசிப்பு, யோகா, தன்னார்வச் சேவை எனக்குப் பிடிக்கும். புரிந்துணர்வுள்ள, ஒத்த விழுமியங்களைக் கொண்ட துணையைக் கண்டடைய விரும்புகிறேன்.',
    },
  ],
  self_male: [
    {
      en: 'I am a calm, hard-working person with a steady job. I enjoy cricket, travel and spending time with family. I am looking for a kind, understanding partner to share life with.',
      si: 'මම සන්සුන්, වෙහෙස මහන්සි වී වැඩ කරන, ස්ථිර රැකියාවක් ඇති කෙනෙක්. ක්‍රිකට්, සංචාරය සහ පවුලේ අය සමඟ කාලය ගත කිරීමට කැමතියි. ජීවිතය බෙදා හදා ගැනීමට කරුණාවන්ත, අවබෝධයෙන් යුතු සහකාරියක් සොයමි.',
      ta: 'நான் அமைதியான, கடின உழைப்பாளி; நிரந்தரத் தொழில் உண்டு. கிரிக்கெட், பயணம், குடும்பத்துடன் நேரம் செலவிடுவது எனக்குப் பிடிக்கும். வாழ்க்கையைப் பகிர்ந்துகொள்ள அன்பான, புரிந்துணர்வுள்ள துணைவியைத் தேடுகிறேன்.',
    },
    {
      en: 'I am simple, honest and family-oriented. I have my own house and a stable career. I would like a partner who is educated and willing to build a home together.',
      si: 'මම චාම්, අවංක, පවුලට ළැදි කෙනෙක්. මට තමාගේම නිවසක් සහ ස්ථාවර වෘත්තියක් ඇත. උගත්, එකට නිවහනක් ගොඩනගා ගැනීමට කැමති සහකාරියක් සොයමි.',
      ta: 'நான் எளிமையான, நேர்மையான, குடும்பப் பற்றுள்ளவன். சொந்த வீடும் நிலையான தொழிலும் உண்டு. கல்வியறிவுள்ள, ஒன்றாக இல்லறம் அமைக்க விரும்பும் துணைவியைத் தேடுகிறேன்.',
    },
    {
      en: 'Friends describe me as dependable and easy to talk to. I like music, hiking and cooking on weekends. Looking for someone honest who values family and mutual respect.',
      si: 'විශ්වාසවන්ත, කතාබහට පහසු කෙනෙකු ලෙස මිතුරන් මා හඳුන්වයි. සංගීතයට, කඳු නැගීමට සහ සති අන්තයේ ඉවීමට කැමතියි. පවුල සහ අන්‍යෝන්‍ය ගෞරවය අගය කරන අවංක කෙනෙකු සොයමි.',
      ta: 'நம்பகமானவன், எளிதில் பழகக்கூடியவன் என்று நண்பர்கள் கூறுவார்கள். இசை, மலையேற்றம், வார இறுதியில் சமைப்பது எனக்குப் பிடிக்கும். குடும்பத்தையும் பரஸ்பர மரியாதையையும் மதிக்கும் நேர்மையான ஒருவரைத் தேடுகிறேன்.',
    },
  ],
}

/** Partner expectation notes for sample ads. Index = PartnerPrefs.notesTemplate */
export const PARTNER_NOTES: L3[] = [
  {
    en: 'An educated, employed partner of good character from a respectable family.',
    si: 'ගෞරවනීය පවුලක, උගත්, රැකියාවක නියුතු, යහපත් ගතිගුණ ඇති අයෙකු.',
    ta: 'கௌரவமான குடும்பத்தைச் சேர்ந்த, கல்வியறிவுள்ள, தொழில் புரியும், நற்குணமுள்ள ஒருவர்.',
  },
  {
    en: 'A kind, honest person free of bad habits. Those living abroad are also considered.',
    si: 'දුසිරිත්වලින් තොර, කරුණාවන්ත, අවංක අයෙකු. විදේශගතව සිටින අය ද සලකා බැලේ.',
    ta: 'தீய பழக்கங்கள் இல்லாத, அன்பான, நேர்மையான ஒருவர். வெளிநாட்டில் வசிப்பவர்களும் பரிசீலிக்கப்படுவர்.',
  },
  {
    en: 'Someone with similar values, a steady job and a caring nature.',
    si: 'සමාන වටිනාකම් ඇති, ස්ථිර රැකියාවක් ඇති, රැකවරණය දෙන ගතිගුණ ඇති අයෙකු.',
    ta: 'ஒத்த விழுமியங்களும் நிரந்தரத் தொழிலும் அக்கறையான குணமும் கொண்ட ஒருவர்.',
  },
]

export function aboutKey(p: Pick<Profile, 'postedBy' | 'gender'>) {
  return `${p.postedBy === 'self' ? 'self' : 'family'}_${p.gender}` as keyof typeof ABOUT
}

let cache: Profile[] | null = null

export function getSampleProfiles(): Profile[] {
  if (!cache) cache = buildSampleProfiles(SAMPLE_SEED)
  return cache
}

/** Same seed, same ads: the sample set does not change between visits. */
export function buildSampleProfiles(seed: number): Profile[] {
  const rnd = mulberry32(seed)
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rnd() * arr.length)]
  const chance = (p: number) => rnd() < p
  const int = (min: number, max: number) => min + Math.floor(rnd() * (max - min + 1))
  const weighted = <T extends { w: number }>(arr: T[]): T => {
    const total = arr.reduce((s, a) => s + a.w, 0)
    let r = rnd() * total
    for (const a of arr) {
      r -= a.w
      if (r <= 0) return a
    }
    return arr[arr.length - 1]
  }

  const today = new Date()
  today.setHours(9, 0, 0, 0)
  const DAY = 86400000
  const lagnas = keysOf('lagna')
  const nakaths = keysOf('nakath')
  const jobs = JOBS.map(([key, edu, w]) => ({ key, edu, w }))
  const list: Profile[] = []

  for (let i = 0; i < SAMPLE_COUNT; i++) {
    const gender: Gender = (i + (chance(0.25) ? 1 : 0)) % 2 === 0 ? 'female' : 'male'
    const c = weighted(COMMUNITIES)
    const age = gender === 'female' ? int(22, 30) + (chance(0.25) ? int(0, 6) : 0) : int(25, 34) + (chance(0.25) ? int(0, 7) : 0)
    const dob = new Date(today.getTime() - (age * 365.25 + int(5, 350)) * DAY)
    const created = new Date(today.getTime() - (i * 15 + int(0, 9)) * 3600000)
    const job = weighted(jobs)
    const education = pick(job.edu)
    const abroad = chance(0.22)
    const postedBy: PostedBy = weighted<{ w: number; v: PostedBy }>([
      { w: 55, v: 'parents' },
      { w: 30, v: 'self' },
      { w: 10, v: 'sibling' },
      { w: 5, v: 'relative' },
    ]).v
    const maritalStatus: MaritalStatus =
      age < 28
        ? 'never'
        : weighted<{ w: number; v: MaritalStatus }>([
            { w: 84, v: 'never' },
            { w: 11, v: 'divorced' },
            { w: 4, v: 'widowed' },
            { w: 1, v: 'separated' },
          ]).v
    const usesHoroscope = c.religion === 'buddhist' || c.religion === 'hindu'
    const aboutTemplate = int(0, 2)
    let drinking: Profile['drinking'] = gender === 'male' && chance(0.28) ? 'occasionally' : 'no'
    if (gender === 'male' && postedBy !== 'self' && aboutTemplate < 2) drinking = 'no'
    const diet: Profile['diet'] = (c.religion === 'hindu' && chance(0.45)) || (c.religion === 'buddhist' && chance(0.12)) ? 'veg' : 'nonveg'
    const rank = EDUCATION_RANK[education]

    list.push({
      id: `${site.idPrefix}-${1001 + i}`,
      sample: true,
      status: 'active',
      createdAt: created.toISOString(),
      updatedAt: created.toISOString(),
      postedBy,
      gender,
      name: pick(NAMES[c.names][gender]),
      hideName: chance(0.3),
      dob: dob.toISOString().slice(0, 10),
      heightCm: gender === 'female' ? int(148, 168) : int(162, 185),
      maritalStatus,
      religion: c.religion,
      ethnicity: c.ethnicity,
      motherTongue: c.tongue,
      district: pick(DIST[c.districts]),
      country: abroad ? pick(ABROAD) : 'lk',
      education,
      profession: job.key,
      diet,
      drinking,
      smoking: 'no',
      about: '',
      aboutTemplate,
      family: {
        fatherOccupation: pick(['retired', 'retired', 'business', 'government', 'farmer', 'teacher', 'engineer', 'banker', 'forces', 'manager']),
        motherOccupation: pick(['homemaker', 'homemaker', 'homemaker', 'teacher', 'teacher', 'retired', 'nurse', 'government', 'business']),
        brothers: int(0, 2),
        sisters: int(0, 2),
      },
      horoscope: usesHoroscope
        ? {
            lagna: pick(lagnas),
            nakath: pick(nakaths),
            gana: pick(['deva', 'manushya', 'rakshasa'] as const),
            kuja: weighted<{ w: number; v: 'no' | 'yes' | 'unknown' }>([
              { w: 70, v: 'no' },
              { w: 12, v: 'yes' },
              { w: 18, v: 'unknown' },
            ]).v,
            matchRequired: chance(0.75),
          }
        : { matchRequired: false },
      partner: {
        ageMin: gender === 'female' ? age : Math.max(18, age - 8),
        ageMax: gender === 'female' ? Math.min(60, age + 7) : age,
        heightMin: gender === 'female' && chance(0.6) ? 165 : undefined,
        religions: chance(0.8) ? [c.religion] : [],
        minEducation: rank >= 4 ? (chance(0.6) ? 'bachelor' : 'diploma') : 'al',
        maritalStatus: maritalStatus === 'never' ? ['never'] : ['never', 'divorced', 'widowed'],
        livingIn: weighted<{ w: number; v: '' | 'lk' | 'abroad' }>([
          { w: 60, v: '' },
          { w: 30, v: 'lk' },
          { w: 10, v: 'abroad' },
        ]).v,
        notesTemplate: int(0, 2),
      },
      contact: {
        person: '',
        phone: `07X XXX XX${int(10, 99)}`,
      },
      photoPrivacy: chance(0.4) ? 'onRequest' : 'public',
      verified: chance(0.62),
      featured: i % 7 === 3,
    })
  }
  return list
}
