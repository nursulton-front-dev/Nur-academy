import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { fetchServerCompletedExams, getCompletedExams, mergeCompletedExams, type CompletedExams } from '../lib/examHistory';

/**
 * Finished topic tests / mock exams for the current learner: this device's
 * results immediately, merged with graded attempts from the server once loaded
 * (same rule as Natija va tahlil). A server failure keeps the local view.
 */
export function useCompletedExams(courseId: string | null | undefined): CompletedExams {
  const { user } = useAuth();
  const [exams, setExams] = useState<CompletedExams>(() => getCompletedExams());
  useEffect(() => {
    let active = true;
    const local = getCompletedExams();
    setExams(local);
    if (!user || !courseId) return;
    fetchServerCompletedExams(user.id, courseId)
      .then((server) => {
        if (active) setExams(mergeCompletedExams(local, server));
      })
      .catch((err: unknown) => console.error('[exams] server history unavailable:', err));
    return () => {
      active = false;
    };
  }, [user, courseId]);
  return exams;
}
