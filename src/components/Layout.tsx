import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Heart, House, LayoutDashboard, Plus, Scale, Search, UserRound, X } from 'lucide-react'
import { useT } from '../i18n'
import { site } from '../site.config'
import { toast, useCurrentUser, useStore } from '../store/useStore'
import { isStaff } from '../lib/policy'
import { cn } from '../lib/utils'
import { Flourish, Mandala } from './art'
import { NoticeBell } from './NoticeBell'
import { LanguageSwitch, Logo, Toasts } from './ui'

function Header() {
  const { t } = useT()
  const user = useCurrentUser()
  const shortlistCount = useStore((s) => s.shortlist.length)
  const [scrolled, setScrolled] = useState(false)
  const staff = isStaff(user?.role)
  const browse = user?.gender ? `/search?g=${user.gender === 'female' ? 'male' : 'female'}` : '/search'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const link = ({ isActive }: { isActive: boolean }) =>
    cn(
      'relative py-2 text-[0.9688rem] font-medium whitespace-nowrap transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:rounded-full after:bg-gold after:transition-transform after:duration-300',
      isActive ? 'text-wine after:scale-x-100' : 'text-ink hover:text-wine after:scale-x-0 hover:after:scale-x-100',
    )

  return (
    <header className={cn('no-print sticky top-0 z-40 transition-[background-color,box-shadow] duration-300', scrolled ? 'bg-ivory/92 shadow-[0_10px_30px_-22px_rgba(110,76,14,0.7)] backdrop-blur-md' : 'bg-transparent')}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-wine focus:px-4 focus:py-2 focus:text-paper">
        {t('nav.skip')}
      </a>
      <div className="mx-auto flex h-[4.5rem] max-w-[1184px] items-center gap-2 px-4 sm:gap-3 xl:gap-4">
        <Logo markOnlyOnPhone={Boolean(user)} />
        <nav aria-label={t('nav.main')} className="ml-3 hidden items-center gap-5 lg:flex xl:ml-6 xl:gap-7">
          <NavLink to={browse} className={link}>
            {t('nav.browse')}
          </NavLink>
          <NavLink to="/packages" className={(state) => cn(link(state), 'hdr-optional hidden xl:inline-block')}>
            {t('nav.packages')}
          </NavLink>
          <NavLink to="/help" className={link}>
            {t('nav.helpShort')}
          </NavLink>
        </nav>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <LanguageSwitch compact />
          <NoticeBell />
          <Link to="/shortlist" className={cn('btn btn-quiet relative hidden !px-2.5', !staff && 'lg:inline-flex')} aria-label={`${t('nav.shortlist')} (${shortlistCount})`}>
            <Heart className="h-5 w-5" aria-hidden="true" />
            {shortlistCount > 0 && <span className="tag bg-wine text-paper tabular-nums">{shortlistCount}</span>}
          </Link>
          <Link to={user ? '/account' : '/sign-in'} className="btn btn-outline btn-sm hidden whitespace-nowrap lg:inline-flex">
            <UserRound className="h-4.5 w-4.5" aria-hidden="true" />
            <span className={cn('max-w-28 truncate', user && 'hdr-optional', staff && 'hidden xl:inline')}>{user ? user.name : t('nav.signIn')}</span>
          </Link>
          {staff ? (
            <Link to={user?.role === 'super' ? '/super' : '/admin'} className="btn btn-gold btn-sm whitespace-nowrap" data-admin-link>
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{user?.role === 'super' ? t('nav.super') : t('nav.admin')}</span>
            </Link>
          ) : (
            <Link to="/post" className="btn btn-gold btn-sm hidden whitespace-nowrap lg:inline-flex">
              {t('nav.post')}
            </Link>
          )}
        </div>
      </div>
      <div className={cn('h-px bg-gradient-to-r from-transparent via-gold to-transparent transition-opacity', scrolled ? 'opacity-70' : 'opacity-0')} />
    </header>
  )
}

function MobileNav() {
  const { t } = useT()
  const user = useCurrentUser()
  const shortlistCount = useStore((s) => s.shortlist.length)
  const staff = isStaff(user?.role)
  const item = ({ isActive }: { isActive: boolean }) =>
    cn('relative flex min-h-[3.75rem] min-w-0 flex-1 flex-col items-center justify-start gap-1 px-0.5 pt-2.5 pb-1.5 text-[0.6875rem] leading-none font-semibold', isActive ? 'text-wine' : 'text-ink-soft')
  return (
    <nav aria-label={t('nav.main')} className="no-print fixed inset-x-0 bottom-0 z-40 flex border-t border-gold-light bg-paper/96 pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_30px_-22px_rgba(110,76,14,0.8)] backdrop-blur-md lg:hidden">
      <NavLink to="/" end className={item}>
        <House className="h-5 w-5" aria-hidden="true" />
        <span className="max-w-full truncate">{t('nav.home')}</span>
      </NavLink>
      <NavLink to="/search" className={item}>
        <Search className="h-5 w-5" aria-hidden="true" />
        <span className="max-w-full truncate">{t('nav.searchShort')}</span>
      </NavLink>
      <NavLink to="/post" className={item}>
        <span className="-mt-6 flex h-12 w-12 items-center justify-center rounded-full border-4 border-paper bg-[linear-gradient(120deg,#d9b65e,#f0dc9f_48%,#cba448)] text-[#3a2a08] shadow-[0_10px_18px_-8px_rgba(143,107,23,0.9)]">
          <Plus className="h-6 w-6" aria-hidden="true" />
        </span>
        <span className="max-w-full truncate">{t('nav.postShort')}</span>
      </NavLink>
      <NavLink to="/shortlist" className={item}>
        <span className="relative">
          <Heart className="h-5 w-5" aria-hidden="true" />
          {shortlistCount > 0 && (
            <span className="absolute -top-1.5 -right-3 flex h-4 min-w-4 items-center justify-center rounded-full bg-wine px-1 text-[0.625rem] text-paper tabular-nums">{shortlistCount}</span>
          )}
        </span>
        <span className="max-w-full truncate">{t('nav.shortlistShort')}</span>
      </NavLink>
      {staff ? (
        <NavLink to={user?.role === 'super' ? '/super' : '/admin'} className={item}>
          <LayoutDashboard className="h-5 w-5" aria-hidden="true" />
          <span className="max-w-full truncate">{t('role.admin')}</span>
        </NavLink>
      ) : (
        <NavLink to={user ? '/account' : '/sign-in'} className={item}>
          <UserRound className="h-5 w-5" aria-hidden="true" />
          <span className="max-w-full truncate">{user ? t('nav.accountShort') : t('nav.signIn')}</span>
        </NavLink>
      )}
    </nav>
  )
}

