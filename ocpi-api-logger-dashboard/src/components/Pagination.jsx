import { ArrowLeft, ArrowRight } from 'lucide-react';

export default function Pagination({
  page = 1,
  limit = 25,
  total = 0,
  totalPages = 1,
  onPageChange,
  disabled = false,
}) {
  const safeTotal = typeof total === 'number' && !Number.isNaN(total) ? Math.max(0, total) : 0;
  const safeTotalPages =
    typeof totalPages === 'number' && totalPages > 0
      ? totalPages
      : Math.max(1, Math.ceil(safeTotal / limit));
  const safePage = Math.min(Math.max(1, page), safeTotalPages);

  const startItem = safeTotal === 0 ? 0 : (safePage - 1) * limit + 1;
  const endItem = Math.min(safePage * limit, safeTotal);

  // Generate page numbers with ellipses matching reference: [1, 2, '..', 602]
  const pageItems = [];
  if (safeTotalPages <= 7) {
    for (let i = 1; i <= safeTotalPages; i++) {
      pageItems.push(i);
    }
  } else {
    if (safePage === 1) {
      pageItems.push(1, 2, '..', safeTotalPages);
    } else if (safePage === 2) {
      pageItems.push(1, 2, 3, '..', safeTotalPages);
    } else if (safePage === 3) {
      pageItems.push(1, 2, 3, 4, '..', safeTotalPages);
    } else if (safePage === safeTotalPages) {
      pageItems.push(1, '..', safeTotalPages - 1, safeTotalPages);
    } else if (safePage === safeTotalPages - 1) {
      pageItems.push(1, '..', safeTotalPages - 2, safeTotalPages - 1, safeTotalPages);
    } else {
      pageItems.push(1, '..', safePage - 1, safePage, safePage + 1, '..', safeTotalPages);
    }
  }

  return (
    <div
      data-testid="pagination"
      className="flex flex-wrap items-center justify-between border-t border-border bg-[#18232F] px-6 py-3.5 select-none gap-3"
    >
      {/* Left Text: Showing 1-25 of 6017 */}
      <div className="text-xs text-[#7B8B9B]">
        Showing {startItem}-{endItem} of {safeTotal}
      </div>

      {/* Right Controls: [ ← ] [ 1 ] [ 2 ] [ .. ] [ 602 ] [ → ] */}
      <div className="flex items-center gap-1.5">
        {/* Previous Button */}
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1 || disabled}
          aria-label="Previous page"
          title="Previous page"
          className="flex h-8 w-8 items-center justify-center rounded border border-[#364655] bg-[#18232F] text-[#AAB7C4] hover:bg-[#202F3D] hover:text-white hover:border-[#FF1E2D]/60 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-[#18232F] disabled:hover:border-[#364655] disabled:hover:text-[#AAB7C4] transition-all cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
        </button>

        {/* Page Buttons & Ellipses */}
        {pageItems.map((item, idx) => {
          if (item === '..') {
            return (
              <span
                key={`ellipsis-${idx}`}
                className="flex h-8 min-w-[32px] items-center justify-center rounded border border-[#364655]/60 bg-[#18232F]/50 px-2 text-xs text-[#7B8B9B] select-none"
              >
                ..
              </span>
            );
          }

          const isActive = item === safePage;
          return (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              disabled={disabled}
              aria-current={isActive ? 'page' : undefined}
              aria-label={`Page ${item}`}
              className={`flex h-8 min-w-[32px] items-center justify-center rounded px-2.5 text-xs font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#FF1E2D] text-white shadow-sm'
                  : 'border border-[#364655] bg-[#18232F] text-[#AAB7C4] hover:bg-[#202F3D] hover:text-white hover:border-[#FF1E2D]/60'
              }`}
            >
              {item}
            </button>
          );
        })}

        {/* Next Button */}
        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= safeTotalPages || disabled}
          aria-label="Next page"
          title="Next page"
          className="flex h-8 w-8 items-center justify-center rounded border border-[#364655] bg-[#18232F] text-[#AAB7C4] hover:bg-[#202F3D] hover:text-white hover:border-[#FF1E2D]/60 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-[#18232F] disabled:hover:border-[#364655] disabled:hover:text-[#AAB7C4] transition-all cursor-pointer"
        >
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
