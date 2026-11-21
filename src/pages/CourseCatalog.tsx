import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { Seo } from '../components/Seo';
import { upcomingCourses } from '../data/upcomingCourses';
import { fetchPublishedCourses, type CourseMeta } from '../lib/courses';
import { useAuth } from '../contexts/AuthContext';
import { enrollmentService } from '../lib/enrollmentService';
import AvailableCourseCard from '../components/catalog/AvailableCourseCard';
import { useCourseVolumes } from '../hooks/useCourseVolume';
import UpcomingCourseCard from '../components/catalog/UpcomingCourseCard';
import { primaryAction } from '../components/app/actionStyles';

function matches(query: string, ...fields: Array<string | null | undefined>): boolean {
  return fields.some((f) => (f ?? '').toLowerCase().includes(query));
}

export default function CourseCatalog() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') ?? '';
  // The input owns its value; the URL follows it. Driving a controlled input
  // straight from the URL drops keystrokes, because router navigation is async.
  const [query, setQueryState] = useState(urlQuery);
  // Every value this page wrote to the URL. Late-arriving echoes of our own
  // writes are ignored; anything else (e.g. the topbar search) is adopted.
  const writtenByInput = useRef(new Set<string>([urlQuery]));
  const latestWritten = useRef(urlQuery);
  const [courses, setCourses] = useState<CourseMeta[]>([]);
  const [enrolledIds, setEnrolledIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const volumes = useCourseVolumes(courses.map((c) => c.id));

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);
    fetchPublishedCourses({ throwOnError: true })
      .then((list) => {
        if (active) setCourses(list);
      })
      .catch((err: unknown) => {
        console.error('[catalog] courses load failed:', err);
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  useEffect(() => {
    if (!user) {
      setEnrolledIds(new Set());
      return;
    }
    let active = true;
    enrollmentService.listEnrolledCourseIds(user.id).then((ids) => {
      if (active) setEnrolledIds(new Set(ids));
    });
    return () => {
      active = false;
    };
  }, [user]);

  // External URL changes (e.g. the topbar search) update the input.
  useEffect(() => {
    if (urlQuery === latestWritten.current) {
      // Our newest write has landed: older echoes can no longer arrive.
      writtenByInput.current = new Set([urlQuery]);
      return;
    }
    if (writtenByInput.current.has(urlQuery)) return;
    latestWritten.current = urlQuery;
    writtenByInput.current = new Set([urlQuery]);
    setQueryState(urlQuery);
  }, [urlQuery]);

  const setQuery = (value: string) => {
    setQueryState(value);
    latestWritten.current = value;
    if (value) writtenByInput.current.add(value);
    else writtenByInput.current = new Set(['']); // cleared: later external queries must apply
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set('q', value);
        else next.delete('q');
        return next;
      },
      { replace: true, preventScrollReset: true }
    );
  };

  const q = query.trim().toLowerCase();
  const filtered = useMemo(
    () => (q ? courses.filter((c) => matches(q, c.title, c.description)) : courses),
    [courses, q]
  );
  const upcoming = useMemo(
    () => (q ? upcomingCourses.filter((c) => matches(q, c.title, c.description)) : upcomingCourses),
    [q]
  );
  const nothingFound = !loading && !loadError && filtered.length === 0 && upcoming.length === 0;

  // Deep links such as /courses#rejadagi-kurslar scroll once content is in place.
  const { hash } = useLocation();
  useEffect(() => {
    if (!loading && hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [loading, hash]);

  return (
    <div className="na-sans bg-surface min-h-[calc(100dvh-4rem)]">
      <Seo
        title="Kurslar katalogi — attestatsiyaga tayyorgarlik"
        description="Informatika attestatsiyasiga tayyorlaning. Geografiya va ona tili boʻyicha rejalashtirilgan kurslar bilan tanishing."
        canonicalPath="/courses"
      />
      <div className="mx-auto w-full max-w-[1120px] px-4 sm:px-6 lg:px-8 py-7 sm:py-10 space-y-8 sm:space-y-10">
        <header className="space-y-4">
          <div className="space-y-1.5">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight">Kurslar katalogi</h1>
            <p className="text-sm sm:text-base text-text-secondary">
              Attestatsiyaga tayyorgarlik kurslari — ochiq va tayyorlanayotgan yoʻnalishlar.
            </p>
          </div>
          <form role="search" onSubmit={(e) => e.preventDefault()} className="relative max-w-xl">
            <label htmlFor="catalog-search" className="sr-only">Kurslarni qidirish</label>
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary pointer-events-none" aria-hidden />
            <input
              id="catalog-search"
              type="search"
              placeholder="Fan yoki kurs nomi, masalan: informatika"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoComplete="off"
              className="w-full pl-10 pr-11 py-3 bg-surface border border-border-card rounded-xl text-sm text-text-primary placeholder:text-text-secondary focus:ring-2 focus:ring-progress/30 focus:border-progress outline-none transition-[border-color,box-shadow] [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-hover"
                aria-label="Qidiruvni tozalash"
              >
                <X className="w-4 h-4" aria-hidden />
              </button>
            )}
          </form>
          <p className="sr-only" aria-live="polite">
            {loading ? '' : `${filtered.length} ta ochiq kurs, ${upcoming.length} ta rejadagi kurs topildi`}
          </p>
        </header>

        {loading && <div className="h-72 rounded-2xl bg-surface-hover animate-pulse" aria-label="Kurslar yuklanmoqda" />}

        {loadError && (
          <div role="alert" className="rounded-2xl border border-border-card p-8 text-center space-y-3">
            <h2 className="text-lg font-extrabold text-text-primary">Ochiq kurslarni yuklab boʻlmadi</h2>
            <p className="text-sm text-text-secondary">Internet aloqasini tekshirib, qayta urinib koʻring.</p>
            <button type="button" onClick={() => setAttempt((n) => n + 1)} className={primaryAction}>
              Qayta urinish
            </button>
          </div>
        )}

        {nothingFound && (
          <div className="rounded-2xl border border-dashed border-border-card p-10 text-center space-y-2">
            <h2 className="text-lg font-extrabold text-text-primary">Hech narsa topilmadi</h2>
            <p className="text-sm text-text-secondary max-w-md mx-auto">
              “{query}” boʻyicha ochiq yoki rejadagi kurs yoʻq. Boshqa soʻz bilan qidirib koʻring.
            </p>
          </div>
        )}

        {!loading && filtered.length > 0 && (
          <section aria-labelledby="open-courses-heading" className="space-y-4">
            <h2 id="open-courses-heading" className="text-lg font-extrabold text-text-primary">Ochiq kurslar</h2>
            {filtered.map((course) => (
              <React.Fragment key={course.id}>
                <AvailableCourseCard
                  course={course}
                  enrolled={enrolledIds.has(course.id)}
                  volume={volumes[course.id]}
                  onEnrolled={(id) => setEnrolledIds((prev) => new Set(prev).add(id))}
                />
              </React.Fragment>
            ))}
          </section>
        )}

        {!loading && q && filtered.length === 0 && upcoming.length > 0 && (
          <p className="rounded-xl bg-surface-hover px-4 py-3 text-sm text-text-secondary">
            Bu yoʻnalishda kurs hali ochilmagan — quyida u haqidagi maʼlumot.
          </p>
        )}

        {upcoming.length > 0 && (
          <section id="rejadagi-kurslar" aria-labelledby="upcoming-heading" className="space-y-4 scroll-mt-20">
            <div className="space-y-1">
              <h2 id="upcoming-heading" className="text-2xl font-extrabold text-text-primary">Rejadagi kurslar</h2>
              <p className="text-sm text-text-secondary">
                Bu yoʻnalishlar tayyorlanmoqda. Kursga yozilish ochilgach, shu yerda eʼlon qilinadi.
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {upcoming.map((c) => (
                <React.Fragment key={c.id}>
                  <UpcomingCourseCard course={c} />
                </React.Fragment>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
