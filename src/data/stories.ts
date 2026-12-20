/**
 * MARRIED COUPLES
 * ---------------
 * The couples shown in the wedding card on the home page.
 *
 * The four below are SAMPLES, marked `sample: true`, and the site labels them
 * as samples. Replace them with real couples who have agreed to be shown,
 * and set `sample: false` for those.
 *
 *   style     which wedding dress the illustrated couple wears:
 *             'kandyan' | 'tamil' | 'muslim' | 'christian'
 *   names     bride first, then groom, in each language
 *   date      wedding date, YYYY-MM-DD
 *   district  a key from src/data/options.ts (for example 'kandy')
 *   photo     optional: '/photos/couple-1.jpg' or a full https:// link.
 *             Only use a photo the couple has given you for this purpose.
 */
import type { Lang } from '../types'
import type { WeddingStyle } from '../components/art'

export interface Story {
  id: string
  sample: boolean
  style: WeddingStyle
  names: Record<Lang, [string, string]>
  date: string
  district: string
  photo?: string
}

export const stories: Story[] = [
  {
    id: 's1',
    sample: true,
    style: 'kandyan',
    names: { en: ['Nimasha', 'Kavindu'], si: ['නිමාෂා', 'කවිඳු'], ta: ['நிமாஷா', 'கவிந்து'] },
    date: '2026-05-15',
    district: 'kandy',
  },
  {
    id: 's2',
    sample: true,
    style: 'tamil',
    names: { en: ['Tharani', 'Arun'], si: ['තාරණී', 'අරුන්'], ta: ['தாரணி', 'அருண்'] },
    date: '2026-08-27',
    district: 'jaffna',
  },
  {
    id: 's3',
    sample: true,
    style: 'muslim',
    names: { en: ['Ayesha', 'Imran'], si: ['අයේෂා', 'ඉම්රාන්'], ta: ['ஆயிஷா', 'இம்ரான்'] },
    date: '2026-09-20',
    district: 'colombo',
  },
  {
    id: 's4',
    sample: true,
    style: 'christian',
    names: { en: ['Shanelle', 'Dilan'], si: ['ෂනෙල්', 'ඩිලාන්'], ta: ['ஷனெல்', 'டிலான்'] },
    date: '2026-11-07',
    district: 'gampaha',
  },
]
