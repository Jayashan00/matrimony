/**
 * THE PULL-OUT WEDDING CARD
 * -------------------------
 * A slider invitation in ivory and gold: the cover on top, the invitation sliding out from
 * under it with a burst of gold flecks. Each couple comes from the "Married couples" list the
 * office keeps in the admin panel.
 *
 * The cover shows the couple's own photo when the office has uploaded one. Until then it shows
 * a wedding detail (hands, flowers) in which nobody can be recognised, so a stranger is never
 * shown as the couple.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import type { Lang, Story } from '../types'
import { useT } from '../i18n'
import { photos } from '../photos'
import { useStore } from '../store/useStore'
import { cn, formatDate } from '../lib/utils'
import { Heart, Rings } from './art'
import { prefersReducedMotion, useInView, useTilt } from './motion'

export const storyNames = (story: Story, lang: Lang): [string, string] => story.names?.[lang] ?? [story.bride, story.groom]
/** First letters of the two names, e.g. "K & N" */
const initials = (story: Story, lang: Lang) =>
  storyNames(story, lang)
    .map((n) => [...n.trim()][0] ?? '')
    .join(' & ')

/** A small round picture of the couple: their photo, or their two initials */
export function StoryFace({ story, className }: { story: Story; className?: string }) {
  const [failed, setFailed] = useState(false)
  const lang = useStore((s) => s.lang)
  return (
    <span className={cn('relative flex flex-none items-center justify-center overflow-hidden rounded-full bg-[#f6ecd0] [container-type:inline-size]', className)}>
      {story.photo && !failed ? (
        <img src={story.photo} alt="" onError={() => setFailed(true)} className="h-full w-full object-cover" />
      ) : (
        <span className="text-[26cqw] leading-none font-semibold whitespace-nowrap text-[#8a6a1f]" aria-hidden="true">
          {initials(story, lang)}
        </span>
      )}
    </span>
  )
}

