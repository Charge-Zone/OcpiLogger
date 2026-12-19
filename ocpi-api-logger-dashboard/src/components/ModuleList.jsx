import {
  MapPin,
  Zap,
  Terminal,
  Receipt,
  Tag,
  KeyRound,
  ShieldCheck,
  GitBranch,
  Layers,
} from 'lucide-react';
import { moduleLabelForKey } from '../data/mockModules';

const ICONS = {
  MapPin,
  Zap,
  Terminal,
  Receipt,
  Tag,
  KeyRound,
  ShieldCheck,
  GitBranch,
};

export default function ModuleList({ modules, selectedKey, onSelect, disabled }) {
  if (disabled) {
    return (
      <div className="px-4 py-8 text-center text-xs text-ink-muted" data-testid="module-list-disabled">
        Select a credential to see its modules.
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-2 py-3">
      <div className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
        OCPI MODULES
      </div>
      <ul className="space-y-1">
        {modules.map((m) => {
          const Icon = ICONS[m.icon] || Layers;
          const active = m.key === selectedKey;
          return (
            <li key={m.key}>
              <button
                type="button"
                onClick={() => onSelect(m.key)}
                aria-current={active ? 'true' : undefined}
                className={`group relative overflow-hidden flex w-full items-center justify-between rounded-md pl-3.5 pr-3 py-2 text-[14px] font-medium transition-all duration-150 cursor-pointer ${
                  active
                    ? 'bg-bg-hover text-white shadow-sm font-semibold'
                    : 'text-ink-secondary hover:bg-bg-hover hover:text-white'
                }`}
              >
                {/* 3px Red Accent Line on Left (always visible if active, animated on hover) */}
                <span
                  className={`absolute left-0 top-0 bottom-0 w-[3px] bg-[#FF1E2D] transition-transform duration-200 ease-out origin-top ${
                    active ? 'scale-y-100' : 'scale-y-0 group-hover:scale-y-100'
                  }`}
                />

                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      active ? 'text-[#FF1E2D]' : 'text-ink-muted group-hover:text-white'
                    }`}
                  />
                  <span className="truncate">{moduleLabelForKey(m.key)}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

