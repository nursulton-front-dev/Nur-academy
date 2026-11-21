import React, { createContext, useContext } from 'react';
import type { Module } from '../data/attestatsiyaMocks';
import type { CourseSummary } from '../lib/courseSummary';

/**
 * The course currently viewed under /kurs/:slug, provided by CourseLayout.
 * Pages read modules and the lesson summary from here instead of fetching
 * again, so the sidebar, course home and Natija va tahlil share one source.
 */
export interface CourseContextValue {
  slug: string;
  courseId: string;
  title: string;
  /** courses.exam_duration_minutes; null until loaded or when the column is missing. */
  examDurationMinutes: number | null;
  modules: Module[] | null;
  summary: CourseSummary | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

const CourseContext = createContext<CourseContextValue | null>(null);

export function CourseProvider({
  value,
  children,
}: {
  value: CourseContextValue;
  children: React.ReactNode;
}) {
  return <CourseContext.Provider value={value}>{children}</CourseContext.Provider>;
}

/** Returns the active course context, or null when rendered outside a CourseLayout. */
export function useCourseContext(): CourseContextValue | null {
  return useContext(CourseContext);
}
