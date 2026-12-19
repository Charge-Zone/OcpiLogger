import { SearchX } from 'lucide-react';

export default function EmptyState({ onClear }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center" data-testid="empty-state">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-bg-hover">
        <SearchX className="h-6 w-6 text-ink-muted" strokeWidth={1.75} />
      </div>
      <p className="text-sm font-medium text-ink-primary">No logs found</p>
      <p className="mt-1 max-w-sm text-sm text-ink-secondary">
        Try searching with another Booking ID, Session ID, or Location ID.
      </p>
      {onClear && (
        <button
          type="button"
          onClick={onClear}
          className="mt-5 rounded-md border border-border bg-bg-surface px-3 py-1.5 text-sm font-medium text-ink-primary hover:bg-bg-hover transition-colors"
        >
          Clear search
        </button>
      )}
    </div>
  );
}
