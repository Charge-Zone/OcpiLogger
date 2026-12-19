import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export default function FilterDropdown({
  value,
  options = [],
  onChange,
  ariaLabel,
  placeholder,
  className = '',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Normalize options to { value, label }
  const normalizedOptions = options.map((opt) => {
    if (typeof opt === 'string') {
      return {
        value: opt,
        label: opt === 'all' && placeholder ? placeholder : opt,
      };
    }
    return opt;
  });

  const selectedOption = normalizedOptions.find(
    (opt) => String(opt.value).toLowerCase() === String(value).toLowerCase()
  ) || normalizedOptions[0];

  const isFilterActive = value && value !== 'all';

  const handleSelect = (val) => {
    onChange(val);
    setIsOpen(false);
  };

  return (
    <div className={`relative inline-block ${className}`} ref={containerRef}>
      {/* Hidden native select for accessibility and automated test compatibility */}
      <select
        aria-label={ariaLabel}
        value={value || 'all'}
        onChange={(e) => onChange(e.target.value)}
        className="sr-only"
        tabIndex={-1}
      >
        {normalizedOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {/* Trigger Box with #1B2A38 background, subtle hover, and animated red accent line */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`group relative overflow-hidden flex h-[42px] items-center justify-between gap-2.5 rounded-lg border px-3.5 text-[13px] md:text-sm font-medium transition-all duration-200 cursor-pointer select-none bg-[#1B2A38] ${
          isOpen
            ? 'border-[#FF1E2D] text-ink-primary shadow-sm ring-1 ring-[#FF1E2D]/40'
            : isFilterActive
            ? 'border-[#FF1E2D]/60 text-ink-primary'
            : 'border-border text-ink-secondary hover:border-[#FF1E2D]/50 hover:text-ink-primary'
        }`}
      >
        <span className="truncate">
          {selectedOption ? selectedOption.label : placeholder || value}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-ink-muted transition-transform duration-200 shrink-0 ${
            isOpen ? 'rotate-180 text-[#FF1E2D]' : 'group-hover:text-ink-primary'
          }`}
        />

        {/* Animated red accent line (#FF1E2D) */}
        <span
          className={`absolute bottom-0 left-0 right-0 h-[2px] bg-[#FF1E2D] transition-transform duration-300 ease-out origin-left ${
            isOpen || isFilterActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
          }`}
        />
      </button>

      {/* Dropdown Menu when opened with Red (#FF1E2D) Hover Highlight */}
      {isOpen && (
        <ul
          role="listbox"
          className="absolute left-0 top-full z-50 mt-1.5 min-w-[170px] w-full max-h-60 overflow-y-auto rounded-lg border border-border bg-[#1B2A38] py-1 shadow-2xl backdrop-blur-md focus:outline-none"
        >
          {normalizedOptions.map((opt) => {
            const isSelected =
              String(opt.value).toLowerCase() === String(value).toLowerCase();
            return (
              <li key={opt.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(opt.value)}
                  className={`w-full text-left px-3.5 py-2 text-xs md:text-sm transition-colors duration-150 cursor-pointer flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-[#FF1E2D] text-white font-semibold'
                      : 'text-ink-primary hover:bg-[#FF1E2D] hover:text-white'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <Check className="h-3.5 w-3.5 text-white shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
