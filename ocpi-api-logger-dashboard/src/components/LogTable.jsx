import { useState, useCallback } from 'react';
import { Copy, Check, Info } from 'lucide-react';
import MethodBadge from './MethodBadge';
import StatusBadge from './StatusBadge';
import { formatTimestamp, copyToClipboard, getStatusDetails } from '../utils/format';

export default function LogTable({ logs, onView }) {
  const [colWidths, setColWidths] = useState({
    method: 100,
    url: 440,
    status: 95,
    statusMessage: 220,
    time: 180,
    action: 85,
  });

  const [copiedUrlIndex, setCopiedUrlIndex] = useState(null);

  const startResize = useCallback((colKey, startX, startWidth) => {
    const onMouseMove = (e) => {
      const delta = e.clientX - startX;
      setColWidths((prev) => ({
        ...prev,
        [colKey]: Math.max(80, startWidth + delta),
      }));
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, []);

  const handleCopyUrl = async (url, idx) => {
    if (!url) return;
    const ok = await copyToClipboard(url);
    if (ok) {
      setCopiedUrlIndex(idx);
      setTimeout(() => setCopiedUrlIndex(null), 1200);
    }
  };

  return (
    <div className="overflow-x-auto w-full">
      <table className="w-full border-collapse text-sm table-fixed">
        <thead>
          <tr className="border-b border-border text-left text-xs font-semibold uppercase tracking-wider text-ink-muted bg-bg-th h-[42px]">
            {/* Method Column */}
            <th
              style={{ width: `${colWidths.method}px` }}
              className="relative select-none px-4 py-2.5 font-semibold text-xs uppercase tracking-wider"
            >
              <div className="flex items-center gap-1">
                <span>METHOD</span>
                <Info className="h-3 w-3 text-ink-muted/60" />
              </div>
              <div
                onMouseDown={(e) => {
                  e.preventDefault();
                  startResize('method', e.clientX, colWidths.method);
                }}
                className="absolute right-0 top-0 h-full w-1.5 cursor-col-resize hover:bg-accent/60 active:bg-accent transition-colors"
                title="Drag to resize"
              />
            </th>

            {/* URL Column (Excel-like Resizable) */}
            <th
              style={{ width: `${colWidths.url}px` }}
              className="relative select-none px-4 py-2.5 font-semibold text-xs uppercase tracking-wider"
            >
              <div className="flex items-center justify-between pr-2">
                <div className="flex items-center gap-1">
                  <span>URL</span>
                  <Info className="h-3 w-3 text-ink-muted/60" />
                </div>
                <span className="text-[10px] lowercase tracking-normal text-ink-muted/70 font-normal">
                  (drag to resize)
                </span>
              </div>
              <div
                onMouseDown={(e) => {
                  e.preventDefault();
                  startResize('url', e.clientX, colWidths.url);
                }}
                className="absolute right-0 top-0 h-full w-2 cursor-col-resize hover:bg-accent/70 active:bg-accent transition-colors bg-border/40"
                title="Drag to resize URL column width"
              />
            </th>

            {/* Status Column */}
            <th
              style={{ width: `${colWidths.status}px` }}
              className="relative select-none px-4 py-2.5 font-semibold text-xs uppercase tracking-wider"
            >
              <div className="flex items-center gap-1">
                <span>STATUS</span>
                <Info className="h-3 w-3 text-ink-muted/60" />
              </div>
              <div
                onMouseDown={(e) => {
                  e.preventDefault();
                  startResize('status', e.clientX, colWidths.status);
                }}
                className="absolute right-0 top-0 h-full w-1.5 cursor-col-resize hover:bg-accent/60 active:bg-accent transition-colors"
                title="Drag to resize"
              />
            </th>

            {/* Status Message Column */}
            <th
              style={{ width: `${colWidths.statusMessage}px` }}
              className="relative select-none px-4 py-2.5 font-semibold text-xs uppercase tracking-wider"
            >
              <div className="flex items-center gap-1">
                <span>STATUS MESSAGE</span>
                <Info className="h-3 w-3 text-ink-muted/60" />
              </div>
              <div
                onMouseDown={(e) => {
                  e.preventDefault();
                  startResize('statusMessage', e.clientX, colWidths.statusMessage);
                }}
                className="absolute right-0 top-0 h-full w-1.5 cursor-col-resize hover:bg-accent/60 active:bg-accent transition-colors"
                title="Drag to resize"
              />
            </th>

            {/* Time Column */}
            <th
              style={{ width: `${colWidths.time}px` }}
              className="relative select-none px-4 py-2.5 font-semibold text-xs uppercase tracking-wider"
            >
              <div className="flex items-center gap-1">
                <span>TIME</span>
                <Info className="h-3 w-3 text-ink-muted/60" />
              </div>
              <div
                onMouseDown={(e) => {
                  e.preventDefault();
                  startResize('time', e.clientX, colWidths.time);
                }}
                className="absolute right-0 top-0 h-full w-1.5 cursor-col-resize hover:bg-accent/60 active:bg-accent transition-colors"
                title="Drag to resize"
              />
            </th>

            {/* Action Column */}
            <th
              style={{ width: `${colWidths.action}px` }}
              className="px-4 py-2.5 font-semibold text-xs uppercase tracking-wider text-right"
            >
              <div className="flex items-center justify-end gap-1">
                <span>ACTION</span>
                <Info className="h-3 w-3 text-ink-muted/60" />
              </div>
            </th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log, idx) => {
            const fullUrl = log.request?.url || log.url || '';
            return (
              <tr
                key={log.id || log._id || idx}
                className="h-[52px] border-b border-border/40 bg-bg-row hover:bg-bg-hover transition-colors duration-150 group"
                data-testid="log-row"
              >
                {/* Method with 3px Red Accent Line on Left on Row Hover */}
                <td className="relative px-4 py-3">
                  <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#FF1E2D] origin-top scale-y-0 group-hover:scale-y-100 transition-transform duration-200" />
                  <MethodBadge method={log.request?.method} />
                </td>

                {/* Full URL with Excel-style Resizable Cell */}
                <td
                  style={{ width: `${colWidths.url}px`, maxWidth: `${colWidths.url}px` }}
                  className="group relative px-4 py-3 font-mono text-xs text-ink-secondary"
                >
                  <div className="flex flex-col gap-0.5 overflow-hidden">
                    <div className="flex items-center justify-between gap-2 overflow-hidden">
                      <span
                        className="truncate select-all text-xs font-mono text-ink-secondary group-hover:text-ink-primary transition-colors"
                        title={fullUrl}
                      >
                        {fullUrl}
                      </span>
                      {fullUrl && (
                        <button
                          type="button"
                          onClick={() => handleCopyUrl(fullUrl, idx)}
                          title="Copy full URL"
                          className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 p-1 rounded hover:bg-[#202F3D] text-ink-muted hover:text-ink-primary"
                        >
                          {copiedUrlIndex === idx ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                    {(log.booking || log.sessionId) && (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-ink-muted">
                        {log.booking && (
                          <div className="flex items-center gap-1.5">
                            <span className="font-sans font-medium text-[11px] uppercase tracking-wider text-ink-muted/80">
                              Booking:
                            </span>
                            <span className="font-mono text-xs font-semibold text-ink-primary select-all truncate" title={log.booking}>
                              {log.booking}
                            </span>
                          </div>
                        )}
                        {log.sessionId && log.sessionId !== log.booking && (
                          <div className="flex items-center gap-1.5">
                            <span className="font-sans font-medium text-[11px] uppercase tracking-wider text-ink-muted/80">
                              Session:
                            </span>
                            <span className="font-mono text-xs text-ink-secondary select-all truncate" title={log.sessionId}>
                              {log.sessionId}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </td>

                {/* Status Column */}
                <td
                  style={{ width: `${colWidths.status}px`, maxWidth: `${colWidths.status}px` }}
                  className="px-4 py-3"
                >
                  <StatusBadge status={log.response?.status} />
                </td>

                {/* Status Message Column */}
                <td
                  style={{ width: `${colWidths.statusMessage}px`, maxWidth: `${colWidths.statusMessage}px` }}
                  className="px-4 py-3"
                >
                  {(() => {
                    const statusInfo = getStatusDetails(log.response);
                    if (statusInfo.status === null) {
                      return <span className="text-ink-muted text-xs">—</span>;
                    }
                    return (
                      <div
                        className="overflow-hidden"
                        title={statusInfo.fullMessage}
                      >
                        <span
                          className={`truncate block font-mono text-xs select-all ${
                            statusInfo.isSuccess
                              ? 'text-emerald-400 font-medium'
                              : 'text-rose-400 font-medium'
                          }`}
                        >
                          {statusInfo.message}
                        </span>
                      </div>
                    );
                  })()}
                </td>

                {/* Time */}
                <td className="px-4 py-3 whitespace-nowrap font-mono text-xs text-ink-secondary group-hover:text-ink-primary transition-colors">
                  {formatTimestamp(log.createdAt)}
                </td>

                {/* Action with Red Accent View Button */}
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onView(log)}
                    className="group/btn relative overflow-hidden rounded-md border border-border bg-[#202F3D] px-3.5 py-1.5 text-xs font-semibold text-ink-primary shadow-sm hover:bg-[#263644] hover:text-white hover:border-[#FF1E2D] active:scale-95 transition-all cursor-pointer"
                  >
                    <span>View</span>
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#FF1E2D] origin-left scale-x-0 group-hover/btn:scale-x-100 transition-transform duration-200" />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
