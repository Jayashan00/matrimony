/**
 * THE PULL-OUT WEDDING CARD
 * -------------------------
 * A slider invitation: the sleeve on top, the invitation sliding out from under it.
 * Each couple comes from the "Married couples" list the office keeps in the admin panel.
 *
 * With the couple's own photo: the sleeve shows the photo in a gold arch.
 * Without one: a 3D bride waits on the sleeve and the groom slides in beside her as the card opens.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import type { Lang, Story } from '../types'
import { useT } from '../i18n'
import { useStore } from '../store/useStore'
import { cn, formatDate, hashOf } from '../lib/utils'
import { Flourish, Heart, Lotus, Mandala } from './art'
import { I3d, i3dUrl } from './I3d'
import { prefersReducedMotion, useInView, useTilt } from './motion'

const SPARKS = [
  [-9, -5, 0],
  [-6, -8, 1],
  [-3, -6, 2],
  [0, -9, 0],
  [3, -6, 3],
  [6, -8, 1],
  [9, -5, 2],
  [-11, -2, 3],
  [11, -2, 0],
  [-1, -11, 2],
]

const TONES = ['', '-dark', '-light']
export const storyNames = (story: Story, lang: Lang): [string, string] => story.names?.[lang] ?? [story.bride, story.groom]

/** A small round picture of the couple: their photo, or the 3D bride and groom */
export function StoryFace({ story, className }: { story: Story; className?: string }) {
  const [failed, setFailed] = useState(false)
  const tone = TONES[hashOf(story.id) % TONES.length]
  return (
    <span className={cn('relative block flex-none overflow-hidden rounded-full border-2 border-gold-light bg-gradient-to-b from-paper to-champagne', className)}>
      {story.photo && !failed ? (
        <img src={story.photo} alt="" onError={() => setFailed(true)} className="h-full w-full object-cover" />
      ) : (
        <>
          <img src={i3dUrl(`bride${tone}`)} alt="" className="absolute bottom-0 left-[4%] h-[82%]" />
          <img src={i3dUrl(`groom${tone}`)} alt="" className="absolute right-[4%] bottom-0 h-[82%]" />
        </>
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
  const tone = TONES[hashOf(story.id) % TONES.length]
  const photo = story.photo && story.photo !== badPhoto ? story.photo : ''

  return (
    <div>
      <div ref={stageRef} className="wc-stage" {...bind}>
        <div className={cn('wc-shift', open && 'is-open')}>
          <div className={cn('wc', open && 'is-open')} style={tiltStyle}>
            <div className="wc-shadow" />

            {/* the invitation */}
            <div className="wc-inner">
              <Flourish className="absolute top-[1.1em] right-[1.1em] h-[4.2em] w-[4.2em] rotate-90 text-gold opacity-80" />
              <Flourish className="absolute right-[1.1em] bottom-[1.1em] h-[4.2em] w-[4.2em] rotate-180 text-gold opacity-80" />
              <div className="absolute inset-0 flex flex-col items-center justify-center px-[2em] pt-[3.4em] pb-[1em] text-center lg:pt-[1em] lg:pl-[3.6em]">
                <p className="display text-[1.7em] text-wine">{t('card.blessing')}</p>
                <Lotus className="my-[0.35em] h-[1.25em] w-[2em] text-gold" />
                <p className={cn('foil !leading-tight', lang === 'en' ? 'script text-[2.9em]' : 'display text-[2.2em]')}>
                  {bride}
                  <Heart className="mx-[0.3em] inline h-[0.36em] w-[0.4em] text-wine" />
                  {groom}
                </p>
                <p className="mt-[0.5em] text-[0.9em] text-ink-soft">{t('card.marriedOn')}</p>
                <p className="display text-[1.4em]">{formatDate(story.date, lang)}</p>
                <p className="text-[0.95em] text-ink-soft">{opt('district', story.district)}</p>
                <p className="mt-[0.7em] text-[0.82em] font-medium text-gold-deep">{t('card.metHere', { brand })}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                aria-label={open ? t('card.close') : t('card.pull')}
                className={cn(
                  'wc-tab flex h-[3.4em] w-[3.4em] items-center justify-center rounded-full border-[0.2em] border-paper bg-[image:var(--foil)] text-[#3a2a08] shadow-[0_0.6em_1.2em_-0.5em_rgba(70,44,6,0.9)]',
                  !open && 'anim-pulse',
                )}
              >
                <span className={cn('transition-transform duration-500', open && 'rotate-180')}>
                  <ArrowDown className="h-[1.4em] w-[1.4em] lg:hidden" aria-hidden="true" />
                  <ArrowRight className="hidden h-[1.4em] w-[1.4em] lg:block" aria-hidden="true" />
                </span>
              </button>
            </div>

            {/* the sleeve */}
            <div className="wc-sleeve cursor-pointer" onClick={() => setOpen(!open)}>
              <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
                <Mandala className="anim-spin-slow absolute top-[-34%] left-1/2 w-[92%] -translate-x-1/2 text-gold opacity-25" />
                <Flourish className="absolute top-[0.9em] right-[0.9em] h-[3.6em] w-[3.6em] rotate-90 text-gold opacity-70" />
                <Flourish className="absolute bottom-[0.9em] left-[0.9em] h-[3.6em] w-[3.6em] -rotate-90 text-gold opacity-70" />
                {photo ? (
                  <div className="arch-ring absolute top-[7%] bottom-[7%] left-1/2 aspect-[4/5] -translate-x-1/2">
                    <img src={photo} alt="" onError={() => setBadPhoto(photo)} className="wc-photo arch h-full w-full object-cover" />
                  </div>
                ) : (
                  <>
                    <div className="arch absolute bottom-[9%] left-1/2 h-[76%] w-[50%] -translate-x-1/2 border-[0.28em] border-gold-light bg-gradient-to-b from-paper to-[#f0dfb5] shadow-[inset_0_0_2em_rgba(201,162,74,0.35)]" />
                    <img src={i3dUrl(`bride${tone}`)} alt="" className="wc-bride absolute bottom-[10%] left-[27%] w-[26%] drop-shadow-[0_0.5em_0.6em_rgba(70,44,6,0.3)]" />
                    <img src={i3dUrl(`groom${tone}`)} alt="" className="wc-groom absolute bottom-[10%] left-[47%] w-[26%] drop-shadow-[0_0.5em_0.6em_rgba(70,44,6,0.3)]" />
                    <I3d name="diya" className="anim-flicker absolute bottom-[9%] left-[8%] w-[11%]" />
                    <I3d name="bouquet" className="absolute right-[8%] bottom-[9%] w-[12%]" />
                  </>
                )}
                <div className="wc-hearts absolute" style={{ left: '46.5%', top: photo ? '2%' : '9%', width: '7%' }}>
                  <Heart className="anim-float block w-full text-wine" />
                </div>
                {SPARKS.map(([x, y, d], i) => (
                  <span key={i} className="wc-spark" style={{ left: '49%', top: '26%', '--sx': `${x}em`, '--sy': `${y}em`, animationDelay: `${1.25 + d * 0.09}s` } as CSSProperties} />
                ))}
              </div>
              {story.sample && <span className="tag absolute top-[1.1em] left-[1.1em] bg-paper/90 text-[0.78em] text-ink-soft">{t('card.sample')}</span>}
            </div>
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
            className={cn('rounded-full border-2 p-1 transition-all duration-300', i === index ? 'scale-110 border-gold bg-paper shadow-[var(--shadow-soft)]' : 'border-transparent opacity-60 hover:opacity-100')}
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
