import type { Profile, ViewerPrefs } from '../types'
import { EDUCATION_RANK } from '../data/options'
import { ageOf } from './utils'

/**
 * How well an ad fits what the visitor is looking for, 0 to 100.
 * Returns null when the ad is not the kind the visitor is seeking.
 * Only the preferences the visitor has actually set are counted.
 */
export function matchScore(p: Profile, v: ViewerPrefs | null): number | null {
  if (!v || p.gender !== v.seeking) return null
  let total = 30
  let got = 0
  const add = (weight: number, ok: boolean) => {
    total += weight
    if (ok) got += weight
  }

  const age = ageOf(p.dob)
  if (age >= v.ageMin && age <= v.ageMax) got += 30
  else if (age >= v.ageMin - 2 && age <= v.ageMax + 2) got += 15

  if (v.religions.length) add(25, v.religions.includes(p.religion))
  if (v.maritalStatus.length) add(10, v.maritalStatus.includes(p.maritalStatus))
  if (v.minEducation) add(15, EDUCATION_RANK[p.education] >= EDUCATION_RANK[v.minEducation])
  if (v.heightMin) add(10, p.heightCm >= v.heightMin)
  if (v.livingIn) add(10, v.livingIn === 'lk' ? p.country === 'lk' : p.country !== 'lk')
  if (v.districts.length) add(10, v.districts.includes(p.district))

  return Math.round((got / total) * 100)
}
