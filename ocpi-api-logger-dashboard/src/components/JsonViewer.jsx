import { useState } from 'react';
import { Check, Copy, ChevronDown, ChevronRight } from 'lucide-react';
import { copyToClipboard, safeStringify } from '../utils/format';

function valueClass(value) {
  if (value === null) return 'text-[#FCA5A5]';
  switch (typeof value) {
    case 'string':
      return 'text-[#86EFAC]';
    case 'number':
      return 'text-[#FCD34D]';
    case 'boolean':
      return 'text-[#D8B4FE]';
    default:
      return 'text-[#F5F7FA]';
  }
}

function JsonNode({ nodeKey, value, depth }) {
  const isCollapsible = value !== null && typeof value === 'object';
  const [open, setOpen] = useState(depth < 2);

  if (!isCollapsible) {
    return (
      <div style={{ paddingLeft: depth * 16 }} className="leading-[1.75]">
        {nodeKey !== undefined && <span className="text-[#93C5FD]">"{nodeKey}"</span>}
        {nodeKey !== undefined && <span className="text-[#AAB7C4]">: </span>}
        <span className={valueClass(value)}>
          {typeof value === 'string' ? `"${value}"` : String(value)}
        </span>
      </div>
    );
  }

  const isArray = Array.isArray(value);
  const entries = isArray ? value.map((v, i) => [i, v]) : Object.entries(value);
  const bracketOpen = isArray ? '[' : '{';
  const bracketClose = isArray ? ']' : '}';

  if (entries.length === 0) {
    return (
      <div style={{ paddingLeft: depth * 16 }} className="leading-[1.75]">
        {nodeKey !== undefined && <span className="text-[#93C5FD]">"{nodeKey}"</span>}
        {nodeKey !== undefined && <span className="text-[#AAB7C4]">: </span>}
        <span className="text-[#AAB7C4]">
          {bracketOpen}
          {bracketClose}
        </span>
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{ paddingLeft: depth * 16 }}
        className="flex w-full items-start gap-1 leading-[1.75] text-left hover:bg-[#263644]/50 rounded-sm cursor-pointer group/node"
        aria-expanded={open}
      >
        {open ? (
          <ChevronDown className="mt-1 h-3 w-3 shrink-0 text-[#8493A1] group-hover/node:text-[#FF1E2D] transition-colors" />
        ) : (
          <ChevronRight className="mt-1 h-3 w-3 shrink-0 text-[#8493A1] group-hover/node:text-[#FF1E2D] transition-colors" />
        )}
        <span>
          {nodeKey !== undefined && <span className="text-[#93C5FD]">"{nodeKey}"</span>}
          {nodeKey !== undefined && <span className="text-[#AAB7C4]">: </span>}
          <span className="text-[#AAB7C4]">
            {bracketOpen}
            {!open && (
              <span className="italic text-[#718096] text-[11px]"> {entries.length} item{entries.length === 1 ? '' : 's'} </span>
            )}
            {!open && bracketClose}
          </span>
        </span>
      </button>
      {open && (
        <div>
          {entries.map(([k, v]) => (
            <JsonNode key={k} nodeKey={isArray ? undefined : k} value={v} depth={depth + 1} />
          ))}
          <div style={{ paddingLeft: depth * 16 }} className="text-[#AAB7C4] leading-[1.75]">
            {bracketClose}
          </div>
        </div>
      )}
    </div>
  );
}

export default function JsonViewer({
  data,
  emptyLabel = 'No data',
  label,
  isPrimary = false,
  collapsible = false,
  defaultCollapsed = false,
}) {
  const [copied, setCopied] = useState(false);
  const [sectionOpen, setSectionOpen] = useState(!defaultCollapsed);

  let parsedData = data;
  if (typeof data === 'string') {
    const trimmed = data.trim();
    if (
      (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
      (trimmed.startsWith('[') && trimmed.endsWith(']'))
    ) {
      try {
        parsedData = JSON.parse(trimmed);
      } catch {
        parsedData = data;
      }
    }
  }

  const handleCopy = async (e) => {
    e?.stopPropagation();
    const toCopy = typeof data === 'string' ? data : safeStringify(data);
    const ok = await copyToClipboard(toCopy);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const isEmpty =
    parsedData === undefined ||
    parsedData === null ||
    (typeof parsedData === 'string' && parsedData.trim() === '') ||
    (typeof parsedData === 'object' && Object.keys(parsedData).length === 0);

  return (
    <div
      className={`rounded-lg border border-[#364655] bg-[#141E29] overflow-hidden shadow-sm transition-all ${
        isPrimary ? 'ring-1 ring-[#364655]/60 hover:border-[#FF1E2D]/40' : ''
      }`}
    >
      {/* Section Header */}
      <div
        className={`flex h-[40px] items-center justify-between border-b border-[#364655] bg-[#1B2A38] px-3.5 select-none ${
          collapsible ? 'cursor-pointer hover:bg-[#202F3D] transition-colors' : ''
        }`}
        onClick={collapsible ? () => setSectionOpen((prev) => !prev) : undefined}
      >
        <div className="flex items-center gap-2">
          {collapsible && (
            <span className="text-[#8493A1]">
              {sectionOpen ? (
                <ChevronDown className="h-3.5 w-3.5 text-[#FF1E2D]" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 text-[#8493A1]" />
              )}
            </span>
          )}
          <span
            className={`font-semibold uppercase tracking-wider text-xs ${
              isPrimary ? 'text-[#F5F7FA] font-bold' : 'text-[#8493A1]'
            }`}
          >
            {label}
          </span>
          {isPrimary && (
            <span className="ml-1 rounded px-1.5 py-0.2 text-[9px] font-bold uppercase tracking-wider bg-[#FF1E2D]/15 text-[#FF1E2D] border border-[#FF1E2D]/30">
              Payload
            </span>
          )}
          {collapsible && !sectionOpen && (
            <span className="text-[11px] text-[#718096] italic font-normal">
              (click to expand)
            </span>
          )}
        </div>

        {/* Copy Button */}
        <button
          type="button"
          onClick={handleCopy}
          disabled={isEmpty}
          aria-label="Copy"
          title={`Copy ${label}`}
          className="group/btn relative overflow-hidden flex items-center gap-1.5 rounded-md border border-[#364655] bg-[#1B2A38] px-3 py-1 text-xs font-semibold text-[#AAB7C4] hover:bg-[#263644] hover:border-[#FF1E2D] hover:text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-[#8493A1] group-hover/btn:text-white transition-colors" />
              <span>Copy</span>
            </>
          )}
          {/* Subtle red bottom accent line on hover */}
          <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#FF1E2D] origin-left scale-x-0 group-hover/btn:scale-x-100 transition-transform duration-200" />
        </button>
      </div>

      {/* JSON Content Area */}
      {(!collapsible || sectionOpen) && (
        <div
          className={`overflow-auto px-4 py-3 font-mono leading-[1.75] bg-[#141E29] ${
            isPrimary ? 'text-[13px] min-h-[90px] max-h-[420px]' : 'text-xs max-h-64'
          }`}
        >
          {isEmpty ? (
            <p className="py-2.5 text-[#8493A1] italic text-xs">{emptyLabel}</p>
          ) : (
            <JsonNode value={parsedData} depth={0} />
          )}
        </div>
      )}
    </div>
  );
}
