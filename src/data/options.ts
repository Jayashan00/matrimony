import type { Education, Lang } from '../types'

/** A label in the three site languages */
export type L3 = Record<Lang, string>
const l = (en: string, si: string, ta: string): L3 => ({ en, si, ta })

export const OPT = {
  gender: {
    female: l('Bride', 'මනාලිය', 'மணமகள்'),
    male: l('Groom', 'මනාලයා', 'மணமகன்'),
  },
  postedBy: {
    self: l('Self', 'තමා විසින්ම', 'சுயமாக'),
    parents: l('Parents', 'දෙමාපියන්', 'பெற்றோர்'),
    sibling: l('Brother or sister', 'සහෝදරයෙකු හෝ සහෝදරියක', 'உடன்பிறந்தவர்'),
    relative: l('Relative', 'ඥාතියෙකු', 'உறவினர்'),
    friend: l('Friend', 'මිතුරෙකු', 'நண்பர்'),
  },
  maritalStatus: {
    never: l('Never married', 'අවිවාහක', 'திருமணமாகாதவர்'),
    divorced: l('Divorced', 'දික්කසාද වූ', 'விவாகரத்தானவர்'),
    widowed: l('Widowed', 'වැන්දඹු', 'துணையை இழந்தவர்'),
    separated: l('Separated', 'වෙන්ව සිටින', 'பிரிந்து வாழ்பவர்'),
  },
  religion: {
    buddhist: l('Buddhist', 'බෞද්ධ', 'பௌத்தம்'),
    hindu: l('Hindu', 'හින්දු', 'இந்து'),
    islam: l('Islam', 'ඉස්ලාම්', 'இஸ்லாம்'),
    catholic: l('Roman Catholic', 'රෝමානු කතෝලික', 'ரோமன் கத்தோலிக்கம்'),
    christian: l('Christian', 'ක්‍රිස්තියානි', 'கிறிஸ்தவம்'),
    other: l('Other', 'වෙනත්', 'ஏனையவை'),
  },
  ethnicity: {
    sinhalese: l('Sinhalese', 'සිංහල', 'சிங்களவர்'),
    tamil: l('Tamil', 'දෙමළ', 'தமிழர்'),
    moor: l('Muslim', 'මුස්ලිම්', 'முஸ்லிம்'),
    burgher: l('Burgher', 'බර්ගර්', 'பறங்கியர்'),
    malay: l('Malay', 'මැලේ', 'மலாயர்'),
    other: l('Other', 'වෙනත්', 'ஏனையவை'),
  },
  motherTongue: {
    si: l('Sinhala', 'සිංහල', 'சிங்களம்'),
    ta: l('Tamil', 'දෙමළ', 'தமிழ்'),
    en: l('English', 'ඉංග්‍රීසි', 'ஆங்கிலம்'),
  },
  district: {
    colombo: l('Colombo', 'කොළඹ', 'கொழும்பு'),
    gampaha: l('Gampaha', 'ගම්පහ', 'கம்பஹா'),
    kalutara: l('Kalutara', 'කළුතර', 'களுத்துறை'),
    kandy: l('Kandy', 'මහනුවර', 'கண்டி'),
    matale: l('Matale', 'මාතලේ', 'மாத்தளை'),
    nuwaraEliya: l('Nuwara Eliya', 'නුවරඑළිය', 'நுவரெலியா'),
    galle: l('Galle', 'ගාල්ල', 'காலி'),
    matara: l('Matara', 'මාතර', 'மாத்தறை'),
    hambantota: l('Hambantota', 'හම්බන්තොට', 'அம்பாந்தோட்டை'),
    jaffna: l('Jaffna', 'යාපනය', 'யாழ்ப்பாணம்'),
    kilinochchi: l('Kilinochchi', 'කිලිනොච්චිය', 'கிளிநொச்சி'),
    mannar: l('Mannar', 'මන්නාරම', 'மன்னார்'),
    vavuniya: l('Vavuniya', 'වවුනියාව', 'வவுனியா'),
    mullaitivu: l('Mullaitivu', 'මුලතිව්', 'முல்லைத்தீவு'),
    batticaloa: l('Batticaloa', 'මඩකලපුව', 'மட்டக்களப்பு'),
    ampara: l('Ampara', 'අම්පාර', 'அம்பாறை'),
    trincomalee: l('Trincomalee', 'ත්‍රිකුණාමලය', 'திருகோணமலை'),
    kurunegala: l('Kurunegala', 'කුරුණෑගල', 'குருநாகல்'),
    puttalam: l('Puttalam', 'පුත්තලම', 'புத்தளம்'),
    anuradhapura: l('Anuradhapura', 'අනුරාධපුරය', 'அநுராதபுரம்'),
    polonnaruwa: l('Polonnaruwa', 'පොළොන්නරුව', 'பொலன்னறுவை'),
    badulla: l('Badulla', 'බදුල්ල', 'பதுளை'),
    monaragala: l('Monaragala', 'මොණරාගල', 'மொனராகலை'),
    ratnapura: l('Ratnapura', 'රත්නපුර', 'இரத்தினபுரி'),
    kegalle: l('Kegalle', 'කෑගල්ල', 'கேகாலை'),
  },
  country: {
    lk: l('Sri Lanka', 'ශ්‍රී ලංකාව', 'இலங்கை'),
    au: l('Australia', 'ඕස්ට්‍රේලියාව', 'அவுஸ்திரேலியா'),
    uk: l('United Kingdom', 'එක්සත් රාජධානිය', 'ஐக்கிய இராச்சியம்'),
    ca: l('Canada', 'කැනඩාව', 'கனடா'),
    us: l('United States', 'ඇමෙරිකා එක්සත් ජනපදය', 'ஐக்கிய அமெரிக்கா'),
    nz: l('New Zealand', 'නවසීලන්තය', 'நியூசிலாந்து'),
    ae: l('United Arab Emirates', 'එක්සත් අරාබි එමීර් රාජ්‍යය', 'ஐக்கிய அரபு அமீரகம்'),
    qa: l('Qatar', 'කටාර්', 'கத்தார்'),
    it: l('Italy', 'ඉතාලිය', 'இத்தாலி'),
    de: l('Germany', 'ජර්මනිය', 'ஜெர்மனி'),
    jp: l('Japan', 'ජපානය', 'ஜப்பான்'),
    kr: l('South Korea', 'දකුණු කොරියාව', 'தென் கொரியா'),
    sg: l('Singapore', 'සිංගප්පූරුව', 'சிங்கப்பூர்'),
    other: l('Another country', 'වෙනත් රටක්', 'வேறு நாடு'),
  },
  education: {
    ol: l('G.C.E. O/L', 'අ.පො.ස. සා/පෙළ', 'க.பொ.த. சா/த'),
    al: l('G.C.E. A/L', 'අ.පො.ස. උ/පෙළ', 'க.பொ.த. உ/த'),
    diploma: l('Diploma', 'ඩිප්ලෝමාව', 'டிப்ளோமா'),
    bachelor: l("Bachelor's degree", 'උපාධිය', 'இளமாணிப் பட்டம்'),
    professional: l('Professional qualification', 'වෘත්තීය සුදුසුකම්', 'தொழில்சார் தகைமை'),
    master: l("Master's degree", 'පශ්චාත් උපාධිය', 'முதுமாணிப் பட்டம்'),
    phd: l('Doctorate (PhD)', 'ආචාර්ය උපාධිය', 'கலாநிதிப் பட்டம்'),
  },
  profession: {
    softwareEngineer: l('Software engineer', 'මෘදුකාංග ඉංජිනේරු', 'மென்பொருள் பொறியியலாளர்'),
    engineer: l('Engineer', 'ඉංජිනේරු', 'பொறியியலாளர்'),
    doctor: l('Doctor', 'වෛද්‍ය', 'மருத்துவர்'),
    teacher: l('Teacher', 'ගුරු', 'ஆசிரியர்'),
    lecturer: l('Lecturer', 'කථිකාචාර්ය', 'விரிவுரையாளர்'),
    accountant: l('Accountant', 'ගණකාධිකාරී', 'கணக்காளர்'),
    banker: l('Bank officer', 'බැංකු නිලධාරී', 'வங்கி உத்தியோகத்தர்'),
    lawyer: l('Lawyer', 'නීතිඥ', 'சட்டத்தரணி'),
    nurse: l('Nursing officer', 'හෙද නිලධාරී', 'தாதிய உத்தியோகத்தர்'),
    business: l('Business owner', 'ව්‍යාපාරික', 'வணிகர்'),
    government: l('Government officer', 'රජයේ නිලධාරී', 'அரச உத்தியோகத்தர்'),
    manager: l('Manager', 'කළමනාකරු', 'முகாமையாளர்'),
    executive: l('Executive', 'විධායක නිලධාරී', 'நிறைவேற்று உத்தியோகத்தர்'),
    architect: l('Architect', 'ගෘහ නිර්මාණ ශිල්පී', 'கட்டிடக் கலைஞர்'),
    qs: l('Quantity surveyor', 'ප්‍රමාණ සමීක්ෂක', 'கணிய அளவையாளர்'),
    pharmacist: l('Pharmacist', 'ඖෂධවේදී', 'மருந்தாளர்'),
    forces: l('Armed forces or police', 'ත්‍රිවිධ හමුදා හෝ පොලිස්', 'முப்படை அல்லது பொலிஸ்'),
    designer: l('Designer', 'නිර්මාණ ශිල්පී', 'வடிவமைப்பாளர்'),
    marketing: l('Marketing officer', 'අලෙවි නිලධාරී', 'சந்தைப்படுத்தல் உத்தியோகத்தர்'),
    technician: l('Technician', 'කාර්මික ශිල්පී', 'தொழில்நுட்பவியலாளர்'),
    farmer: l('Farmer or planter', 'ගොවි හෝ වැවිලිකරු', 'விவசாயி'),
    student: l('Student', 'ශිෂ්‍ය', 'மாணவர்'),
    homemaker: l('Homemaker', 'ගෘහණිය', 'இல்லத்தரசி'),
    retired: l('Retired', 'විශ්‍රාමික', 'ஓய்வுபெற்றவர்'),
    notWorking: l('Not working now', 'දැනට රැකියාවක් නොකරයි', 'தற்போது தொழில் இல்லை'),
    other: l('Other', 'වෙනත්', 'ஏனையவை'),
  },
  habit: {
    no: l('No', 'නැත', 'இல்லை'),
    occasionally: l('Occasionally', 'ඉඳහිට', 'எப்போதாவது'),
    yes: l('Yes', 'ඔව්', 'ஆம்'),
  },
  diet: {
    veg: l('Vegetarian', 'නිර්මාංශ', 'சைவம்'),
    nonveg: l('Non-vegetarian', 'නිර්මාංශ නොවේ', 'அசைவம்'),
  },
  lagna: {
    mesha: l('Mesha (Aries)', 'මේෂ', 'மேஷம்'),
    vrishabha: l('Vrishabha (Taurus)', 'වෘෂභ', 'ரிஷபம்'),
    mithuna: l('Mithuna (Gemini)', 'මිථුන', 'மிதுனம்'),
    kataka: l('Kataka (Cancer)', 'කටක', 'கடகம்'),
    sinha: l('Sinha (Leo)', 'සිංහ', 'சிம்மம்'),
    kanya: l('Kanya (Virgo)', 'කන්‍යා', 'கன்னி'),
    thula: l('Thula (Libra)', 'තුලා', 'துலாம்'),
    vrischika: l('Vrischika (Scorpio)', 'වෘශ්චික', 'விருச்சிகம்'),
    dhanu: l('Dhanu (Sagittarius)', 'ධනු', 'தனுசு'),
    makara: l('Makara (Capricorn)', 'මකර', 'மகரம்'),
    kumbha: l('Kumbha (Aquarius)', 'කුම්භ', 'கும்பம்'),
    meena: l('Meena (Pisces)', 'මීන', 'மீனம்'),
  },
  nakath: {
    aswida: l('Ashwini', 'අස්විද', 'அசுவினி'),
    berana: l('Bharani', 'බෙරණ', 'பரணி'),
    kethi: l('Krittika', 'කැති', 'கார்த்திகை'),
    rehena: l('Rohini', 'රෙහෙණ', 'ரோகிணி'),
    muwasirasa: l('Mrigashira', 'මුවසිරස', 'மிருகசீரிடம்'),
    ada: l('Ardra', 'අද', 'திருவாதிரை'),
    punawasa: l('Punarvasu', 'පුනාවස', 'புனர்பூசம்'),
    pusha: l('Pushya', 'පුෂ', 'பூசம்'),
    asliya: l('Ashlesha', 'අස්ලිය', 'ஆயில்யம்'),
    maa: l('Magha', 'මා', 'மகம்'),
    puwapal: l('Purva Phalguni', 'පුවපල්', 'பூரம்'),
    uthrapal: l('Uttara Phalguni', 'උත්‍රපල්', 'உத்திரம்'),
    hatha: l('Hasta', 'හත', 'அஸ்தம்'),
    sitha: l('Chitra', 'සිත', 'சித்திரை'),
    saa: l('Swati', 'සා', 'சுவாதி'),
    visa: l('Vishakha', 'විසා', 'விசாகம்'),
    anura: l('Anuradha', 'අනුර', 'அனுஷம்'),
    deta: l('Jyeshtha', 'දෙට', 'கேட்டை'),
    mula: l('Mula', 'මුල', 'மூலம்'),
    puwasala: l('Purva Ashadha', 'පුවසල', 'பூராடம்'),
    uthrasala: l('Uttara Ashadha', 'උත්‍රසල', 'உத்திராடம்'),
    suwana: l('Shravana', 'සුවණ', 'திருவோணம்'),
    denata: l('Dhanishta', 'දෙනට', 'அவிட்டம்'),
    siyawasa: l('Shatabhisha', 'සියාවස', 'சதயம்'),
    puwaputupa: l('Purva Bhadrapada', 'පුවපුටුප', 'பூரட்டாதி'),
    uthraputupa: l('Uttara Bhadrapada', 'උත්‍රපුටුප', 'உத்திரட்டாதி'),
    revathi: l('Revati', 'රේවතී', 'ரேவதி'),
  },
  gana: {
    deva: l('Deva', 'දේව', 'தேவ கணம்'),
    manushya: l('Manushya', 'මනුෂ්‍ය', 'மனுஷ கணம்'),
    rakshasa: l('Rakshasa', 'රාක්ෂ', 'ராட்சச கணம்'),
  },
  ynu: {
    no: l('No', 'නැත', 'இல்லை'),
    yes: l('Yes', 'ඇත', 'உண்டு'),
    unknown: l('Not sure', 'නොදනී', 'தெரியாது'),
  },
} as const

export type OptGroup = keyof typeof OPT

export const keysOf = <G extends OptGroup>(group: G) => Object.keys(OPT[group]) as (keyof (typeof OPT)[G] & string)[]

/** Translate an option key. Unknown keys (free text typed by a user) are returned as they are. */
export function optLabel(group: OptGroup, key: string | undefined, lang: Lang): string {
  if (!key) return ''
  const g = OPT[group] as Record<string, L3>
  return g[key]?.[lang] ?? key
}

export const EDUCATION_RANK: Record<Education, number> = {
  ol: 1,
  al: 2,
  diploma: 3,
  bachelor: 4,
  professional: 4,
  master: 5,
  phd: 6,
}

export const AGE_MIN = 18
export const AGE_MAX = 65
export const HEIGHT_MIN = 137
export const HEIGHT_MAX = 198

/** Most-used districts first when a short list is shown */
export const POPULAR_DISTRICTS = ['colombo', 'gampaha', 'kandy', 'kurunegala', 'galle', 'jaffna', 'matara', 'batticaloa']
