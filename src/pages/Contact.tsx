import { useState, type FormEvent } from 'react'
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { useT } from '../i18n'
import { site } from '../site.config'
import { whatsappNumber } from '../lib/utils'
import { Field, PageHead } from '../components/ui'
import { photos } from '../photos'

export default function ContactPage() {
  const { t, lang, brand } = useT()
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const c = site.contact

  // Without a server, the form hands the message to the visitor's own email app
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const subject = encodeURIComponent(`${brand}: ${name}`)
    const body = encodeURIComponent(`${message}\n\n${name}`)
    window.location.href = `mailto:${c.email}?subject=${subject}&body=${body}`
  }

  return (
    <>
      <PageHead title={t('contact.title')} lead={t('contact.lead')} photo={photos.banner.contact} />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-2">
        <ul className="card self-start">
          <li className="flex gap-4 border-b border-line p-5">
            <Phone className="mt-1 h-5 w-5 flex-none text-wine" aria-hidden="true" />
            <div>
              <p className="text-sm text-ink-soft">{t('field.phone')}</p>
              <a href={`tel:${c.phone.replace(/\s/g, '')}`} className="link text-lg">
                {c.phone}
              </a>
            </div>
          </li>
          {c.whatsapp && (
            <li className="flex gap-4 border-b border-line p-5">
              <MessageCircle className="mt-1 h-5 w-5 flex-none text-wine" aria-hidden="true" />
              <div>
                <p className="text-sm text-ink-soft">WhatsApp</p>
                <a href={`https://wa.me/${whatsappNumber(c.whatsapp)}`} target="_blank" rel="noreferrer" className="link text-lg">
                  {c.whatsapp}
                </a>
              </div>
            </li>
          )}
          <li className="flex gap-4 border-b border-line p-5">
            <Mail className="mt-1 h-5 w-5 flex-none text-wine" aria-hidden="true" />
            <div>
              <p className="text-sm text-ink-soft">{t('field.email')}</p>
              <a href={`mailto:${c.email}`} className="link text-lg break-all">
                {c.email}
              </a>
            </div>
          </li>
          <li className="flex gap-4 border-b border-line p-5">
            <Clock className="mt-1 h-5 w-5 flex-none text-wine" aria-hidden="true" />
            <div>
              <p className="text-sm text-ink-soft">{t('contact.hours')}</p>
              <p className="text-lg">{c.hours[lang]}</p>
            </div>
          </li>
          <li className="flex gap-4 p-5">
            <MapPin className="mt-1 h-5 w-5 flex-none text-wine" aria-hidden="true" />
            <div>
              <p className="text-sm text-ink-soft">{t('contact.address')}</p>
              <p className="text-lg">{c.address[lang]}</p>
            </div>
          </li>
        </ul>

        <form onSubmit={submit} className="card p-5 sm:p-6">
          <h2 className="display text-2xl">{t('contact.write')}</h2>
          <Field label={t('auth.yourName')} htmlFor="c-name" className="mt-4">
            <input id="c-name" className="input" value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} autoComplete="name" />
          </Field>
          <Field label={t('contact.message')} htmlFor="c-message" className="mt-4" hint={t('contact.messageHint')}>
            <textarea id="c-message" className="input" value={message} onChange={(e) => setMessage(e.target.value)} required maxLength={1500} />
          </Field>
          <button type="submit" className="btn btn-primary mt-5">
            <Mail className="h-4 w-4" aria-hidden="true" />
            {t('contact.send')}
          </button>
        </form>
      </div>
    </>
  )
}
