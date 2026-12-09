import { useEffect, useState } from 'react';
import { fetchCourseStructure } from '../lib/attestatsiyaCourse';
import { summarizeModules } from '../lib/courseSummary';

export interface CourseVolume {
  modules: number;
  lessons: number;
}

/**
 * Module / lesson counts for courses, from the same DB structure and
 * summarizeModules() the cabinet and course pages use — so the landing,
 * catalog and cabinet can never show different numbers.
 * Per course: undefined while loading, null if it could not be read.
 */
export function useCourseVolumes(courseIds: readonly string[]): Record<string, CourseVolume | null | undefined> {
  const [volumes, setVolumes] = useState<Record<string, CourseVolume | null>>({});
  const key = courseIds.join(',');
  useEffect(() => {
    let active = true;
    for (const id of key ? key.split(',') : []) {
      fetchCourseStructure(id)
        .then((modules) => {
          const s = summarizeModules(modules);
          if (active) setVolumes((prev) => ({ ...prev, [id]: { modules: s.moduleCount, lessons: s.totalLessons } }));
        })
        .catch((err: unknown) => {
          console.error('[course-volume] load failed for', id, err);
          if (active) setVolumes((prev) => ({ ...prev, [id]: null }));
        });
    }
    return () => {
      active = false;
    };
  }, [key]);
  return volumes;
}

/** "8 ta modul va 19 ta dars" when known; a number-free phrase otherwise. */
export function volumePhrase(volume: CourseVolume | null | undefined, fallback: string): string {
  return volume ? `${volume.modules} ta modul va ${volume.lessons} ta dars` : fallback;
}
