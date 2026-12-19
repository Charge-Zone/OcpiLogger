import { useState, useRef, useEffect } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react';

const DAYS_OF_WEEK = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

function parseDate(str) {
  if (!str) return null;
  const parts = str.split('-');
  if (parts.length !== 3) return null;
  const y = Number(parts[0]);
  const m = Number(parts[1]) - 1;
  const d = Number(parts[2]);
  const dt = new Date(y, m, d);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

function formatDateDisplay(str) {
  const dt = parseDate(str);
  if (!dt) return '';
  return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function SingleDatePicker({ label, value, onChange, placeholder = 'Select date' }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const parsed = parseDate(value) || new Date();
  const [viewYear, setViewYear] = useState(parsed.getFullYear());
  const [viewMonth, setViewMonth] = useState(parsed.getMonth());

  useEffect(() => {
    if (value) {
      const dt = parseDate(value);
      if (dt) {
        setViewYear(dt.getFullYear());
        setViewMonth(dt.getMonth());
      }
    }
  }, [value]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const prevMonth = (e) => {
    e.stopPropagation();
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = (e) => {
    e.stopPropagation();
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

  const handleSelectDay = (day) => {
    const formatted = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    onChange(formatted);
    setIsOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange('');
    setIsOpen(false);
  };

  const handleSetToday = (e) => {
    e.stopPropagation();
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    onChange(`${y}-${m}-${d}`);
    setIsOpen(false);
  };

  const isCurrentMonthOct = viewMonth === 9; // October is 9

  return (
    <div className="relative inline-block" ref={containerRef}>
      {/* Input / Trigger with #1B2A38 background and animated #FF1E2D red accent line */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsOpen((prev) => !prev);
          }
        }}
        className={`group relative overflow-hidden flex h-[42px] items-center gap-2 rounded-lg border px-3.5 text-[13px] md:text-sm transition-all duration-200 cursor-pointer select-none bg-[#1B2A38] ${
          isOpen
            ? 'border-[#FF1E2D] text-ink-primary shadow-sm ring-1 ring-[#FF1E2D]/40'
            : value
            ? 'border-[#FF1E2D]/60 text-ink-primary shadow-sm'
            : 'border-border text-ink-secondary hover:border-[#FF1E2D]/50 hover:text-ink-primary'
        }`}
        title={`Click to open ${label} Calendar`}
        aria-label={`${label} date picker`}
      >
        <CalendarIcon className="h-3.5 w-3.5 shrink-0 text-[#FF1E2D]" />
        <span className="text-[11px] uppercase font-semibold text-ink-muted">{label}</span>
        <span className="font-mono text-xs text-ink-primary">
          {value ? formatDateDisplay(value) : placeholder}
        </span>
        {value && (
          <span
            role="button"
            tabIndex={0}
            onClick={handleClear}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                handleClear(e);
              }
            }}
            className="ml-1 rounded p-0.5 hover:bg-[#FF1E2D]/20 text-ink-muted hover:text-[#FF1E2D]"
            title={`Clear ${label} date`}
          >
            <X className="h-3 w-3" />
          </span>
        )}

        {/* Animated red accent line (#FF1E2D) */}
        <span
          className={`absolute bottom-0 left-0 right-0 h-[2px] bg-[#FF1E2D] transition-transform duration-300 ease-out origin-left ${
            isOpen || value ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
          }`}
        />
      </div>

      {/* Calendar Dropdown */}
      {isOpen && (
        <div className="absolute left-0 top-full z-50 mt-1.5 w-64 rounded-lg border border-border bg-[#1B2A38] p-3 shadow-2xl backdrop-blur-md">
          {/* Header */}
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-primary">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={prevMonth}
                aria-label="Previous month"
                className="rounded p-1 text-ink-muted hover:bg-bg-hover hover:text-ink-primary"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={nextMonth}
                aria-label="Next month"
                className="rounded p-1 text-ink-muted hover:bg-bg-hover hover:text-ink-primary"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Quick presets */}
          <div className="mb-2.5 flex items-center justify-between border-b border-border/60 pb-2 text-[11px]">
            <button
              type="button"
              onClick={handleSetToday}
              className="text-accent hover:underline font-medium"
            >
              Today
            </button>
            {!isCurrentMonthOct && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setViewMonth(9); // Jump to October
                }}
                className="text-ink-muted hover:text-ink-primary font-medium"
              >
                Jump to Oct
              </button>
            )}
            {value && (
              <button
                type="button"
                onClick={handleClear}
                className="text-danger hover:underline font-medium"
              >
                Clear
              </button>
            )}
          </div>

          {/* Weekday headers */}
          <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-medium text-ink-muted">
            {DAYS_OF_WEEK.map((d) => (
              <div key={d} className="py-0.5">
                {d}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-y-1 text-center text-xs">
            {/* Prev month fill */}
            {Array.from({ length: firstDayOfMonth }).map((_, i) => (
              <div
                key={`prev-${i}`}
                className="py-1 text-[10px] text-ink-muted/30"
              >
                {daysInPrevMonth - firstDayOfMonth + i + 1}
              </div>
            ))}

            {/* Days of current month */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const isSelected = value === dateStr;

              return (
                <button
                  type="button"
                  key={day}
                  onClick={() => handleSelectDay(day)}
                  className={`h-6 w-6 mx-auto flex items-center justify-center rounded-full text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#FF1E2D] text-white font-bold shadow-sm'
                      : 'hover:bg-[#FF1E2D] hover:text-white text-ink-primary'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
