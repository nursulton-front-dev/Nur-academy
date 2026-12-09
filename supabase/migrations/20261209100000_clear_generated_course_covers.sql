-- Course covers are drawn by the app (SubjectCover, vector), not loaded as pictures.
-- Clears any cover_url that points to the removed generated images. Idempotent.
UPDATE public.courses
SET cover_url = NULL
WHERE cover_url LIKE '/images/landing/%'
   OR cover_url LIKE '/assets/brand/courses/%'
   OR cover_url LIKE '%course-geografiya%'
   OR cover_url LIKE '%course-ona-tili%'
   OR cover_url LIKE '%course-informatika%'
   OR cover_url LIKE '%course-tarix%';
