/**
 * THE PULL-OUT WEDDING CARD
 * -------------------------
 * A sleeve shows the bride waiting under the poruwa canopy. Pulling the
 * invitation out of the sleeve brings the groom to her side and shows the
 * couple's names and wedding date. It opens by itself the first time it is
 * scrolled to; after that the gold tab, the sleeve, or the couple buttons
 * below work it. The couples come from src/data/stories.ts.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { useT } from '../i18n'
import { stories, type Story } from '../data/stories'
import { cn, formatDate } from '../lib/utils'
import { CoupleBadge, Flourish, Heart, Lotus, WeddingScene } from './art'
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

/** The couple's own photo when stories.ts gives one, otherwise the drawn couple */
export function StoryFace({ story, className, photoClassName }: { story: Story; className?: string; photoClassName?: string }) {
  const [failed, setFailed] = useState(false)
  if (story.photo && !failed) {
    return <img src={story.photo} alt="" onError={() => setFailed(true)} className={cn('rounded-full border-2 border-gold-light object-cover', photoClassName)} />
  }
  return <CoupleBadge style={story.style} className={className} />
}

export function WeddingCard() {
  const { t, lang, opt, brand } = useT()
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const [badPhoto, setBadPhoto] = useState('')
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
  const story = stories[index]
  const [bride, groom] = story.names[lang]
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
                {photo ? (
                  <img src={photo} alt="" onError={() => setBadPhoto(photo)} className="mb-[0.4em] h-[5em] w-[5em] rounded-full border-[0.22em] border-gold-light object-cover shadow-[0_0.5em_1.2em_-0.6em_rgba(70,44,6,0.9)]" />
                ) : (
                  <>
                    <p className="display text-[1.7em] text-wine">{t('card.blessing')}</p>
                    <Lotus className="my-[0.35em] h-[1.25em] w-[2em] text-gold" />
                  </>
                )}
                <p className={cn('foil !leading-tight', lang === 'en' ? 'script text-[2.9em]' : 'display text-[2.2em]')}>
                  {bride}
                  <Heart className="mx-[0.3em] inline h-[0.36em] w-[0.4em] text-wine" />
                  {groom}
                </p>
                <p className="mt-[0.5em] text-[0.9em] text-ink-soft">{t('card.marriedOn')}</p>
                <p className="display text-[1.4em]">{formatDate(story.date, lang)}</p>
                {!photo && <p className="text-[0.95em] text-ink-soft">{opt('district', story.district)}</p>}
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
              <WeddingScene kind={story.style} className="!absolute inset-0 !aspect-auto origin-[50%_88%] scale-[1.16]" brideClassName="wc-bride" groomClassName="wc-groom">
                <div className="wc-hearts absolute" style={{ left: '47%', top: '16%', width: '6%' }}>
                  <Heart className="anim-float block w-full text-wine" />
                </div>
                {SPARKS.map(([x, y, d], i) => (
                  <span key={i} className="wc-spark" style={{ left: '49%', top: '30%', '--sx': `${x}em`, '--sy': `${y}em`, animationDelay: `${1.25 + d * 0.09}s` } as CSSProperties} />
                ))}
              </WeddingScene>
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
            aria-label={s.names[lang].join(' · ')}
            onClick={() => show(i)}
            className={cn('rounded-full border-2 p-1 transition-all duration-300', i === index ? 'scale-110 border-gold bg-paper shadow-[var(--shadow-soft)]' : 'border-transparent opacity-60 hover:opacity-100')}
          >
            <StoryFace story={s} className="h-10 w-[4.1rem] sm:h-12 sm:w-[5rem]" photoClassName="h-10 w-10 sm:h-12 sm:w-12" />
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
