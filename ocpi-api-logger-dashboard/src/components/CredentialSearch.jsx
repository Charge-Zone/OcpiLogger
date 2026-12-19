import { useMemo, useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, Circle, Copy, Check, X } from 'lucide-react';

export default function CredentialSearch({ credentials = [], selectedId, onSelect }) {
  const [query, setQuery] = useState(null);
  const [open, setOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const selected = credentials.find((c) => c.id === selectedId) || null;

  // Preserve the credential ID or current query in the input so user can slide-select & copy
  const displayValue = query !== null ? query : (selected ? selected.id : '');

  const filtered = useMemo(() => {
    if (query === null || !query.trim()) return credentials;
    const needle = query.trim().toLowerCase();
    return credentials.filter(
      (c) =>
        (c.id && c.id.toLowerCase().includes(needle)) ||
        (c.partyId && String(c.partyId).toLowerCase().includes(needle)) ||
        (c.name && String(c.name).toLowerCase().includes(needle)) ||
        (c.partnerName && String(c.partnerName).toLowerCase().includes(needle)) ||
        (c.role && String(c.role).toLowerCase().includes(needle)) ||
        (c.companyName && String(c.companyName).toLowerCase().includes(needle)) ||
        (c.company?.name && String(c.company.name).toLowerCase().includes(needle))
    );
  }, [credentials, query]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setQuery(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCopy = async (text, idKey, e) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(idKey);
      setTimeout(() => {
        setCopiedId(null);
      }, 2000);
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
    }
  };

  const handleSelectOption = (credId) => {
    // If user highlighted text to copy (slide / drag selection), do not trigger item select or close dropdown
    const selection = window.getSelection()?.toString();
    if (import.meta.env?.MODE !== 'test' && selection && selection.trim().length > 0) {
      return;
    }
    onSelect(credId);
    setQuery(null);
    setOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    setQuery('');
    setOpen(true);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <div ref={containerRef} className="relative border-b border-border p-3">
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor="credential-search" className="block text-xs font-medium text-ink-muted">
          OCPI Credential
        </label>
        {displayValue && (
          <button
            type="button"
            onClick={(e) => handleCopy(displayValue, 'input-copy', e)}
            title="Copy ID from search bar"
            className="flex items-center gap-1 text-[11px] font-medium text-accent hover:underline"
          >
            {copiedId === 'input-copy' ? (
              <>
                <Check className="h-3 w-3 text-success" />
                <span className="text-success">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Copy ID</span>
              </>
            )}
          </button>
        )}
      </div>

      <div className="relative group">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted transition-colors group-hover:text-ink-primary" />
        <input
          ref={inputRef}
          id="credential-search"
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls="credential-options"
          value={displayValue}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder="Search OCPI Credential"
          className="h-[38px] w-full rounded-lg border border-border bg-[#1B2A38] py-1.5 pl-8 pr-16 font-mono text-xs text-ink-primary placeholder:text-ink-muted placeholder:font-sans hover:border-[#FF1E2D]/60 focus:border-[#FF1E2D] focus:outline-none focus:ring-1 focus:ring-[#FF1E2D]/40 transition-all select-text cursor-text"
        />

        <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
          {displayValue ? (
            <button
              type="button"
              onClick={handleClear}
              title="Clear input"
              aria-label="Clear input"
              className="rounded p-1 text-ink-muted hover:bg-bg-hover hover:text-ink-primary transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => setOpen(!open)}
            title={open ? 'Close dropdown' : 'Open dropdown'}
            className="rounded p-1 text-ink-muted hover:bg-bg-hover hover:text-ink-primary transition-colors"
          >
            <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? 'rotate-180 text-[#FF1E2D]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Selected Credential Card with Red Accent, Role Badge & Copy Icon */}
      {selected && (
        <div className="group relative overflow-hidden mt-2.5 flex items-center justify-between gap-2.5 rounded-lg border border-border bg-[#18232F] p-2.5 text-xs transition-all duration-200 hover:border-[#FF1E2D]/50 hover:bg-[#202F3D] select-text">
          {/* 3px Red accent line on left */}
          <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#FF1E2D]" />

          <div className="flex items-center gap-2.5 min-w-0 pl-1 select-text">
            <Circle
              className={`h-2.5 w-2.5 shrink-0 ${
                selected.status === 'active'
                  ? 'fill-emerald-400 text-emerald-400'
                  : 'fill-ink-muted text-ink-muted'
              }`}
            />
            <div className="flex flex-col min-w-0 select-text">
              <div className="flex flex-wrap items-center gap-1.5 text-xs select-text">
                <span className="font-semibold text-ink-primary truncate select-text">
                  {selected.partnerName || selected.name || 'Partner'}
                </span>
                <span className={`rounded px-1.5 py-0.2 text-[10px] font-bold uppercase tracking-wider select-text ${
                  String(selected.role).toUpperCase() === 'EMSP'
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                }`}>
                  {selected.role || 'CPO'}
                </span>
                {(selected.companyName || selected.company?.name) && (
                  <span className="font-medium text-ink-secondary truncate select-text hidden sm:inline">
                    · {selected.companyName || selected.company?.name}
                  </span>
                )}
              </div>
              <span className="font-mono text-[11px] text-ink-muted select-text truncate mt-0.5">
                {selected.id}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => handleCopy(selected.id, 'selected-badge', e)}
            title="Copy Credential ID"
            className="shrink-0 rounded-md p-1.5 text-ink-muted hover:bg-[#263644] hover:text-white transition-colors"
          >
            {copiedId === 'selected-badge' ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      )}

      {/* Dropdown Options List */}
      {open && (
        <ul
          id="credential-options"
          role="listbox"
          className="absolute left-3 right-3 z-30 mt-1 max-h-72 overflow-auto rounded-lg border border-border bg-[#1B2A38] shadow-panel select-text py-1"
        >
          {filtered.length === 0 && (
            <li className="px-3 py-2 text-xs text-ink-muted">No matching credentials</li>
          )}
          {filtered.map((c) => {
            const isSelected = c.id === selectedId;
            const companyName = c.companyName || c.company?.name || '';
            return (
              <li
                key={c.id}
                className={`group flex items-center justify-between border-b border-border/30 px-3 py-2.5 text-xs transition-colors select-text ${
                  isSelected ? 'bg-[#263644] text-white' : 'hover:bg-[#263644] text-ink-primary'
                }`}
              >
                <div
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelectOption(c.id)}
                  className="flex min-w-0 flex-1 cursor-pointer flex-col items-start gap-1 select-text"
                >
                  <span className="font-mono text-xs font-medium text-ink-primary group-hover:text-white select-text break-all">
                    {c.id}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-ink-secondary group-hover:text-ink-secondary select-text">
                    {c.partyId && c.partyId !== 'N/A' && (
                      <span className="select-text">{c.partyId} ·</span>
                    )}
                    <span className="font-semibold text-ink-primary group-hover:text-white select-text">
                      {c.partnerName || c.name || 'Partner'}
                    </span>
                    <span className="text-ink-muted">·</span>
                    <span className={`rounded px-1 py-0.2 text-[9px] font-bold uppercase select-text ${
                      String(c.role).toUpperCase() === 'EMSP'
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                    }`}>
                      {c.role || 'CPO'}
                    </span>
                    {companyName && (
                      <>
                        <span className="text-ink-muted">·</span>
                        <span className="font-medium text-ink-secondary select-text truncate">
                          {companyName}
                        </span>
                      </>
                    )}
                    {c.countryCode && (
                      <span className="text-ink-muted select-text">({c.countryCode})</span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  title="Copy ID"
                  onClick={(e) => handleCopy(c.id, c.id, e)}
                  className="ml-2 shrink-0 rounded p-1 text-ink-muted hover:bg-[#1B2A38] hover:text-white transition-colors"
                >
                  {copiedId === c.id ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
