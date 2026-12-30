import { useMemo, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import type { Gender, User } from '../types'
import { useT } from '../i18n'
import { ApiError, api } from '../api'
import { toast, useCurrentUser, useStore } from '../store/useStore'
import { site } from '../site.config'
import { ageOf, isEmail, isPhone, range } from '../lib/utils'
import { LineIcon } from '../components/LineIcon'
import { Field, Segmented } from '../components/ui'

/** Where each kind of person lands after signing in */
function homeFor(user: User, next: string): string {
  if (user.role === 'super') return '/super'
  if (user.role === 'staff' || user.role === 'admin') return '/admin'
  if (next) return next
  return user.gender ? `/search?g=${user.gender === 'female' ? 'male' : 'female'}` : '/search'
}

export default function SignIn() {
  const { t } = useT()
  const navigate = useNavigate()
  const [sp] = useSearchParams()
  const user = useCurrentUser()
  const users = useStore((s) => s.users)
  const demoUsers = useMemo(() => users.filter((u) => u.demo), [users])
  const rawNext = sp.get('next') ?? ''
  const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : ''

  const [mode, setMode] = useState<'signin' | 'register'>(sp.get('mode') === 'register' ? 'register' : 'signin')
  // the card on the home page hands over what the visitor already typed
  const [name, setName] = useState(sp.get('name')?.slice(0, 60) ?? '')
  const [gender, setGender] = useState<Gender | ''>(sp.get('g') === 'female' || sp.get('g') === 'male' ? (sp.get('g') as Gender) : '')
  const [dob, setDob] = useState({ d: '', m: '', y: '' })
  const [contact, setContact] = useState(sp.get('phone')?.slice(0, 16) ?? '')
  const [password, setPassword] = useState('')
  const [agree, setAgree] = useState(false)
  const [show, setShow] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={homeFor(user, next)} replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const err: Record<string, string> = {}
    const joining = mode === 'register'
    const dobIso = dob.y && dob.m && dob.d ? `${dob.y}-${dob.m.padStart(2, '0')}-${dob.d.padStart(2, '0')}` : ''
    if (joining) {
      if (!name.trim()) err.name = t('form.required')
      if (!gender) err.gender = t('form.required')
      if (!dobIso || Number.isNaN(new Date(dobIso).getTime())) err.dob = t('form.required')
      else if (ageOf(dobIso) < 18) err.dob = t('join.under18')
      if (!isPhone(contact) && !isEmail(contact)) err.contact = t('auth.contactInvalid')
      if (password.length < 6) err.password = t('auth.passwordShort')
      if (!agree) err.agree = t('join.agreeNeeded')
    } else {
      if (!contact.trim()) err.contact = t('form.required')
      if (!password) err.password = t('form.required')
    }
    setErrors(err)
    if (Object.keys(err).length) return
    setBusy(true)
    try {
      const signedIn = joining ? await api.auth.register({ name, gender: gender as Gender, dob: dobIso, contact, password }) : await api.auth.login(contact, password)
      toast(joining ? t('join.done') : t('auth.welcomeBack'))
      navigate(homeFor(signedIn, next), { replace: true })
    } catch (error) {
      if (!(error instanceof ApiError)) throw error
      if (error.code === 'wrongPassword') setErrors({ password: t('auth.wrongPassword') })
      else setErrors({ contact: error.code === 'exists' ? t('auth.exists') : error.code === 'blocked' ? t('error.blocked') : t('auth.notFound') })
    }
    setBusy(false)
  }

  const demoIn = (id: string) => {
    const signedIn = api.auth.loginDemo(id)
    toast(t('auth.demoIn'))
    navigate(homeFor(signedIn, next), { replace: true })
  }

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 px-4 py-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
      <div className="card min-w-0 p-5 sm:p-8">
        <h1 className="display foil text-4xl">{mode === 'signin' ? t('auth.signInTitle') : t('join.title')}</h1>
        {mode === 'register' && <p className="mt-1 text-ink-soft">{t('join.lead')}</p>}
        <Segmented
          label={t('auth.mode')}
          className="mt-5"
          value={mode}
          onChange={(v) => {
            setMode(v)
            setErrors({})
          }}
          options={[
            { value: 'register', label: t('join.cta') },
            { value: 'signin', label: t('nav.signIn') },
          ]}
        />
        <form onSubmit={submit} noValidate className="mt-6 grid gap-5">
          {mode === 'register' && (
            <>
              <Field label={t('join.who')} error={errors.gender} hint={t('join.whoHint')}>
                <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label={t('join.who')}>
                  {(
                    [
                      ['female', t('join.bride')],
                      ['male', t('join.groom')],
                    ] as const
                  ).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={gender === value}
                      onClick={() => setGender(value)}
                      className={`flex min-h-12 items-center justify-center gap-2.5 rounded-xl border px-3 py-2.5 font-medium transition-colors ${gender === value ? 'border-wine bg-wine-tint text-wine' : 'border-[#d9d6cc] bg-paper hover:border-gold'}`}
                    >
                      <span className={`flex h-4 w-4 flex-none items-center justify-center rounded-full border ${gender === value ? 'border-wine' : 'border-[#b9b5a8]'}`} aria-hidden="true">
                        {gender === value && <span className="h-2 w-2 rounded-full bg-wine" />}
                      </span>
                      {label}
                    </button>
                  ))}
                </div>
              </Field>
              <Field label={t('join.name')} htmlFor="a-name" error={errors.name}>
                <input id="a-name" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoComplete="name" aria-invalid={Boolean(errors.name) || undefined} />
              </Field>
              <Field label={t('field.dob')} error={errors.dob}>
                <div className="grid grid-cols-3 gap-2">
                  <select className="input min-w-0 !px-2.5" aria-label={t('join.day')} value={dob.d} onChange={(e) => setDob({ ...dob, d: e.target.value })}>
                    <option value="">{t('join.day')}</option>
                    {range(1, 31).map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                  <select className="input min-w-0 !px-2.5" aria-label={t('join.month')} value={dob.m} onChange={(e) => setDob({ ...dob, m: e.target.value })}>
                    <option value="">{t('join.month')}</option>
                    {range(1, 12).map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                  <select className="input min-w-0 !px-2.5" aria-label={t('join.year')} value={dob.y} onChange={(e) => setDob({ ...dob, y: e.target.value })}>
                    <option value="">{t('join.year')}</option>
                    {range(1955, new Date().getFullYear() - 18)
                      .reverse()
                      .map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                  </select>
                </div>
              </Field>
            </>
          )}
          <Field label={mode === 'register' ? t('join.mobile') : t('auth.contact')} htmlFor="a-contact" error={errors.contact} hint={mode === 'register' ? t('join.mobileHint') : undefined}>
            <input id="a-contact" className="input" inputMode={mode === 'register' ? 'tel' : undefined} value={contact} onChange={(e) => setContact(e.target.value)} maxLength={80} autoComplete="username" aria-invalid={Boolean(errors.contact) || undefined} />
          </Field>
          <Field label={t('auth.password')} htmlFor="a-password" error={errors.password} hint={mode === 'register' ? t('auth.passwordHint') : undefined}>
            <div className="relative">
              <input
                id="a-password"
                type={show ? 'text' : 'password'}
                className="input pr-12"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                maxLength={80}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                aria-invalid={Boolean(errors.password) || undefined}
              />
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? t('auth.hidePassword') : t('auth.showPassword')} className="absolute top-1/2 right-1.5 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-ink-soft hover:bg-gold-tint">
                {show ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
              </button>
            </div>
          </Field>
          {mode === 'register' && (
            <div>
              <label className="check items-start font-medium">
                <input type="checkbox" className="mt-1" checked={agree} onChange={(e) => setAgree(e.target.checked)} aria-invalid={Boolean(errors.agree) || undefined} />
                <span>
                  {t('join.agree')}{' '}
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
          )}
          <button type="submit" disabled={busy} className="btn btn-primary w-full">
            {mode === 'signin' ? t('nav.signIn') : t('join.cta')}
          </button>
        </form>
      </div>

      <aside className="grid min-w-0 grid-cols-1 gap-5">
        <div className="card p-6">
          <h2 className="display text-2xl">{t('auth.why')}</h2>
          <ul className="mt-4 grid gap-3.5">
            {(
              [
                ['search', t('auth.why1')],
                ['love-letter', t('auth.why2')],
                ['locked-key', t('auth.why3')],
                ['memo', t('auth.why4')],
              ] as const
            ).map(([icon, text]) => (
              <li key={icon} className="flex items-center gap-3">
                <LineIcon name={icon} className="h-9 w-9 flex-none" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>
        {site.demo && (
          <div className="card border-gold bg-gold-tint p-5 sm:p-6">
            <h2 className="display text-2xl">{t('demo.title')}</h2>
            <p className="mt-1 text-[0.9375rem]">{t('demo.text', { password: site.demoPassword })}</p>
            <ul className="mt-4 grid grid-cols-1 gap-2">
              {demoUsers.map((u) => (
                <li key={u.id}>
                  <button type="button" onClick={() => demoIn(u.id)} data-demo={u.contact} className="flex w-full items-center justify-between gap-3 rounded-xl border border-gold-light bg-paper px-3.5 py-2.5 text-left hover:border-gold">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{u.name}</span>
                      <span className="block truncate text-sm text-ink-soft tabular-nums">{u.contact}</span>
                    </span>
                    <span className="tag flex-none bg-wine-tint text-wine">{t(`role.${u.role}`)}</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-ink-soft">{t('auth.demoNote')}</p>
          </div>
        )}
      </aside>
    </div>
  )
}
