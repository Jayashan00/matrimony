import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Heart, House, LayoutDashboard, Plus, Scale, Search, UserRound, X } from 'lucide-react'
import { useT } from '../i18n'
import { site } from '../site.config'
import { toast, useCurrentUser, useStore } from '../store/useStore'
import { isStaff } from '../lib/policy'
import { cn } from '../lib/utils'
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
      'relative py-2 text-[0.9688rem] font-medium whitespace-nowrap transition-colors after:absolute after:inset-x-0 after:-bottom-[1.05rem] after:h-0.5 after:bg-wine',
      isActive ? 'text-wine after:block' : 'text-ink hover:text-wine after:hidden',
    )

  return (
    <header className={cn('no-print sticky top-0 z-40 border-b border-line bg-paper transition-shadow duration-300', scrolled && 'shadow-[0_6px_18px_-14px_rgba(16,24,40,0.45)]')}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-wine focus:px-4 focus:py-2 focus:text-paper">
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
          <Link to={user ? '/account' : '/sign-in'} className="btn btn-sm hidden border-[#cfd4da] bg-paper whitespace-nowrap text-ink hover:border-ink lg:inline-flex">
            <UserRound className="h-4.5 w-4.5" aria-hidden="true" />
            <span className={cn('max-w-28 truncate', user && 'hdr-optional', staff && 'hidden xl:inline')}>{user ? user.name : t('nav.signIn')}</span>
          </Link>
          {staff ? (
            <Link to={user?.role === 'super' ? '/super' : '/admin'} className="btn btn-gold btn-sm whitespace-nowrap" data-admin-link>
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{user?.role === 'super' ? t('nav.super') : t('nav.admin')}</span>
            </Link>
          ) : (
            <Link to="/post" className="btn btn-primary btn-sm hidden whitespace-nowrap lg:inline-flex">
              {t('nav.post')}
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}

function MobileNav() {
  const { t } = useT()
  const user = useCurrentUser()
  const shortlistCount = useStore((s) => s.shortlist.length)
  const staff = isStaff(user?.role)
  const item = ({ isActive }: { isActive: boolean }) =>
    cn('relative flex min-h-[3.75rem] min-w-0 flex-1 flex-col items-center justify-start gap-1 px-0.5 pt-2.5 pb-1.5 text-[0.6875rem] leading-none font-medium', isActive ? 'text-wine' : 'text-ink-soft')
  return (
    <nav aria-label={t('nav.main')} className="no-print fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-paper/97 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
      <NavLink to="/" end className={item}>
        <House className="h-5 w-5" aria-hidden="true" />
        <span className="max-w-full truncate">{t('nav.home')}</span>
      </NavLink>
      <NavLink to="/search" className={item}>
        <Search className="h-5 w-5" aria-hidden="true" />
        <span className="max-w-full truncate">{t('nav.searchShort')}</span>
      </NavLink>
      <NavLink to="/post" className={item}>
        <span className="-mt-6 flex h-12 w-12 items-center justify-center rounded-full border-4 border-paper bg-wine text-white shadow-[var(--shadow-lift)]">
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
      <div className="anim-sheet mx-auto flex max-w-md items-center gap-3 rounded-xl bg-ink py-2 pr-2 pl-5 text-paper shadow-[var(--shadow-lift)]">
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
  const soft = 'text-[#aab2c0]'
  return (
    <footer className="no-print mt-20 bg-[#1b202b] pb-24 text-[#e8ebf0] lg:pb-0">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
        <div>
          <Logo light />
          <p className={cn('mt-4 max-w-xs text-[0.9375rem]', soft)}>{t('footer.blurb')}</p>
          <LanguageSwitch className="mt-5" />
        </div>
        {cols.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="text-[0.9375rem] font-semibold text-white">{col.title}</h2>
            <ul className="mt-3 space-y-1">
              {col.links.map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className={cn('inline-block py-1 text-[0.9375rem] underline-offset-4 transition-colors hover:text-white hover:underline', soft)}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className={cn('mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-5 text-sm', soft)}>
          <p>
            © {new Date().getFullYear()} {brand}. {t('footer.rights')}
          </p>
          <p className="flex flex-wrap gap-x-5 gap-y-1">
            <Link to="/terms" className="hover:text-white hover:underline">
              {t('footer.terms')}
            </Link>
            <Link to="/privacy" className="hover:text-white hover:underline">
              {t('footer.privacy')}
            </Link>
            <span>{site.contact.address[lang]}</span>
          </p>
        </div>
        {site.demo && <p className="mx-auto max-w-6xl px-4 pb-6 text-sm text-[#8d96a5]">{t('footer.sampleNote')}</p>}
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