/** Appears once the visitor ticks "Compare" on an ad */
function CompareBar() {
  const { t } = useT()
  const compare = useStore((s) => s.compare)
  const clear = useStore((s) => s.clearCompare)
  const { pathname } = useLocation()
  if (!compare.length || pathname === '/compare') return null
  return (
    <div className="no-print fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-30 px-3 lg:bottom-5">
      <div className="anim-sheet mx-auto flex max-w-md items-center gap-3 rounded-full bg-wine-deep py-2 pr-2 pl-5 text-paper shadow-[0_18px_30px_-16px_rgba(43,31,26,0.9)]">
        <Scale className="h-5 w-5 flex-none text-gold-light" aria-hidden="true" />
        <span className="flex-1 text-[0.9375rem] font-medium">{t('compare.bar', { n: compare.length })}</span>
        <Link to="/compare" className="btn btn-gold btn-sm">
          {t('compare.open')}
        </Link>
        <button type="button" onClick={clear} aria-label={t('compare.clear')} className="rounded-full p-2 hover:bg-paper/15">
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

function Footer() {
  const { t, brand, lang } = useT()
  const cols: { title: string; links: [string, string][] }[] = [
    {
      title: t('footer.find'),
      links: [
        ['/search?g=female', t('footer.brides')],
        ['/search?g=male', t('footer.grooms')],
        ['/search?live=abroad', t('footer.abroad')],
        ['/search?verified=1', t('footer.verified')],
      ],
    },
    {
      title: t('footer.advertise'),
      links: [
        ['/post', t('nav.post')],
        ['/packages', t('nav.packages')],
        ['/account', t('nav.account')],
      ],
    },
    {
      title: t('footer.support'),
      links: [
        ['/help', t('nav.help')],
        ['/help#safety', t('footer.safety')],
        ['/about', t('footer.about')],
        ['/contact', t('footer.contact')],
      ],
    },
  ]
  return (
    <footer className="no-print relative mt-20 overflow-hidden bg-[linear-gradient(170deg,#4a0f1b,#2c0910)] pb-24 text-[#f3e6d2] lg:pb-0">
      <Mandala className="pointer-events-none absolute -top-40 -right-40 h-[30rem] w-[30rem] text-gold opacity-15" />
      <Flourish className="pointer-events-none absolute bottom-6 left-4 hidden h-28 w-28 text-gold opacity-40 sm:block" />
      <div className="h-1 bg-[image:var(--foil)]" />
      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-[0.9375rem] text-[#e6d3bd]">{t('footer.blurb')}</p>
          <LanguageSwitch className="mt-5" />
        </div>
        {cols.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="display text-xl text-gold-light">{col.title}</h2>
            <ul className="mt-3 space-y-1">
              {col.links.map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="inline-block py-1 text-[0.9375rem] text-[#e6d3bd] underline-offset-4 transition-colors hover:text-gold-light hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-5 text-sm text-[#d9c3ab]">
          <p>
            © {new Date().getFullYear()} {brand}. {t('footer.rights')}
          </p>
          <p className="flex flex-wrap gap-x-5 gap-y-1">
            <Link to="/terms" className="hover:text-gold-light hover:underline">
              {t('footer.terms')}
            </Link>
            <Link to="/privacy" className="hover:text-gold-light hover:underline">
              {t('footer.privacy')}
            </Link>
            <span>{site.contact.address[lang]}</span>
          </p>
        </div>
        {site.demo && <p className="mx-auto max-w-6xl px-4 pb-6 text-sm text-[#c9b199]">{t('footer.sampleNote')}</p>}
      </div>
    </footer>
  )
}

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const { t } = useT()
  useEffect(() => {
    const warn = () => toast(t('error.storageFull'), 'error')
    window.addEventListener('storage-full', warn)
    return () => window.removeEventListener('storage-full', warn)
  }, [t])
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <Header />
      {/* the key restarts the fade-in each time the page changes */}
      <main id="main" key={pathname} className="page-in flex-1">
        {children}
      </main>
      <Footer />
      <CompareBar />
      <MobileNav />
      <Toasts />
    </div>
  )
}
