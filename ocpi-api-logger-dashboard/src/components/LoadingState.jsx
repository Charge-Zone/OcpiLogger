export default function LoadingState({ rows = 6 }) {
  return (
    <div className="space-y-2 p-4" data-testid="loading-state" aria-live="polite" aria-busy="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-9 w-full rounded-md bg-gradient-to-r from-bg-surface via-bg-hover to-bg-surface bg-[length:800px_100%] animate-shimmer"
        />
      ))}
      <span className="sr-only">Loading…</span>
    </div>
  );
}
