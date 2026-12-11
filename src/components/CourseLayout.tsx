import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Outlet, useLocation, useMatch, useParams, Navigate } from 'react-router-dom';
import RouteFallback from './RouteFallback';
import { X } from 'lucide-react';
import { learningEngineService } from '../lib/learningEngine';
import { useCourse } from '../lib/attestatsiyaCourse';
import { summarizeModules } from '../lib/courseSummary';
import { coursePath } from '../lib/courses';
import { enrollmentService } from '../lib/enrollmentService';
import { useAuth } from '../contexts/AuthContext';
import { CourseProvider, type CourseContextValue } from '../contexts/CourseContext';
import { useDismissable } from '../hooks/useDismissable';
import AppTopbar from './app/AppTopbar';
import CourseSidebar from './course/CourseSidebar';
import { Seo } from './Seo';
import { courseSeo } from '../lib/seo';

const DRAWER_ID = 'course-drawer';

export default function CourseLayout() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  // Lessons and running tests use the full window width: no module sidebar, no drawer, no menu button.
  const lessonMatch = useMatch('/kurs/:slug/dars/:id');
  const examMatch = useMatch('/kurs/:slug/imtihon/:id');
  const isLesson = lessonMatch !== null || examMatch !== null;
  const drawerRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const { course, courseId, title, modules, loading, error, notFound, reload } = useCourse(slug);

  // Auto-enroll: a signed-in user who opens a course they aren't enrolled in is
  // silently enrolled (free), so the course always shows up in /dashboard.
  const autoEnrolledFor = useRef<string | null>(null);
  useEffect(() => {
    if (!user || !courseId) return;
    if (autoEnrolledFor.current === courseId) return;
    autoEnrolledFor.current = courseId;
    enrollmentService.enroll(user.id, courseId, 'free').catch((err) => {
      console.error('CourseLayout auto-enroll failed:', err);
    });
  }, [user, courseId]);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  // aria-modal drawer: keep Tab / Shift+Tab inside it while open.
  const trapFocus = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab' || !drawerRef.current) return;
    const drawer: HTMLDivElement = drawerRef.current;
    const focusable: HTMLElement[] = Array.from(
      drawer.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter((el: HTMLElement) => el.offsetParent !== null);
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };
  useDismissable(drawerOpen, closeDrawer, drawerRef, menuButtonRef);

  // Close the drawer after navigation; move focus into it when it opens.
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);
  useEffect(() => {
    if (drawerOpen) drawerRef.current?.querySelector<HTMLElement>('button, a')?.focus();
  }, [drawerOpen]);

  const contextValue = useMemo<CourseContextValue>(
    () => ({
      slug,
      courseId: courseId ?? '',
      title,
      examDurationMinutes: course?.exam_duration_minutes ?? null,
      modules,
      summary: modules ? summarizeModules(modules) : null,
      loading,
      error,
      reload,
    }),
    [slug, courseId, title, course, modules, loading, error, reload]
  );

  if (notFound) {
    return <Navigate to="/courses" replace />;
  }

  const reviewCount = learningEngineService.getReviewQueue().length;
  const base = coursePath(slug);
  const seo = courseSeo(slug, title);
  const sidebar = (
    <CourseSidebar
      slug={slug}
      title={title}
      modules={modules ?? []}
      loading={loading}
      error={error}
      reviewCount={reviewCount}
      onNavigate={closeDrawer}
    />
  );

  return (
    <CourseProvider value={contextValue}>
      <Seo title={seo.title} description={seo.description} rawTitle={seo.rawTitle} canonicalPath={base} />
      {/* AppShell: viewport-locked; only <main> scrolls. */}
      <div className="h-dvh overflow-hidden flex flex-col bg-surface font-sans">
        <AppTopbar
          homeHref={base}
          onMenuClick={isLesson ? undefined : () => setDrawerOpen((v) => !v)}
          menuOpen={drawerOpen}
          menuControls={DRAWER_ID}
          menuButtonRef={menuButtonRef}
        />

        <div className="flex flex-1 min-h-0">
          {!isLesson && (
            <aside className="na-sans hidden md:block w-64 shrink-0 border-r border-border-card bg-surface overflow-y-auto h-full">
              {sidebar}
            </aside>
          )}

          {drawerOpen && !isLesson && (
            <div className="md:hidden fixed inset-0 z-50 bg-slate-950/45" aria-hidden={false}>
              <div
                ref={drawerRef}
                id={DRAWER_ID}
                role="dialog"
                aria-modal="true"
                aria-label="Kurs menyusi"
                onKeyDown={trapFocus}
                className="na-sans w-[min(18rem,86vw)] h-full bg-surface border-r border-border-card overflow-y-auto shadow-2xl"
              >
                <div className="flex justify-end p-2">
                  <button
                    type="button"
                    onClick={() => {
                      closeDrawer();
                      menuButtonRef.current?.focus();
                    }}
                    className="p-2.5 text-text-secondary hover:text-text-primary rounded-lg hover:bg-surface-hover"
                    aria-label="Menyuni yopish"
                  >
                    <X className="w-5 h-5" aria-hidden />
                  </button>
                </div>
                {sidebar}
              </div>
            </div>
          )}

          <main id="main-content" className={`flex-1 min-w-0 overflow-y-auto ${isLesson ? 'bg-surface-hover' : 'bg-surface'}`}>
            <Suspense fallback={<RouteFallback />}>
              <Outlet />
            </Suspense>
          </main>
        </div>
      </div>
    </CourseProvider>
  );
}
