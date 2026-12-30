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
const Messages = lazy(() => import('./pages/Messages'))
const Super = lazy(() => import('./pages/super/Super'))
const adminPages = () => import('./pages/admin/AdminPages')
const adminManage = () => import('./pages/admin/AdminManage')
const AdminHome = lazy(() => adminPages().then((m) => ({ default: m.AdminHome })))
const AdminPayments = lazy(() => adminPages().then((m) => ({ default: m.AdminPayments })))
const AdminAds = lazy(() => adminPages().then((m) => ({ default: m.AdminAds })))
const AdminRequests = lazy(() => adminPages().then((m) => ({ default: m.AdminRequests })))
const AdminMembers = lazy(() => adminPages().then((m) => ({ default: m.AdminMembers })))
const AdminReports = lazy(() => adminPages().then((m) => ({ default: m.AdminReports })))
const AdminCouples = lazy(() => adminManage().then((m) => ({ default: m.AdminCouples })))
const AdminBranches = lazy(() => adminManage().then((m) => ({ default: m.AdminBranches })))
const AdminStaff = lazy(() => adminManage().then((m) => ({ default: m.AdminStaff })))
const AdminSettings = lazy(() => adminManage().then((m) => ({ default: m.AdminSettings })))
const AdminExcel = lazy(() => adminManage().then((m) => ({ default: m.AdminExcel })))

/** Sends visitors to the sign-in page first, then back to where they were going */
function RequireAuth({ children }: { children: ReactNode }) {
  const user = useCurrentUser()
  const location = useLocation()
  if (!user) return <Navigate to={`/sign-in?mode=register&next=${encodeURIComponent(location.pathname + location.search)}`} replace />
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
          <Route path="/messages" element={<RequireAuth><Messages /></RequireAuth>} />
          <Route path="/messages/:id" element={<RequireAuth><Messages /></RequireAuth>} />
          {/* The admin pages check the signed-in person's role themselves (AdminShell) */}
          <Route path="/admin" element={<AdminHome />} />
          <Route path="/admin/payments" element={<AdminPayments />} />
          <Route path="/admin/ads" element={<AdminAds />} />
          <Route path="/admin/requests" element={<AdminRequests />} />
          <Route path="/admin/members" element={<AdminMembers />} />
          <Route path="/admin/reports" element={<AdminReports />} />
          <Route path="/admin/couples" element={<AdminCouples />} />
          <Route path="/admin/branches" element={<AdminBranches />} />
          <Route path="/admin/staff" element={<AdminStaff />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
          <Route path="/admin/excel" element={<AdminExcel />} />
          <Route path="/super" element={<Super />} />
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
