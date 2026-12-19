import { Search, RotateCcw } from 'lucide-react';
import SingleDatePicker from './SingleDatePicker';
import FilterDropdown from './FilterDropdown';

const METHODS = ['all', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
const STATUSES = [
  { value: 'all', label: 'All statuses' },
  { value: 'success', label: 'Success (2xx/3xx)' },
  { value: 'error', label: 'Error (4xx/5xx)' },
];
const DATES = [
  { value: 'all', label: 'Quick Presets' },
  { value: 'today', label: 'Last 24h' },
  { value: '7d', label: 'Last 7 days' },
  { value: '15d', label: 'Last 15 days' },
  { value: '30d', label: 'Last 30 days' },
];

export default function LogSearch({ filters, onChange, module = '' }) {
  const hasActiveFilters =
    Boolean(filters.query) ||
    filters.method !== 'all' ||
    filters.status !== 'all' ||
    filters.date !== 'all' ||
    Boolean(filters.startDate) ||
    Boolean(filters.endDate);

  const update = (patch) => onChange({ ...filters, ...patch });

  const handleClearAll = () => {
    const reset = {
      query: '',
      method: 'all',
      status: 'all',
      date: 'all',
    };
    if ('startDate' in filters) reset.startDate = '';
    if ('endDate' in filters) reset.endDate = '';
    onChange(reset);
  };

  const placeholderText =
    module === 'locations'
      ? 'Search by Location ID, EVSE ID, Station ID, or Charger ID...'
      : module === 'commands-emsp' || module === 'commands'
        ? 'Search by Command ID, Session ID, Booking ID...'
        : module === 'sessions-emsp' || module === 'sessions'
          ? 'Search by Session ID, Booking ID, or Auth Ref...'
          : module === 'cdrs' || module === 'emsp-cdrs'
            ? 'Search by CDR ID, Session ID, or Booking ID...'
            : module === 'tariffs'
              ? 'Search by Tariff ID...'
              : module === 'tokens'
                ? 'Search by Token UID or Contract ID...'
                : module === 'credentials'
                  ? 'Search by Credential ID or Partner Name...'
                  : 'Search by Booking ID, Session ID, Location ID, Tariff ID, CDR ID...';

  return (
    <div className="border-b border-border bg-bg-surface p-4">
      {/* Primary Toolbar: Single Line on Desktop with Clean Filter & Calendar Separation */}
      <div className="flex flex-wrap lg:flex-nowrap items-center gap-2.5">
        {/* Search Input with Red Hover & Focus */}
        <div className="group relative overflow-hidden flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted transition-colors group-hover:text-ink-primary" />
          <input
            type="text"
            value={filters.query || ''}
            onChange={(e) => update({ query: e.target.value })}
            placeholder={placeholderText}
            aria-label="Search logs"
            className="h-[42px] w-full rounded-lg border border-border bg-[#1B2A38] py-2 pl-10 pr-4 text-[13px] md:text-sm text-ink-primary placeholder:text-ink-muted transition-all duration-200 hover:border-[#FF1E2D]/60 focus:border-[#FF1E2D] focus:outline-none focus:ring-1 focus:ring-[#FF1E2D]/50"
          />
          {/* Subtle animated red bottom accent on hover */}
          <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#FF1E2D] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
        </div>

        {/* Filter Dropdowns: Method, Status, Presets */}
        <div className="flex items-center gap-2 shrink-0">
          <FilterDropdown
            ariaLabel="Filter by HTTP method"
            value={filters.method || 'all'}
            options={METHODS}
            placeholder="Method (All)"
            onChange={(val) => update({ method: val })}
          />

          <FilterDropdown
            ariaLabel="Filter by response status"
            value={filters.status || 'all'}
            options={STATUSES}
            placeholder="All statuses"
            onChange={(val) => update({ status: val })}
          />

          <FilterDropdown
            ariaLabel="Filter by date preset"
            value={filters.date || 'all'}
            options={DATES}
            placeholder="Quick Presets"
            onChange={(val) => update({ date: val, startDate: '', endDate: '' })}
          />
        </div>

        {/* Subtle Visual Divider between Filters & Calendar */}
        <div className="hidden lg:block h-6 w-px bg-border/60 shrink-0" />

        {/* Calendar Group: From Date & To Date Pickers */}
        <div className="flex items-center gap-2 shrink-0">
          <SingleDatePicker
            label="From"
            value={filters.startDate || ''}
            placeholder="Pick date"
            onChange={(val) => update({ startDate: val, date: 'all' })}
          />

          <SingleDatePicker
            label="To"
            value={filters.endDate || ''}
            placeholder="Pick date"
            onChange={(val) => update({ endDate: val, date: 'all' })}
          />
        </div>

        {/* Clear Filters button */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearAll}
            title="Clear all active filters"
            className="group relative overflow-hidden flex h-[42px] shrink-0 items-center gap-1.5 rounded-lg border border-[#FF1E2D]/50 bg-[#18232F] px-3.5 text-xs font-semibold text-white hover:bg-[#202F3D] hover:border-[#FF1E2D] transition-all shadow-sm cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#FF1E2D]" />
            <span>Clear</span>
            <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#FF1E2D] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-200" />
          </button>
        )}
      </div>
    </div>
  );
}
