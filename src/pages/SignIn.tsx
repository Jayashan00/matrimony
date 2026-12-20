import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Check, Eye, EyeOff } from 'lucide-react'
import { useT } from '../i18n'
import { toast, useCurrentUser, useStore } from '../store/useStore'
import { isEmail, isPhone } from '../lib/utils'
import { Field, Segmented } from '../components/ui'

export default function SignIn() {
  const { t } = useT()
  const user = useCurrentUser()
  const navigate = useNavigate()
  const [sp] = useSearchParams()
  const register = useStore((s) => s.register)
  const login = useStore((s) => s.login)
  const loginDemo = useStore((s) => s.loginDemo)

  const rawNext = sp.get('next') ?? ''
  const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/account'

  const [mode, setMode] = useState<'signin' | 'register'>(sp.get('mode') === 'register' ? 'register' : 'signin')
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={next} replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const err: Record<string, string> = {}
    if (mode === 'register' && !name.trim()) err.name = t('form.required')
    if (!contact.trim()) err.contact = t('form.required')
    else if (!isEmail(contact) && !isPhone(contact)) err.contact = t('auth.contactInvalid')
    if (password.length < 6) err.password = t('auth.passwordShort')
    setErrors(err)
    if (Object.keys(err).length) return

    setBusy(true)
    const result = mode === 'register' ? await register(name, contact, password) : await login(contact, password)
    setBusy(false)
    if (result.ok) {
      toast(mode === 'register' ? t('auth.welcomeNew') : t('auth.welcomeBack'))
      navigate(next, { replace: true })
    } else if (result.error === 'exists') setErrors({ contact: t('auth.exists') })
    else if (result.error === 'notFound') setErrors({ contact: t('auth.notFound') })
    else setErrors({ password: t('auth.wrongPassword') })
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-8 sm:py-12 md:grid-cols-[1fr_0.85fr] md:items-start">
      <div className="card p-5 sm:p-8">
        <h1 className="display text-4xl">{mode === 'signin' ? t('auth.signInTitle') : t('auth.registerTitle')}</h1>
        <Segmented
          label={t('auth.mode')}
          className="mt-5"
          value={mode}
          onChange={(m) => {
            setMode(m)
            setErrors({})
          }}
          options={[
            { value: 'signin', label: t('nav.signIn') },
            { value: 'register', label: t('auth.register') },
          ]}
        />
        <form onSubmit={submit} noValidate className="mt-6 space-y-4">
          {mode === 'register' && (
            <Field label={t('auth.yourName')} htmlFor="a-name" error={errors.name}>
              <input id="a-name" className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={40} aria-invalid={Boolean(errors.name) || undefined} />
            </Field>
          )}
          <Field label={t('auth.contact')} htmlFor="a-contact" error={errors.contact} hint={t('auth.contactHint')}>
            <input id="a-contact" className="input" value={contact} onChange={(e) => setContact(e.target.value)} autoComplete="username" inputMode="email" maxLength={80} aria-invalid={Boolean(errors.contact) || undefined} />
          </Field>
          <Field label={t('auth.password')} htmlFor="a-password" error={errors.password} hint={mode === 'register' ? t('auth.passwordHint') : undefined}>
            <div className="relative">
              <input
                id="a-password"
                type={showPassword ? 'text' : 'password'}
                className="input !pr-12"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                maxLength={72}
                aria-invalid={Boolean(errors.password) || undefined}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')} aria-pressed={showPassword} className="absolute top-1/2 right-1 -translate-y-1/2 rounded-lg p-2.5 text-ink-soft hover:bg-gold-tint">
                {showPassword ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
              </button>
            </div>
          </Field>
          <button type="submit" disabled={busy} className="btn btn-primary w-full">
            {mode === 'signin' ? t('nav.signIn') : t('auth.createAccount')}
          </button>
        </form>

        <div className="mt-6 border-t border-line pt-5">
          <button
            type="button"
            className="btn btn-outline w-full"
            onClick={() => {
              loginDemo()
              toast(t('auth.demoIn'))
              navigate(next, { replace: true })
            }}
          >
            {t('auth.demo')}
          </button>
          <p className="mt-3 text-sm text-ink-soft">{t('auth.demoNote')}</p>
        </div>
      </div>

      <div className="md:pt-8">
        <h2 className="display text-2xl">{t('auth.why')}</h2>
        <ul className="mt-4 space-y-3">
          {([1, 2, 3, 4] as const).map((n) => (
            <li key={n} className="flex gap-3">
              <Check className="mt-1 h-5 w-5 flex-none text-wine" aria-hidden="true" />
              <span>{t(`auth.why${n}`)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
