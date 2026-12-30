import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Camera, Check, Pencil, Trash2 } from 'lucide-react'
import type { Education, Ethnicity, Gana, Gender, Habit, Lang, MaritalStatus, PostedBy, ProfileDraft, Religion, YesNoUnknown } from '../types'
import { useT, type TKey } from '../i18n'
import { HEIGHT_MAX, HEIGHT_MIN, keysOf } from '../data/options'
import { api, attempt } from '../api'
import { toast, useCurrentUser, useSettings, useStore } from '../store/useStore'
import { isStaff } from '../lib/policy'
import { ageOf, cn, formatRupees, heightLabel, isEmail, isPhone, range, resizeImage } from '../lib/utils'
import { Field, Segmented } from '../components/ui'
import { CheckGroup, OptSelect, Stepper } from '../components/form'

const STEPS = ['who', 'background', 'work', 'family', 'partner', 'contact', 'review'] as const
type StepKey = (typeof STEPS)[number]
type Errors = Record<string, string>
const ABOUT_MIN = 40

const emptyForm = (contactPerson = ''): ProfileDraft => ({
  postedBy: 'self',
  gender: 'female',
  name: '',
  hideName: false,
  dob: '',
  heightCm: 160,
  maritalStatus: 'never',
  religion: '' as Religion,
  ethnicity: '' as Ethnicity,
  motherTongue: '' as Lang,
  caste: '',
  district: '',
  city: '',
  country: 'lk',
  education: '' as Education,
  profession: '',
  workplace: '',
  diet: 'nonveg',
  drinking: 'no',
  smoking: 'no',
  about: '',
  family: { fatherOccupation: '', motherOccupation: '', brothers: 0, sisters: 0, notes: '' },
  horoscope: { matchRequired: false, lagna: '', nakath: '', birthTime: '', birthPlace: '' },
  partner: { ageMin: 22, ageMax: 35, religions: [], maritalStatus: ['never'], livingIn: '', notes: '' },
  contact: { person: contactPerson, phone: '', whatsapp: '', email: '', bestTime: '' },
  photoPrivacy: 'public',
})

