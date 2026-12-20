/**
 * SITE SETTINGS
 * -------------
 * Change the brand name, contact details and packages here.
 * Everything on the site reads from this one file.
 */

export const site = {
  /** Brand name in each language */
  name: {
    en: 'Mangala Page',
    si: 'මංගල පිටුව',
    ta: 'மங்களப் பக்கம்',
  },

  /** Prefix for ad numbers, e.g. MP-1042 */
  idPrefix: 'MP',

  /** Language the site opens in for a first-time visitor: 'si' | 'en' | 'ta' */
  defaultLang: 'si' as const,

  /** Contact details shown on the Contact page and in the footer. Replace with the client's real details. */
  contact: {
    phone: '+94 XX XXX XXXX',
    whatsapp: '',
    email: 'hello@example.com',
    address: { en: 'Colombo, Sri Lanka', si: 'කොළඹ, ශ්‍රී ලංකාව', ta: 'கொழும்பு, இலங்கை' },
    hours: { en: 'Every day, 8.00 am to 8.00 pm', si: 'සෑම දිනකම පෙ.ව. 8.00 සිට ප.ව. 8.00 දක්වා', ta: 'தினமும் மு.ப. 8.00 முதல் பி.ப. 8.00 வரை' },
  },

  /**
   * true  = the footer says this is a demonstration version with sample ads.
   * Set to false once the site runs on a real backend with real members.
   */
  demo: true,

  /**
   * PHOTOS
   * Leave a line empty ('') and the site shows its own drawn artwork there.
   * To use a real photo, either
   *   - put the file in the public/photos folder and write '/photos/hero.jpg', or
   *   - paste a full link, for example a Pexels image address starting https://images.pexels.com/...
   * Tall photos (about 4:5) of a couple work best. Use only photos you have the right to use.
   */
  photos: {
    /** The arch at the top of the home page */
    hero: '',
    /** The arch beside "Made for Sri Lankan families" */
    about: '',
  },

  /** How many ads per page on the search page */
  pageSize: 12,

  /** An ad shows the "New" mark for this many days */
  newForDays: 7,

  /**
   * true  = the Packages page shows a line saying the prices are examples.
   * Set to false once the real prices are entered below.
   */
  placeholderPrices: true,

  /**
   * true  = the Terms and Privacy pages show a line saying the text is a general template.
   * Set to false once the client's own reviewed text is in src/i18n (keys starting terms. and privacy.)
   */
  legalIsTemplate: true,

  /**
   * Packages page. Prices are PLACEHOLDERS, so set the client's real prices before going live.
   * price: number in rupees (0 = free)
   */
  plans: [
    {
      id: 'basic',
      price: 0,
      days: 30,
      highlight: false,
      name: { en: 'Basic', si: 'මූලික', ta: 'அடிப்படை' },
      features: {
        en: ['One ad for 30 days', 'One photo', 'Shown in search results', 'Edit or pause any time'],
        si: ['දින 30ක් සඳහා එක් දැන්වීමක්', 'එක් ඡායාරූපයක්', 'සෙවුම් ප්‍රතිඵලවල පෙන්වයි', 'ඕනෑම වේලාවක සංස්කරණය හෝ නවතා තැබීම'],
        ta: ['30 நாட்களுக்கு ஒரு விளம்பரம்', 'ஒரு புகைப்படம்', 'தேடல் முடிவுகளில் காட்டப்படும்', 'எப்போது வேண்டுமானாலும் திருத்தலாம், இடைநிறுத்தலாம்'],
      },
    },
    {
      id: 'standard',
      price: 1500,
      days: 60,
      highlight: true,
      name: { en: 'Standard', si: 'සම්මත', ta: 'நிலையான' },
      features: {
        en: ['One ad for 60 days', 'Phone number check and Verified mark', 'Shown above Basic ads', 'See who sent an interest'],
        si: ['දින 60ක් සඳහා එක් දැන්වීමක්', 'දුරකථන අංකය පරීක්ෂා කර "තහවුරු කළ" සලකුණ', 'මූලික දැන්වීම්වලට ඉහළින් පෙන්වයි', 'කැමැත්ත දැන්වූ අය බලන්න'],
        ta: ['60 நாட்களுக்கு ஒரு விளம்பரம்', 'தொலைபேசி இலக்கச் சரிபார்ப்பு, "சரிபார்க்கப்பட்டது" குறி', 'அடிப்படை விளம்பரங்களுக்கு மேலே காட்டப்படும்', 'விருப்பம் தெரிவித்தவர்களைப் பார்க்கலாம்'],
      },
    },
    {
      id: 'premium',
      price: 3500,
      days: 90,
      highlight: false,
      name: { en: 'Premium', si: 'විශේෂ', ta: 'சிறப்பு' },
      features: {
        en: ['One ad for 90 days', 'Everything in Standard', 'Featured on the home page', 'Help from our team to write the ad'],
        si: ['දින 90ක් සඳහා එක් දැන්වීමක්', 'සම්මත පැකේජයේ සියල්ල', 'මුල් පිටුවේ විශේෂ දැන්වීමක් ලෙස', 'දැන්වීම ලිවීමට අපේ කණ්ඩායමේ සහාය'],
        ta: ['90 நாட்களுக்கு ஒரு விளம்பரம்', 'நிலையான பொதியில் உள்ள அனைத்தும்', 'முகப்புப் பக்கத்தில் சிறப்பு விளம்பரம்', 'விளம்பரம் எழுத எங்கள் குழுவின் உதவி'],
      },
    },
  ],
}
