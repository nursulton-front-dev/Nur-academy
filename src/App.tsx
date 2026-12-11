import { lazy, useEffect } from 'react';
import {
  createBrowserRouter,
  createRoutesFromElements,
  RouterProvider,
  Route,
  Navigate,
  Outlet,
  useLocation
} from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { trackPageView, trackYmHit } from './lib/analytics';
import { Layout } from './components/Layout';
import { ProtectedRoute, RootRedirect } from './components/ProtectedRoute';
import { AdminRoute } from './components/AdminRoute';

// Existing routes
import Login from './pages/Login';
import Signup from './pages/Signup';
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const CourseCatalog = lazy(() => import('./pages/CourseCatalog'));
const CourseDetails = lazy(() => import('./pages/CourseDetails'));
const MyLearning = lazy(() => import('./pages/MyLearning'));
const Lesson = lazy(() => import('./pages/Lesson'));

// Course section components
import CourseLayout from './components/CourseLayout';
const AttestatsiyaLesson = lazy(() => import('./pages/AttestatsiyaLesson'));
const AttestatsiyaTests = lazy(() => import('./pages/AttestatsiyaTests'));
const AttestatsiyaMockExams = lazy(() => import('./pages/AttestatsiyaMockExams'));
const AttestatsiyaExam = lazy(() => import('./pages/AttestatsiyaExam'));
const AttestatsiyaExamResult = lazy(() => import('./pages/AttestatsiyaExamResult'));
const DevStatus = lazy(() => import('./pages/DevStatus'));
const Diagnostic = lazy(() => import('./pages/Diagnostic'));
const AttestatsiyaOnboarding = lazy(() => import('./pages/AttestatsiyaOnboarding'));
const Certificates = lazy(() => import('./pages/Certificates'));
const ErrorNotebook = lazy(() => import('./pages/ErrorNotebook'));
const Konspektlar = lazy(() => import('./pages/Konspektlar'));
const Pricing = lazy(() => import('./pages/Pricing'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));
const AttestatsiyaResults = lazy(() => import('./pages/AttestatsiyaResults'));
const Feedback = lazy(() => import('./pages/Feedback'));
import NotFound from './pages/NotFound';
import ErrorBoundary from './components/ErrorBoundary';
import { PublicOnlyRoute } from './components/PublicOnlyRoute';

// Generic legacy redirect: /attestatsiya/<rest> → /kurs/attestatsiya/<rest>,
// preserving the subpath + query so old links and bookmarks keep working.
function LegacyAttestatsiyaRedirect() {
  const { pathname, search } = useLocation();
  const target = pathname.replace(/^\/attestatsiya/, '/kurs/attestatsiya') + search;
  return <Navigate to={target} replace />;
}

// Layout wrapper that fires a page_view on every route change.
// Returns <Outlet> so all child routes render normally.
function RouteTracker() {
  const { pathname } = useLocation();
  useEffect(() => {
    trackPageView(pathname);
    trackYmHit(pathname);
  }, [pathname]);
  return <Outlet />;
}

// Data router (createBrowserRouter) is required for useBlocker — used to guard
// against losing in-progress test answers on navigation.
//
// Two distinct shells:
//  - <Layout>: PUBLIC chrome (topbar with Kirish / Roʻyxatdan oʻtish + footer).
//    Wraps public pages and focus-mode exam screens.
//  - <CourseLayout>: INTERNAL AppShell (sidebar + app topbar). Slug-driven —
//    works for ANY course under /kurs/:slug, including /obuna.
const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<RouteTracker />} errorElement={<ErrorBoundary />}>
      {/* ───────── Strict sign-in mode ─────────
          Public: sign-in, sign-up, password recovery/reset (+ the OAuth / e-mail confirmation return,
          which lands on the protected target and waits in ProtectedRoute until the session is read).
          Everything else — catalog, pricing, lessons, previews, 404 — needs a session. */}
      <Route element={<Layout />}>
        <Route path="/" element={<RootRedirect />} />
        <Route element={<PublicOnlyRoute />}>
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />
        </Route>
        {/* Outside PublicOnlyRoute: a recovery session must still be able to request a new link. */}
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route path="register" element={<Navigate to="/signup" replace />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="courses" element={<CourseCatalog />} />
          <Route path="courses/:id" element={<CourseDetails />} />
          <Route path="feedback" element={<Feedback />} />
          <Route path="dev-status" element={<DevStatus />} />
          <Route path="project-status" element={<DevStatus />} />
          <Route path="pricing" element={<Pricing />} />
          <Route path="dashboard" element={<MyLearning />} />
          <Route path="certificates" element={<Certificates />} />
          <Route path="learn/:lessonId" element={<Lesson />} />
          {/* Admin-only: non-admin → /dashboard */}
          <Route element={<AdminRoute />}>
            <Route path="admin" element={<AdminPanel />} />
          </Route>
          {/* Focus-mode onboarding — single-screen, no sidebar */}
          <Route path="kurs/:slug/onboarding" element={<AttestatsiyaOnboarding />} />
        </Route>

        {/* ───────── INTERNAL APP SHELL (slug-driven sidebar + app topbar) ───────── */}
        <Route path="kurs/:slug" element={<CourseLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="natija" element={<AttestatsiyaResults />} />
          <Route path="dars/:id" element={<AttestatsiyaLesson />} />
          {/* Same header as every internal page; the course layout hides its sidebar for lessons and running tests. */}
          <Route path="diagnostika" element={<Diagnostic />} />
          <Route path="imtihon/:id" element={<AttestatsiyaExam />} />
          <Route path="testlar" element={<AttestatsiyaTests />} />
          <Route path="konspektlar" element={<Konspektlar />} />
          <Route path="imtihon" element={<AttestatsiyaMockExams />} />
          <Route path="imtihon/:id/natija" element={<AttestatsiyaExamResult />} />
          <Route path="xatolar" element={<ErrorNotebook />} />
          <Route path="obuna" element={<Pricing />} />
        </Route>

        {/* ───────── LEGACY redirects: /attestatsiya/* → /kurs/attestatsiya/* ───────── */}
        <Route path="attestatsiya" element={<Navigate to="/kurs/attestatsiya" replace />} />
        <Route path="attestatsiya/*" element={<LegacyAttestatsiyaRedirect />} />

        {/* ───────── Catch-all → custom 404 (guests are sent to sign-in first) ───────── */}
        <Route element={<Layout />}>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Route>
  )
);

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ThemeProvider>
  );
}
