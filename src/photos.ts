/**
 * PHOTOGRAPHS
 * -----------
 * Every decorative photograph on the site is listed here, in one place. They are free stock
 * photographs of Sri Lankan weddings from Pexels (pexels.com) and are loaded from Pexels' own
 * image address, already cropped to the size each place needs. Credits are in docs/PHOTOS.md.
 *
 * To use your own photographs: put the files in public/photos and write '/photos/name.jpg' in
 * place of a line below. The office can also replace the first-screen photo and the "our
 * promise" photo in Admin > Settings without touching this file.
 *
 * RULES FOR THESE PHOTOGRAPHS
 * They are decoration. The people in them are not members of this site. Never use them as an
 * ad's picture, and never show them as a couple who married through the site.
 */
const px = (id: number, w: number, h: number, ext = 'jpeg') => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.${ext}?auto=compress&cs=tinysrgb&fit=crop&w=${w}&h=${h}`

export const photos = {
  /** Three tall panels across the first screen of the home page */
  hero: [px(9132610, 800, 920), px(18151834, 800, 920), px(16426612, 800, 920)],
  /** One wide photo for the first screen on phones */
  heroPhone: px(18151834, 800, 900),
  /** The photo wall behind the "create a profile" card */
  wall: [
    px(11207445, 440, 560),
    px(12204880, 440, 560, 'png'),
    px(14058916, 440, 560),
    px(9143227, 440, 560),
    px(16426619, 440, 560),
    px(9511858, 440, 560),
    px(19984917, 440, 560),
    px(9143228, 440, 560),
    px(16426613, 440, 560),
    px(6490258, 440, 560),
    px(9812641, 440, 560),
    px(16426617, 440, 560),
  ],
  /** Beside "our promise": a mother dressing the bride */
  promise: px(6490259, 900, 1000),
  /**
   * Wedding-card covers for couples who have no photo of their own yet. These show hands,
   * flowers and a bride seen from behind: nobody can be recognised in them.
   */
  cards: [px(5175687, 600, 750), px(13400840, 600, 750), px(18151839, 600, 750)],
  /** Wide strips across the top of inner pages */
  banner: {
    search: px(9143229, 1600, 440),
    about: px(9812641, 1600, 440),
    help: px(16426619, 1600, 440),
    fees: px(9511858, 1600, 440),
    contact: px(16426613, 1600, 440),
  },
}

/**
 * STAND-INS FOR LOCKED PHOTOS
 * A locked profile picture shows a blur. The blur is never the member's own photo: it is one of
 * these stock portraits, fetched at 24 x 30 pixels (far too small to recognise anyone) and
 * blurred again on the page. The member's real photo is not sent to the browser until the
 * viewer has been approved.
 */
const tiny = (id: number) => px(id, 24, 30)
export const standIns = {
  female: [17312932, 11563688, 9455629, 14001192, 18151835].map(tiny),
  male: [18151829, 9333028, 17216589].map(tiny),
}
