export default function RouteFallback() {
  return (
    <div role="status" aria-live="polite" className="flex min-h-[40vh] items-center justify-center">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-nur-brand/30 border-t-nur-brand" aria-hidden />
      <span className="sr-only">Yuklanmoqda…</span>
    </div>
  );
}