export function WeddingCard() {
  const { t, lang, opt, brand } = useT()
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const [badPhoto, setBadPhoto] = useState('')
  const stories = useStore((s) => s.stories)
  const [stageRef, seen] = useInView<HTMLDivElement>(0.45)
  const timer = useRef<number | undefined>(undefined)
  const { bind, tiltStyle } = useTilt(6)

  // Opens by itself the first time it is on screen
  useEffect(() => {
    if (seen) timer.current = window.setTimeout(() => setOpen(true), 600)
    return () => window.clearTimeout(timer.current)
  }, [seen])

  const show = (next: number) => {
    const n = (next + stories.length) % stories.length
    window.clearTimeout(timer.current)
    if (n === index) return setOpen((o) => !o)
    if (!open) {
      setIndex(n)
      timer.current = window.setTimeout(() => setOpen(true), 80)
      return
    }
    // slide the invitation back, change the couple, pull it out again
    setOpen(false)
    timer.current = window.setTimeout(
      () => {
        setIndex(n)
        timer.current = window.setTimeout(() => setOpen(true), 150)
      },
      prefersReducedMotion() ? 0 : 1300,
    )
  }

  if (!stories.length) return null
  const story = stories[Math.min(index, stories.length - 1)]
  const [bride, groom] = storyNames(story, lang)
  const own = story.photo && story.photo !== badPhoto ? story.photo : ''
  const photo = own || photos.cards[index % photos.cards.length]

  return (
    <div>
      <div ref={stageRef} className="wc-stage" {...bind}>
        <div className={cn('wc-shift', open && 'is-open')}>
          <div className={cn('wc', open && 'is-open')} style={tiltStyle}>
            <div className="wc-shadow" />

            {/* the invitation */}
            <div className="wc-inner">
              <div className="absolute inset-0 flex flex-col items-center justify-center px-[2em] pt-[3.4em] pb-[1em] text-center lg:pt-[1em] lg:pl-[3.6em]">
                <p className="text-[1.05em] text-[#8a6a1f]">{t('card.blessing')}</p>
                <p className="display wc-foil mt-[0.2em] text-[2.3em] !leading-tight">
                  {bride} <span className="text-[0.7em]">&amp;</span> {groom}
                </p>
                <span className="my-[0.7em] flex items-center gap-[0.6em] text-[#c59a3b]" aria-hidden="true">
                  <span className="block h-px w-[3em] bg-current" />
                  <Heart className="h-[0.8em] w-[0.8em]" />
                  <span className="block h-px w-[3em] bg-current" />
                </span>
                <p className="text-[0.9em] text-[#6b5a3a]">{t('card.marriedOn')}</p>
                <p className="text-[1.3em] font-semibold text-[#3a2f1c]">{formatDate(story.date, lang)}</p>
                <p className="text-[0.95em] text-[#6b5a3a]">{opt('district', story.district)}</p>
                <p className="mt-[0.7em] text-[0.82em] text-[#8a6a1f]">{t('card.metHere', { brand })}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                aria-label={open ? t('card.close') : t('card.pull')}
                className={cn('wc-tab flex h-[3.4em] w-[3.4em] items-center justify-center rounded-full border-[0.2em] border-[#fffaf0] bg-[image:var(--foil)] text-[#3a2a08] shadow-[0_0.5em_1em_-0.4em_rgba(90,60,10,0.7)]', !open && 'anim-pulse')}
              >
                <span className={cn('transition-transform duration-500', open && 'rotate-180')}>
                  <ArrowDown className="h-[1.4em] w-[1.4em] lg:hidden" aria-hidden="true" />
                  <ArrowRight className="hidden h-[1.4em] w-[1.4em] lg:block" aria-hidden="true" />
                </span>
              </button>
            </div>

            {/* the cover */}
            <div className="wc-sleeve cursor-pointer" onClick={() => setOpen(!open)}>
              <div className="absolute inset-0 grid grid-cols-[42%_minmax(0,1fr)] items-center gap-[1.4em] px-[2em]">
                <div className="wc-arch arch relative aspect-[4/5] w-full">
                  <Rings className="absolute top-1/2 left-1/2 w-[46%] -translate-x-1/2 -translate-y-1/2 text-[#c59a3b]" />
                  {photo !== badPhoto && <img key={photo} src={photo} alt="" referrerPolicy="no-referrer" onError={() => setBadPhoto(photo)} className="wc-photo absolute inset-0 h-full w-full object-cover" data-own-photo={own ? 'yes' : 'no'} />}
                </div>
                <div className="min-w-0 text-center">
                  <p className="text-[1em] text-[#8a6a1f]">{t('card.blessing')}</p>
                  <p className="display wc-foil mt-[0.15em] text-[3.1em] !leading-none whitespace-nowrap">{initials(story, lang)}</p>
                  <span className="mx-auto mt-[0.9em] block h-px w-[4em] bg-[#c59a3b]" aria-hidden="true" />
                  <p className="mt-[0.7em] text-[0.95em] text-[#6b5a3a]">{formatDate(story.date, lang)}</p>
                </div>
              </div>
              {story.sample && <span className="tag absolute top-[1.2em] right-[1.2em] bg-[#f3e7c4] text-[0.78em] text-[#6b5a3a]">{t('card.sample')}</span>}
            </div>

            {/* gold flecks and hearts as the invitation comes out */}
            <span className="wc-sparks" aria-hidden="true">
              {Array.from({ length: 14 }, (_, i) => (
                <i key={i} style={{ '--a': `${i * 25.7}deg`, '--r': `${9 + (i % 4) * 2.2}em`, '--t': `${(i % 5) * 0.06}s` } as CSSProperties} />
              ))}
            </span>
            <span className="wc-hearts" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <Heart key={i} style={{ left: `${30 + i * 20}%`, '--t': `${0.5 + i * 0.35}s`, '--dx': `${(i - 1) * 1.6}em` } as CSSProperties} />
              ))}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-2 sm:gap-3" role="group" aria-label={t('card.couples')}>
        <button type="button" onClick={() => show(index - 1)} aria-label={t('card.prev')} className="btn btn-outline hidden !min-h-11 !w-11 !p-0 sm:inline-flex">
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        {stories.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={i === index}
            aria-label={storyNames(s, lang).join(' · ')}
            onClick={() => show(i)}
            className={cn('rounded-full border-2 p-0.5 transition-colors', i === index ? 'border-[#c59a3b]' : 'border-transparent opacity-70 hover:opacity-100')}
          >
            <StoryFace story={s} className="h-11 w-11 sm:h-14 sm:w-14" />
          </button>
        ))}
        <button type="button" onClick={() => show(index + 1)} aria-label={t('card.next')} className="btn btn-outline hidden !min-h-11 !w-11 !p-0 sm:inline-flex">
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      {stories.some((s) => s.sample) && <p className="mx-auto mt-5 max-w-xl text-center text-sm text-ink-soft">{t('card.sampleNote')}</p>}
    </div>
  )
}
