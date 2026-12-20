import { lazy, Suspense, useEffect, type ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Layout } from './components/Layout'
import { useT } from './i18n'
import { useCurrentUser } from './store/useStore'
import Home from './pages/Home'
import Search from './pages/Search'
import AdDetail from './pages/AdDetail'

const PostAd = lazy(() => import('./pages/PostAd'))
const Account = lazy(() => import('./pages/Account'))
const Shortlist = lazy(() => import('./pages/Shortlist'))
const Compare = lazy(() => import('./pages/Compare'))
const SignIn = lazy(() => import('./pages/SignIn'))
const Packages = lazy(() => import('./pages/Packages'))
const Help = lazy(() => import('./pages/Help'))
const About = lazy(() => import('./pages/About'))
const ContactPage = lazy(() => import('./pages/Contact'))
const Legal = lazy(() => import('./pages/Legal'))
const NotFound = lazy(() => import('./pages/NotFound'))

/** Sends visitors to the sign-in page first, then back to where they were going */
function RequireAuth({ children }: { children: ReactNode }) {
  const user = useCurrentUser()
  const location = useLocation()
  if (!user) return <Navigate to={`/sign-in?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
  return <>{children}</>
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  const { lang, brand, t } = useT()

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = `${brand} | ${t('meta.title')}`
  }, [lang, brand, t])

  return (
    <Layout>
      <ScrollToTop />
      <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-24 text-ink-soft">{t('common.loading')}</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/ad/:id" element={<AdDetail />} />
          <Route path="/post" element={<RequireAuth><PostAd /></RequireAuth>} />
          <Route path="/post/:id" element={<RequireAuth><PostAd /></RequireAuth>} />
          <Route path="/account" element={<RequireAuth><Account /></RequireAuth>} />
          <Route path="/shortlist" element={<Shortlist />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/sign-in" element={<SignIn />} />
          <Route path="/packages" element={<Packages />} />
          <Route path="/help" element={<Help />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/terms" element={<Legal kind="terms" />} />
          <Route path="/privacy" element={<Legal kind="privacy" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Layout>
  )
}
