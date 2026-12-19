import { RefreshCw } from 'lucide-react';

export default function Header({ onRefresh, refreshing, appName = 'OCPI API Logger', isLive = false }) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-bg-header px-6 select-none">
      {/* Application Title: 18px, weight 600 */}
      <div className="flex items-center gap-3">
        <span className="text-[18px] font-semibold text-ink-primary tracking-wide">
          {appName}
        </span>
        <span
          className={`flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-mono border ${
            isLive
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
              : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
          }`}
          title={
            isLive
              ? 'Connected to live MongoDB backend (http://localhost:5000)'
              : 'Backend server (http://localhost:5000) is offline or unreachable. Start the backend to view live logs.'
          }
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isLive ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
            }`}
          />
          <span>{isLive ? 'Live API' : 'Backend Offline'}</span>
        </span>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3">
        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            title="Refresh logs"
            aria-label="Refresh"
            className="btn-icon"
          >
            <RefreshCw
              className={`h-4 w-4 text-ink-secondary transition-colors ${
                refreshing ? 'animate-spin text-[#FF1E2D]' : 'hover:text-white'
              }`}
            />
          </button>
        )}
      </div>
    </header>
  );
}
