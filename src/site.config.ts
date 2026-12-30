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
   * The matchmaker uploads the two home page photos in Admin > Settings; nothing needs to be typed here.
   * These two lines only set what a fresh install starts with: leave them empty (''), or write
   * '/photos/hero.jpg' for a file in public/photos, or a full https link.
   * Tall photos (about 4:5) work best. Use only photos you have the right to use.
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
   * true  = the Fees page and payment screens say the amounts and bank details are examples.
   * Set to false once the matchmaker has entered the real amounts and bank account in Admin > Settings.
   */
  placeholderPrices: true,

  /**
   * true  = the Terms and Privacy pages and the posting declaration show a line saying the text is a general template.
   * Set to false once the client's own reviewed text is in src/i18n (keys starting terms., privacy. and agree.)
   */
  legalIsTemplate: true,

  /**
   * STARTING VALUES for Admin > Settings and Admin > Branches.
   * The matchmaker changes all of these from the admin panel; edit here only to change what a fresh install starts with.
   * Amounts are in rupees and are EXAMPLES.
   */
  defaults: {
    fees: { post: 2500, contact: 500, photo: 300, success: 0 },
    adDays: 90,
    chatLimit: 10,
    bankAccounts: [{ id: 'bank1', bank: 'Sample Bank', branch: 'Colombo', name: 'ACCOUNT HOLDER NAME', number: '0000 0000 0000' }],
    branches: [
      { id: 'br-ho', name: 'Head office', code: 'HO', district: 'colombo', phone: '', active: true },
      { id: 'br-kdy', name: 'Kandy branch', code: 'KDY', district: 'kandy', phone: '', active: true },
      { id: 'br-jaf', name: 'Jaffna branch', code: 'JAF', district: 'jaffna', phone: '', active: true },
    ],
  },

  /**
   * DEMONSTRATION SIGN-INS (only while demo is true)
   * The sign-in page lists these so the client can try every role. They all use this password.
   * A real backend replaces them; never use them on a live site.
   */
  demoPassword: 'demo1234',
}