export default function PostAd() {
  const { id } = useParams()
  const { t, opt } = useT()
  const navigate = useNavigate()
  const user = useCurrentUser()
  const existing = useStore((s) => (id ? s.ads.find((a) => a.id === id) : undefined))
  const savedDraft = useStore((s) => s.draft)
  const setDraft = useStore((s) => s.setDraft)
  const settings = useSettings()
  const branches = useStore((s) => s.branches)
  /** Staff adding an ad for a walk-in client, or editing an ad that belongs to someone else */
  const office = isStaff(user?.role) && (id ? existing?.ownerId !== user?.id : true)
  const [branchId, setBranchId] = useState(existing?.branchId ?? user?.branchId ?? branches[0]?.id ?? '')
  const [received, setReceived] = useState(String(settings.fees.post))
  const prefs = useStore((s) => s.prefs)
  const setPrefs = useStore((s) => s.setPrefs)

  const initial = useMemo<ProfileDraft>(() => {
    const base = emptyForm(office ? '' : (user?.name ?? ''))
    if (existing) {
      const { id: _id, ownerId: _o, createdAt: _c, updatedAt: _u, verified: _v, featured: _f, sample: _s, status: _st, ...rest } = existing
      return { ...base, ...rest, family: { ...base.family, ...rest.family }, horoscope: { ...base.horoscope, ...rest.horoscope }, partner: { ...base.partner, ...rest.partner }, contact: { ...base.contact, ...rest.contact } }
    }
    if (savedDraft && !office) return { ...base, ...savedDraft, family: { ...base.family, ...savedDraft.family }, horoscope: { ...base.horoscope, ...savedDraft.horoscope }, partner: { ...base.partner, ...savedDraft.partner }, contact: { ...base.contact, ...savedDraft.contact } }
    return base
  }, [id])

  const [form, setForm] = useState<ProfileDraft>(initial)
  const [step, setStep] = useState(0)
  const [reached, setReached] = useState(existing ? STEPS.length - 1 : 0)
  const [errors, setErrors] = useState<Errors>({})
  const [agree, setAgree] = useState(Boolean(existing))
  const [restored, setRestored] = useState(Boolean(!existing && savedDraft && !office))
  const [photoBusy, setPhotoBusy] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  // A new ad is saved as a draft after every change, so nothing is lost if the page is closed
  const dirty = useRef(false)
  const published = useRef(false)
  useEffect(() => {
    if (existing || office || !dirty.current || published.current) return
    setDraft(form)
  }, [form, existing, setDraft])

  if (id && (!existing || (existing.ownerId !== user?.id && !isStaff(user?.role)))) return <Navigate to="/account" replace />

  const change = (update: (f: ProfileDraft) => ProfileDraft) => {
    dirty.current = true
    setForm(update)
  }
  const set = (patch: Partial<ProfileDraft>) => change((f) => ({ ...f, ...patch }))
  const setFamily = (patch: Partial<ProfileDraft['family']>) => change((f) => ({ ...f, family: { ...f.family, ...patch } }))
  const setHoroscope = (patch: Partial<ProfileDraft['horoscope']>) => change((f) => ({ ...f, horoscope: { ...f.horoscope, ...patch } }))
  const setPartner = (patch: Partial<ProfileDraft['partner']>) => change((f) => ({ ...f, partner: { ...f.partner, ...patch } }))
  const setContact = (patch: Partial<ProfileDraft['contact']>) => change((f) => ({ ...f, contact: { ...f.contact, ...patch } }))

  const validate = (key: StepKey): Errors => {
    const e: Errors = {}
    const need = t('form.required')
    if (key === 'who') {
      if (!form.name.trim()) e.name = need
      if (!form.dob) e.dob = need
      else {
        const age = ageOf(form.dob)
        if (age < 18) e.dob = t('form.ageMin')
        else if (age > 80) e.dob = t('form.dateInvalid')
      }
    }
    if (key === 'background') {
      if (!form.religion) e.religion = need
      if (!form.ethnicity) e.ethnicity = need
      if (!form.motherTongue) e.motherTongue = need
      if (!form.district) e.district = need
    }
    if (key === 'work') {
      if (!form.education) e.education = need
      if (!form.profession) e.profession = need
      if (form.about.trim().length < ABOUT_MIN) e.about = t('form.aboutMin', { n: ABOUT_MIN })
    }
    if (key === 'partner') {
      if (form.partner.ageMin > form.partner.ageMax) e.partnerAge = t('form.ageOrder')
    }
    if (key === 'contact') {
      if (!form.contact.person.trim()) e.person = need
      if (!form.contact.phone.trim()) e.phone = need
      else if (!isPhone(form.contact.phone)) e.phone = t('form.phoneInvalid')
      if (form.contact.whatsapp?.trim() && !isPhone(form.contact.whatsapp)) e.whatsapp = t('form.phoneInvalid')
      if (form.contact.email?.trim() && !isEmail(form.contact.email)) e.email = t('form.emailInvalid')
      if (!agree) e.agree = t('form.agreeNeeded')
    }
    return e
  }

  const goTo = (index: number) => {
    setErrors({})
    setStep(index)
    setReached((r) => Math.max(r, index))
    requestAnimationFrame(() => {
      // If the person has already moved into a box on the new step, leave them there:
      // taking the cursor away now would lose what they are typing.
      const active = document.activeElement
      if (active instanceof HTMLElement && active.matches('input, select, textarea')) return
      headingRef.current?.focus()
      headingRef.current?.scrollIntoView({ block: 'start' })
    })
  }

  const next = () => {
    const e = validate(STEPS[step])
    setErrors(e)
    const first = Object.keys(e)[0]
    if (first) {
      toast(t('form.fixErrors'), 'error')
      requestAnimationFrame(() => document.getElementById(`f-${first}`)?.focus())
      return
    }
    goTo(step + 1)
  }

  const publish = () => {
    for (let i = 0; i < STEPS.length - 1; i++) {
      const e = validate(STEPS[i])
      if (Object.keys(e).length) {
        setErrors(e)
        setStep(i)
        toast(t('form.fixErrors'), 'error')
        return
      }
    }
    const clean: ProfileDraft = {
      ...form,
      name: form.name.trim(),
      about: form.about.trim(),
      aboutTemplate: undefined,
      caste: form.caste?.trim() || undefined,
      city: form.city?.trim() || undefined,
      workplace: form.workplace?.trim() || undefined,
      family: { ...form.family, fatherOccupation: form.family.fatherOccupation || undefined, motherOccupation: form.family.motherOccupation || undefined, notes: form.family.notes?.trim() || undefined },
      horoscope: {
        matchRequired: form.horoscope.matchRequired,
        lagna: form.horoscope.lagna || undefined,
        nakath: form.horoscope.nakath || undefined,
        gana: form.horoscope.gana || undefined,
        kuja: form.horoscope.kuja || undefined,
        birthTime: form.horoscope.birthTime || undefined,
        birthPlace: form.horoscope.birthPlace?.trim() || undefined,
      },
      partner: { ...form.partner, notes: form.partner.notes?.trim() || undefined, notesTemplate: undefined },
      contact: {
        person: form.contact.person.trim(),
        phone: form.contact.phone.trim(),
        whatsapp: form.contact.whatsapp?.trim() || undefined,
        email: form.contact.email?.trim() || undefined,
        bestTime: form.contact.bestTime?.trim() || undefined,
        address: form.contact.address?.trim() || undefined,
      },
    }
    const result = attempt(() => api.ads.submit(clean, id, office ? { branchId, received: id ? 0 : Number(received) || 0 } : undefined))
    if (!result.ok) return toast(t(`error.${result.code}`), 'error')
    published.current = true
    const { id: adId, status } = result.value
    if (!office) setDraft(null)
    if (office) {
      toast(id ? t('post.updated', { id: adId }) : t('post.officeAdded', { id: adId }))
      return navigate(`/admin/ads?q=${adId}`)
    }
    // The first ad also sets what "Best match" looks for, so matches work straight away
    if (!prefs) setPrefs({ ...clean.partner, seeking: clean.gender === 'female' ? 'male' : 'female', districts: [] })
    toast(id ? t('post.updated', { id: adId }) : status === 'pending_payment' ? t('post.submittedPay', { id: adId }) : status === 'pending_review' ? t('post.submittedReview', { id: adId }) : t('post.published', { id: adId }))
    navigate(id ? `/ad/${adId}` : '/account')
  }

  const startAgain = () => {
    dirty.current = false
    setDraft(null)
    setForm(emptyForm(user?.name ?? ''))
    setRestored(false)
    setReached(0)
    setStep(0)
  }

  const onPhoto = async (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith('image/')) return toast(t('form.photoType'), 'error')
    setPhotoBusy(true)
    try {
      set({ photo: await resizeImage(file) })
    } catch {
      toast(t('form.photoFailed'), 'error')
    } finally {
      setPhotoBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const maxDob = new Date(new Date().setFullYear(new Date().getFullYear() - 18)).toISOString().slice(0, 10)
  const stepKey = STEPS[step]
  const person = form.postedBy === 'self' ? 'self' : form.gender === 'female' ? 'her' : 'him'
  const tp = (base: string) => t(`${base}.${person}` as TKey)
  const heights = range(HEIGHT_MIN, HEIGHT_MAX)
  const summary = (rows: [string, ReactNode][]) => (
    <dl>
      {rows
        .filter(([, v]) => v !== '' && v !== undefined && v !== null)
        .map(([label, value]) => (
          <div key={label} className="grid grid-cols-[minmax(7rem,40%)_minmax(0,1fr)] gap-3 border-b border-line py-2 text-[0.9375rem] last:border-b-0">
            <dt className="text-ink-soft">{label}</dt>
            <dd className="font-medium break-words">{value}</dd>
          </div>
        ))}
    </dl>
  )

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
      <h1 className="display foil text-4xl sm:text-5xl">{id ? t('post.editTitle', { id }) : office ? t('post.officeTitle') : t('post.title')}</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">{t('post.lead')}</p>

      {restored && (
        <p className="card mt-4 flex flex-wrap items-center justify-between gap-3 border-gold bg-gold-tint p-3.5 text-[0.9375rem]">
          {t('post.restored')}
          <button type="button" onClick={startAgain} className="link">
            {t('post.startAgain')}
          </button>
        </p>
      )}

      <div className="mt-6 lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:items-start lg:gap-8">
        <nav aria-label={t('post.steps')} className="lg:sticky lg:top-20">
          <p className="mb-2 flex items-center justify-between text-sm font-semibold lg:hidden">
            <span>{t('post.stepOf', { n: step + 1, total: STEPS.length })}</span>
            <span className="text-ink-soft">{t(`post.step.${stepKey}`)}</span>
          </p>
          <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-line lg:hidden" aria-hidden="true">
            <div className="h-full bg-wine transition-[width] duration-300" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
          </div>
          <ol className="hidden lg:block">
            {STEPS.map((key, i) => {
              const done = i < step || (i <= reached && i !== step)
              return (
                <li key={key}>
                  <button
                    type="button"
                    disabled={i > reached}
                    aria-current={i === step ? 'step' : undefined}
                    onClick={() => goTo(i)}
                    className={cn(
                      'flex w-full items-center gap-3 border-l-2 py-2.5 pr-2 pl-4 text-left text-[0.9375rem] font-semibold',
                      i === step ? 'border-wine bg-paper text-ink' : 'border-line text-ink-soft enabled:hover:bg-paper enabled:hover:text-ink',
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-7 w-7 flex-none items-center justify-center rounded-full border text-sm tabular-nums',
                        i === step ? 'border-wine bg-wine text-paper' : done ? 'border-wine text-wine' : 'border-line',
                      )}
                    >
                      {done && i < step ? <Check className="h-4 w-4" aria-hidden="true" /> : i + 1}
                    </span>
                    {t(`post.step.${key}`)}
                  </button>
                </li>
              )
            })}
          </ol>
        </nav>

        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            if (stepKey === 'review') publish()
            else next()
          }}
          className="card p-5 sm:p-7"
        >
          <h2 ref={headingRef} tabIndex={-1} className="display scroll-mt-24 text-3xl outline-none">
            {t(`post.step.${stepKey}`)}
          </h2>
          <p className="mt-1 mb-6 text-ink-soft">{t(`post.hint.${stepKey}`)}</p>

          {stepKey === 'who' && (
            <div className="grid gap-5 sm:grid-cols-2">
              <fieldset className="sm:col-span-2">
                <legend className="mb-2 text-sm font-semibold">{t('post.q.postedBy')}</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {keysOf('postedBy').map((k) => (
                    <label
                      key={k}
                      className={cn(
                        'flex min-h-12 cursor-pointer items-center justify-center rounded-xl border px-2 py-2 text-center text-[0.9375rem] leading-tight font-semibold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold-deep',
                        form.postedBy === k ? 'border-wine bg-wine text-paper' : 'border-line bg-paper hover:bg-gold-tint',
                      )}
                    >
                      <input type="radio" name="postedBy" className="sr-only" checked={form.postedBy === k} onChange={() => set({ postedBy: k as PostedBy })} />
                      {t(`post.for.${k}` as TKey)}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="sm:col-span-2">
                <p className="mb-2 text-sm font-semibold">{t('post.q.gender')}</p>
                <Segmented
                  label={t('post.q.gender')}
                  value={form.gender}
                  onChange={(gender: Gender) => set({ gender })}
                  options={[
                    { value: 'female', label: opt('gender', 'female') },
                    { value: 'male', label: opt('gender', 'male') },
                  ]}
                  className="max-w-sm"
                />
              </div>
              <Field label={tp('post.q.name')} htmlFor="f-name" error={errors.name} hint={t('post.nameHint')}>
                <input id="f-name" className="input" value={form.name} onChange={(e) => set({ name: e.target.value })} maxLength={40} autoComplete="off" aria-invalid={Boolean(errors.name) || undefined} />
                <label className="check mt-1 text-[0.9375rem]">
                  <input type="checkbox" checked={form.hideName} onChange={(e) => set({ hideName: e.target.checked })} />
                  {t('post.hideName')}
                </label>
              </Field>
              <Field label={t('field.dob')} htmlFor="f-dob" error={errors.dob} hint={form.dob && !errors.dob ? t('ad.ageYears', { n: ageOf(form.dob) }) : t('post.dobHint')}>
                <input id="f-dob" type="date" className="input" value={form.dob} max={maxDob} onChange={(e) => set({ dob: e.target.value })} aria-invalid={Boolean(errors.dob) || undefined} />
              </Field>
              <Field label={t('field.height')} htmlFor="f-height">
                <select id="f-height" className="input" value={form.heightCm} onChange={(e) => set({ heightCm: Number(e.target.value) })}>
                  {heights.map((cm) => (
                    <option key={cm} value={cm}>
                      {heightLabel(cm)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={t('field.maritalStatus')} htmlFor="f-marital">
                <select id="f-marital" className="input" value={form.maritalStatus} onChange={(e) => set({ maritalStatus: e.target.value as MaritalStatus })}>
                  {keysOf('maritalStatus').map((k) => (
                    <option key={k} value={k}>
                      {opt('maritalStatus', k)}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          )}

          {stepKey === 'background' && (
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t('field.religion')} htmlFor="f-religion" error={errors.religion}>
                <OptSelect id="f-religion" group="religion" value={form.religion} onChange={(v) => set({ religion: v as Religion })} invalid={Boolean(errors.religion)} />
              </Field>
              <Field label={t('field.ethnicity')} htmlFor="f-ethnicity" error={errors.ethnicity}>
                <OptSelect id="f-ethnicity" group="ethnicity" value={form.ethnicity} onChange={(v) => set({ ethnicity: v as Ethnicity })} invalid={Boolean(errors.ethnicity)} />
              </Field>
              <Field label={t('field.motherTongue')} htmlFor="f-motherTongue" error={errors.motherTongue}>
                <OptSelect id="f-motherTongue" group="motherTongue" value={form.motherTongue} onChange={(v) => set({ motherTongue: v as Lang })} invalid={Boolean(errors.motherTongue)} />
              </Field>
              {settings.showCaste && (
                <Field label={t('field.caste')} htmlFor="f-caste" optional hint={t('post.casteHint')}>
                  <input id="f-caste" className="input" value={form.caste ?? ''} onChange={(e) => set({ caste: e.target.value })} maxLength={40} />
                </Field>
              )}
              <Field label={t('field.country')} htmlFor="f-country">
                <select id="f-country" className="input" value={form.country} onChange={(e) => set({ country: e.target.value })}>
                  {keysOf('country').map((k) => (
                    <option key={k} value={k}>
                      {opt('country', k)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={form.country === 'lk' ? t('field.district') : t('post.homeDistrict')} htmlFor="f-district" error={errors.district}>
                <OptSelect id="f-district" group="district" value={form.district} onChange={(v) => set({ district: v })} invalid={Boolean(errors.district)} />
              </Field>
              <Field label={t('field.city')} htmlFor="f-city" optional>
                <input id="f-city" className="input" value={form.city ?? ''} onChange={(e) => set({ city: e.target.value })} maxLength={40} />
              </Field>
            </div>
          )}

          {stepKey === 'work' && (
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t('field.education')} htmlFor="f-education" error={errors.education}>
                <OptSelect id="f-education" group="education" value={form.education} onChange={(v) => set({ education: v as Education })} invalid={Boolean(errors.education)} />
              </Field>
              <Field label={t('field.profession')} htmlFor="f-profession" error={errors.profession}>
                <OptSelect id="f-profession" group="profession" value={form.profession} onChange={(v) => set({ profession: v })} invalid={Boolean(errors.profession)} />
              </Field>
              <Field label={t('field.workplace')} htmlFor="f-workplace" optional hint={t('post.workplaceHint')} className="sm:col-span-2">
                <input id="f-workplace" className="input" value={form.workplace ?? ''} onChange={(e) => set({ workplace: e.target.value })} maxLength={80} />
              </Field>
              <Field label={tp('post.q.about')} htmlFor="f-about" error={errors.about} hint={t('post.aboutHint', { n: form.about.trim().length, min: ABOUT_MIN })} className="sm:col-span-2">
                <textarea id="f-about" className="input !min-h-36" value={form.about} onChange={(e) => set({ about: e.target.value })} maxLength={1200} aria-invalid={Boolean(errors.about) || undefined} />
              </Field>
              <Field label={t('field.diet')} htmlFor="f-diet">
                <select id="f-diet" className="input" value={form.diet} onChange={(e) => set({ diet: e.target.value as ProfileDraft['diet'] })}>
                  {keysOf('diet').map((k) => (
                    <option key={k} value={k}>
                      {opt('diet', k)}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label={t('field.drinking')} htmlFor="f-drinking">
                  <select id="f-drinking" className="input" value={form.drinking} onChange={(e) => set({ drinking: e.target.value as Habit })}>
                    {keysOf('habit').map((k) => (
                      <option key={k} value={k}>
                        {opt('habit', k)}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label={t('field.smoking')} htmlFor="f-smoking">
                  <select id="f-smoking" className="input" value={form.smoking} onChange={(e) => set({ smoking: e.target.value as Habit })}>
                    {keysOf('habit').map((k) => (
                      <option key={k} value={k}>
                        {opt('habit', k)}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            </div>
          )}

          {stepKey === 'family' && (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t('field.father')} htmlFor="f-father" optional>
                  <OptSelect id="f-father" group="profession" value={form.family.fatherOccupation ?? ''} onChange={(v) => setFamily({ fatherOccupation: v })} />
                </Field>
                <Field label={t('field.mother')} htmlFor="f-mother" optional>
                  <OptSelect id="f-mother" group="profession" value={form.family.motherOccupation ?? ''} onChange={(v) => setFamily({ motherOccupation: v })} />
                </Field>
                <Field label={t('field.brothers')} htmlFor="f-brothers">
                  <Stepper id="f-brothers" value={form.family.brothers} onChange={(brothers) => setFamily({ brothers })} />
                </Field>
                <Field label={t('field.sisters')} htmlFor="f-sisters">
                  <Stepper id="f-sisters" value={form.family.sisters} onChange={(sisters) => setFamily({ sisters })} />
                </Field>
                <Field label={t('field.familyNotes')} htmlFor="f-familyNotes" optional hint={t('post.familyHint')} className="sm:col-span-2">
                  <textarea id="f-familyNotes" className="input" value={form.family.notes ?? ''} onChange={(e) => setFamily({ notes: e.target.value })} maxLength={500} />
                </Field>
              </div>

              <h3 className="display mt-9 border-t border-line pt-6 text-2xl">{t('ad.section.horoscope')}</h3>
              <p className="mt-1 mb-5 text-ink-soft">{t('post.horoHint')}</p>
              <label className="check mb-4 font-medium">
                <input type="checkbox" checked={form.horoscope.matchRequired} onChange={(e) => setHoroscope({ matchRequired: e.target.checked })} />
                {t('post.horoRequired')}
              </label>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t('field.lagna')} htmlFor="f-lagna" optional>
                  <OptSelect id="f-lagna" group="lagna" value={form.horoscope.lagna ?? ''} onChange={(v) => setHoroscope({ lagna: v })} />
                </Field>
                <Field label={t('field.nakath')} htmlFor="f-nakath" optional>
                  <OptSelect id="f-nakath" group="nakath" value={form.horoscope.nakath ?? ''} onChange={(v) => setHoroscope({ nakath: v })} />
                </Field>
                <Field label={t('field.gana')} htmlFor="f-gana" optional>
                  <OptSelect id="f-gana" group="gana" value={form.horoscope.gana ?? ''} onChange={(v) => setHoroscope({ gana: (v || undefined) as Gana | undefined })} />
                </Field>
                <Field label={t('field.kuja')} htmlFor="f-kuja" optional>
                  <OptSelect id="f-kuja" group="ynu" value={form.horoscope.kuja ?? ''} onChange={(v) => setHoroscope({ kuja: (v || undefined) as YesNoUnknown | undefined })} />
                </Field>
                <Field label={t('field.birthTime')} htmlFor="f-birthTime" optional>
                  <input id="f-birthTime" type="time" className="input" value={form.horoscope.birthTime ?? ''} onChange={(e) => setHoroscope({ birthTime: e.target.value })} />
                </Field>
                <Field label={t('field.birthPlace')} htmlFor="f-birthPlace" optional>
                  <input id="f-birthPlace" className="input" value={form.horoscope.birthPlace ?? ''} onChange={(e) => setHoroscope({ birthPlace: e.target.value })} maxLength={60} />
                </Field>
              </div>
            </>
          )}

          {stepKey === 'partner' && (
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t('post.q.partnerAge')} htmlFor="f-partnerAge" error={errors.partnerAge}>
                <div className="flex items-center gap-2">
                  <select id="f-partnerAge" className="input" aria-label={t('filter.ageFrom')} value={form.partner.ageMin} onChange={(e) => setPartner({ ageMin: Number(e.target.value) })}>
                    {range(18, 70).map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                  <span aria-hidden="true">–</span>
                  <select className="input" aria-label={t('filter.ageTo')} value={form.partner.ageMax} onChange={(e) => setPartner({ ageMax: Number(e.target.value) })}>
                    {range(18, 70).map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </div>
              </Field>
              <Field label={t('field.minHeight')} htmlFor="f-partnerHeight" optional>
                <select id="f-partnerHeight" className="input" value={form.partner.heightMin ?? ''} onChange={(e) => setPartner({ heightMin: e.target.value ? Number(e.target.value) : undefined })}>
                  <option value="">{t('common.any')}</option>
                  {heights.map((cm) => (
                    <option key={cm} value={cm}>
                      {heightLabel(cm)}
                    </option>
                  ))}
                </select>
              </Field>
              <fieldset className="sm:col-span-2">
                <legend className="text-sm font-semibold">{t('field.religion')}</legend>
                <p className="mb-1 text-sm text-ink-soft">{t('post.anyHint')}</p>
                <CheckGroup group="religion" keys={keysOf('religion')} value={form.partner.religions} onChange={(religions) => setPartner({ religions })} />
              </fieldset>
              <fieldset className="sm:col-span-2">
                <legend className="text-sm font-semibold">{t('field.maritalStatus')}</legend>
                <p className="mb-1 text-sm text-ink-soft">{t('post.anyHint')}</p>
                <CheckGroup group="maritalStatus" keys={keysOf('maritalStatus')} value={form.partner.maritalStatus} onChange={(maritalStatus) => setPartner({ maritalStatus })} />
              </fieldset>
              <Field label={t('field.minEducation')} htmlFor="f-partnerEdu" optional>
                <OptSelect id="f-partnerEdu" group="education" value={form.partner.minEducation ?? ''} onChange={(v) => setPartner({ minEducation: (v || undefined) as Education | undefined })} placeholder={t('common.any')} />
              </Field>
              <div>
                <p className="mb-1 text-sm font-semibold">{t('filter.livingIn')}</p>
                <Segmented
                  label={t('filter.livingIn')}
                  value={form.partner.livingIn}
                  onChange={(livingIn) => setPartner({ livingIn })}
                  options={[
                    { value: '', label: t('filter.anywhere') },
                    { value: 'lk', label: t('filter.inLanka') },
                    { value: 'abroad', label: t('filter.abroad') },
                  ]}
                />
              </div>
              <Field label={t('post.q.partnerNotes')} htmlFor="f-partnerNotes" optional className="sm:col-span-2">
                <textarea id="f-partnerNotes" className="input" value={form.partner.notes ?? ''} onChange={(e) => setPartner({ notes: e.target.value })} maxLength={600} />
              </Field>
            </div>
          )}

          {stepKey === 'contact' && (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t('field.contactPerson')} htmlFor="f-person" error={errors.person} hint={t('post.personHint')}>
                  <input id="f-person" className="input" value={form.contact.person} onChange={(e) => setContact({ person: e.target.value })} maxLength={60} autoComplete="name" aria-invalid={Boolean(errors.person) || undefined} />
                </Field>
                <Field label={t('field.phone')} htmlFor="f-phone" error={errors.phone} hint="07X XXX XXXX">
                  <input id="f-phone" type="tel" inputMode="tel" className="input" value={form.contact.phone} onChange={(e) => setContact({ phone: e.target.value })} maxLength={20} autoComplete="tel" aria-invalid={Boolean(errors.phone) || undefined} />
                </Field>
                <Field label={t('field.whatsapp')} htmlFor="f-whatsapp" optional error={errors.whatsapp} hint={t('post.whatsappHint')}>
                  <input id="f-whatsapp" type="tel" inputMode="tel" className="input" value={form.contact.whatsapp ?? ''} onChange={(e) => setContact({ whatsapp: e.target.value })} maxLength={20} aria-invalid={Boolean(errors.whatsapp) || undefined} />
                </Field>
                <Field label={t('field.email')} htmlFor="f-email" optional error={errors.email}>
                  <input id="f-email" type="email" className="input" value={form.contact.email ?? ''} onChange={(e) => setContact({ email: e.target.value })} maxLength={80} autoComplete="email" aria-invalid={Boolean(errors.email) || undefined} />
                </Field>
                <Field label={t('field.address')} htmlFor="f-address" optional hint={t('post.addressHint')} className="sm:col-span-2">
                  <input id="f-address" className="input" value={form.contact.address ?? ''} onChange={(e) => setContact({ address: e.target.value })} maxLength={160} autoComplete="street-address" />
                </Field>
                <Field label={t('field.bestTime')} htmlFor="f-bestTime" optional className="sm:col-span-2">
                  <input id="f-bestTime" className="input" value={form.contact.bestTime ?? ''} onChange={(e) => setContact({ bestTime: e.target.value })} maxLength={60} placeholder={t('post.bestTimeExample')} />
                </Field>
              </div>

              <h3 className="display mt-9 border-t border-line pt-6 text-2xl">{t('post.photo')}</h3>
              <p className="mt-1 mb-4 text-ink-soft">{t('post.photoHint')}</p>
              <div className="flex flex-wrap items-start gap-5">
                <div className="flex h-44 w-36 flex-none items-center justify-center overflow-hidden rounded-lg border border-line bg-ivory">
                  {form.photo ? <img src={form.photo} alt={t('post.photoPreview')} className="h-full w-full object-cover" /> : <Camera className="h-10 w-10 text-ink-soft" strokeWidth={1.5} aria-hidden="true" />}
                </div>
                <div className="min-w-0 flex-1 basis-56">
                  <input ref={fileRef} id="f-photo" type="file" accept="image/*" className="sr-only" onChange={(e) => onPhoto(e.target.files?.[0])} />
                  <div className="flex flex-wrap gap-2">
                    <label htmlFor="f-photo" className="btn btn-outline has-[:focus-visible]:outline-2">
                      <Camera className="h-4 w-4" aria-hidden="true" />
                      {photoBusy ? t('common.loading') : form.photo ? t('post.photoChange') : t('post.photoChoose')}
                    </label>
                    {form.photo && (
                      <button type="button" onClick={() => set({ photo: undefined })} className="btn btn-quiet !text-kumkum hover:!bg-kumkum-tint">
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        {t('post.photoRemove')}
                      </button>
                    )}
                  </div>
                  <fieldset className="mt-4">
                    <legend className="mb-1 text-sm font-semibold">{t('post.photoWho')}</legend>
                    <label className="check">
                      <input type="radio" name="photoPrivacy" checked={form.photoPrivacy === 'public'} onChange={() => set({ photoPrivacy: 'public' })} />
                      {t('post.photoPublic')}
                    </label>
                    <label className="check">
                      <input type="radio" name="photoPrivacy" checked={form.photoPrivacy === 'onRequest'} onChange={() => set({ photoPrivacy: 'onRequest' })} />
                      {t('post.photoOnRequest')}
                    </label>
                    <label className="check">
                      <input type="radio" name="photoPrivacy" checked={form.photoPrivacy === 'ask'} onChange={() => set({ photoPrivacy: 'ask' })} />
                      {t('post.photoAsk')}
                    </label>
                  </fieldset>
                </div>
              </div>

              <div className="mt-8 rounded-2xl border border-gold-light bg-gold-tint/60 p-4 sm:p-5">
                <h3 className="display text-2xl">{t('agree.title')}</h3>
                <ul className="mt-2 grid list-disc gap-1.5 pl-5 text-[0.9375rem]">
                  <li>{tp('post.agree')}</li>
                  <li>{t('agree.adult')}</li>
                  <li>{t('agree.responsible')}</li>
                  <li>{t('agree.sharing')}</li>
                  <li>{settings.fees.success > 0 ? t('agree.feesSuccess', { post: formatRupees(settings.fees.post), success: formatRupees(settings.fees.success) }) : t('agree.fees', { post: formatRupees(settings.fees.post) })}</li>
                </ul>
                <label className="check mt-3 items-start font-semibold">
                  <input id="f-agree" type="checkbox" className="mt-1" checked={agree} onChange={(e) => setAgree(e.target.checked)} aria-invalid={Boolean(errors.agree) || undefined} />
                  <span>
                    {t('agree.tick')}{' '}
                    <Link to="/terms" target="_blank" className="link">
                      {t('footer.terms')}
                    </Link>
                  </span>
                </label>
                {errors.agree && (
                  <p className="mt-1 text-sm font-medium text-kumkum" role="alert">
                    {errors.agree}
                  </p>
                )}
              </div>
            </>
          )}

          {stepKey === 'review' && (
            <div className="space-y-6">
              {(
                [
                  [
                    'who',
                    [
                      [t('field.postedBy'), opt('postedBy', form.postedBy)],
                      [t('post.q.gender'), opt('gender', form.gender)],
                      [t('field.name'), form.hideName ? `${form.name} (${t('post.hidden')})` : form.name],
                      [t('field.age'), form.dob ? t('ad.ageYears', { n: ageOf(form.dob) }) : ''],
                      [t('field.height'), heightLabel(form.heightCm)],
                      [t('field.maritalStatus'), opt('maritalStatus', form.maritalStatus)],
                    ],
                  ],
                  [
                    'background',
                    [
                      [t('field.religion'), opt('religion', form.religion)],
                      [t('field.ethnicity'), opt('ethnicity', form.ethnicity)],
                      [t('field.motherTongue'), opt('motherTongue', form.motherTongue)],
                      [t('field.caste'), form.caste ?? ''],
                      [t('field.country'), opt('country', form.country)],
                      [t('field.district'), opt('district', form.district)],
                      [t('field.city'), form.city ?? ''],
                    ],
                  ],
                  [
                    'work',
                    [
                      [t('field.education'), opt('education', form.education)],
                      [t('field.profession'), opt('profession', form.profession)],
                      [t('field.workplace'), form.workplace ?? ''],
                      [t('post.aboutShort'), form.about],
                      [t('field.diet'), opt('diet', form.diet)],
                      [t('field.drinking'), opt('habit', form.drinking)],
                      [t('field.smoking'), opt('habit', form.smoking)],
                    ],
                  ],
                  [
                    'family',
                    [
                      [t('field.father'), opt('profession', form.family.fatherOccupation)],
                      [t('field.mother'), opt('profession', form.family.motherOccupation)],
                      [t('field.siblings'), t('ad.siblings', { b: form.family.brothers, s: form.family.sisters })],
                      [t('field.familyNotes'), form.family.notes ?? ''],
                      [t('field.lagna'), opt('lagna', form.horoscope.lagna)],
                      [t('field.nakath'), opt('nakath', form.horoscope.nakath)],
                      [t('field.horoMatch'), form.horoscope.matchRequired ? t('filter.horoRequired') : t('filter.horoNotRequired')],
                    ],
                  ],
                  [
                    'partner',
                    [
                      [t('field.age'), `${form.partner.ageMin} – ${form.partner.ageMax}`],
                      [t('field.minHeight'), form.partner.heightMin ? heightLabel(form.partner.heightMin) : ''],
                      [t('field.religion'), form.partner.religions.length ? form.partner.religions.map((r) => opt('religion', r)).join(', ') : t('common.any')],
                      [t('field.maritalStatus'), form.partner.maritalStatus.length ? form.partner.maritalStatus.map((m) => opt('maritalStatus', m)).join(', ') : t('common.any')],
                      [t('field.minEducation'), form.partner.minEducation ? opt('education', form.partner.minEducation) : ''],
                      [t('post.q.partnerNotes'), form.partner.notes ?? ''],
                    ],
                  ],
                  [
                    'contact',
                    [
                      [t('field.contactPerson'), form.contact.person],
                      [t('field.phone'), form.contact.phone],
                      [t('field.whatsapp'), form.contact.whatsapp ?? ''],
                      [t('field.email'), form.contact.email ?? ''],
                      [t('post.photo'), form.photo ? (form.photoPrivacy === 'public' ? t('post.photoPublic') : form.photoPrivacy === 'ask' ? t('post.photoAsk') : t('post.photoOnRequest')) : t('post.noPhoto')],
                    ],
                  ],
                ] as [StepKey, [string, ReactNode][]][]
              ).map(([key, rows]) => (
                <section key={key}>
                  <div className="flex items-center justify-between border-b-2 border-gold pb-1.5">
                    <h3 className="font-semibold">{t(`post.step.${key}`)}</h3>
                    <button type="button" onClick={() => goTo(STEPS.indexOf(key))} className="btn btn-quiet btn-sm">
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('common.edit')}
                    </button>
                  </div>
                  {summary(rows)}
                </section>
              ))}
              {office ? (
                <div className="grid gap-4 rounded-2xl border border-gold-light bg-gold-tint/60 p-4 sm:grid-cols-2">
                  <Field label={t('admin.branch')} htmlFor="f-branch">
                    <select id="f-branch" className="input" value={branchId} onChange={(e) => setBranchId(e.target.value)}>
                      {branches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                  {!id && (
                    <Field label={t('post.received')} htmlFor="f-received" hint={t('post.receivedHint')}>
                      <input id="f-received" className="input" inputMode="numeric" value={received} onChange={(e) => setReceived(e.target.value.replace(/\D/g, ''))} maxLength={7} />
                    </Field>
                  )}
                </div>
              ) : (
                <p className="text-sm text-ink-soft">{!id && settings.fees.post > 0 ? t('post.nextPay', { amount: formatRupees(settings.fees.post) }) : !id && settings.approveAds ? t('post.nextReview') : t('post.reviewNote')}</p>
              )}
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            {step > 0 ? (
              <button type="button" onClick={() => goTo(step - 1)} className="btn btn-outline">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                {t('common.back')}
              </button>
            ) : (
              <span />
            )}
            {stepKey === 'review' ? (
              <button type="submit" className="btn btn-primary px-8">
                <Check className="h-4 w-4" aria-hidden="true" />
                {id ? t('post.saveChanges') : office ? t('post.officeSave') : t('post.submit')}
              </button>
            ) : (
              <button type="submit" className="btn btn-primary px-8">
                {t('common.continue')}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
