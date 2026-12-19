import { useEffect, useState } from 'react';
import { X, Copy, Check, Loader2, Terminal } from 'lucide-react';
import MethodBadge from './MethodBadge';
import StatusBadge from './StatusBadge';
import JsonViewer from './JsonViewer';
import { formatFullTimestamp, statusLabel, copyToClipboard, getStatusDetails } from '../utils/format';
import { generateCurlCommand } from '../utils/curl';
import { moduleLabelForKey } from '../data/mockModules';
import { getLogById } from '../utils/api';

function Field({ label, value, copyable }) {
  const [copied, setCopied] = useState(false);
  if (!value) return null;

  const handleCopy = async () => {
    const ok = await copyToClipboard(String(value));
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    }
  };

  return (
    <div className="group/field relative overflow-hidden flex flex-col justify-center rounded-lg border border-[#364655]/60 bg-[#141E29] p-2.5 transition-all hover:border-[#FF1E2D]/50 hover:bg-[#1B2A38]">
      <span className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#FF1E2D] origin-top scale-y-0 group-hover/field:scale-y-100 transition-transform duration-200" />
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#8493A1]">{label}</dt>
      <dd className="mt-1 flex items-center justify-between gap-2 font-mono text-[12px] text-[#F5F7FA]">
        <span className="truncate select-all" title={String(value)}>{value}</span>
        {copyable && (
          <button
            type="button"
            onClick={handleCopy}
            aria-label={`Copy ${label}`}
            title={`Copy ${label}`}
            className="shrink-0 rounded p-1 text-[#8493A1] hover:text-[#F5F7FA] hover:bg-[#263644] transition-colors cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        )}
      </dd>
    </div>
  );
}

export default function LogDetails({ log: initialLog, onClose }) {
  const [log, setLog] = useState(initialLog);
  const [loading, setLoading] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);
  const [showCurlPreview, setShowCurlPreview] = useState(false);
  const [copyError, setCopyError] = useState('');

  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  useEffect(() => {
    setLog(initialLog);
    if (initialLog?.id) {
      setLoading(true);
      getLogById(initialLog.id)
        .then((fullDoc) => {
          if (fullDoc) {
            setLog((prev) => ({
              ...prev,
              ...fullDoc,
              request: {
                ...prev?.request,
                ...fullDoc.request,
              },
              response: {
                ...prev?.response,
                ...fullDoc.response,
              },
            }));
          }
        })
        .finally(() => setLoading(false));
    }
  }, [initialLog]);

  if (!log) return null;

  const isError = log.response?.status >= 400;
  const statusInfo = getStatusDetails(log.response);

  // Extract Station ID and Charger ID from OCPI Locations URL
  let locationStationId = '';
  let locationChargerId = '';
  const fullUrl = log.request?.url || log.url || '';
  if (log.module === 'locations' && fullUrl) {
    const locMatch = fullUrl.match(/\/locations\/[^/]+\/[^/]+\/([^/?#]+)(?:\/([^/?#]+))?/i);
    if (locMatch) {
      locationStationId = locMatch[1] || '';
      locationChargerId = locMatch[2] || '';
    }
  }

  const handleCopyUrl = async () => {
    if (!fullUrl) return;
    const ok = await copyToClipboard(fullUrl);
    if (ok) {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1500);
    }
  };

  const curlCommand = generateCurlCommand(log.request);

  const handleCopyCurl = async () => {
    if (!curlCommand) return;
    try {
      const ok = await copyToClipboard(curlCommand);
      if (ok) {
        setCopiedCurl(true);
        setCopyError('');
        setTimeout(() => setCopiedCurl(false), 1500);
      } else {
        setCopyError('Unable to access clipboard. Please copy manually from the preview below.');
        setShowCurlPreview(true);
      }
    } catch {
      setCopyError('Unable to access clipboard. Please copy manually from the preview below.');
      setShowCurlPreview(true);
    }
  };

  return (
    <div className="fixed inset-0 z-30 flex justify-end" role="dialog" aria-modal="true" aria-label="Log details">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close details"
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-[2px] transition-opacity"
      />

      {/* Side Drawer Container */}
      <div className="relative flex h-full w-full max-w-2xl flex-col border-l border-[#364655] bg-[#1B2A38] shadow-2xl overflow-hidden">
        {/* Sticky Panel Header */}
        <div className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between border-b border-[#364655] bg-[#1B2A38] px-6 select-none">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[16px] font-semibold text-[#F5F7FA] tracking-wide">Log Details</h2>
            {loading && <Loader2 className="h-4 w-4 animate-spin text-[#FF1E2D]" />}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="group flex h-8 w-8 items-center justify-center rounded-md text-[#8493A1] hover:bg-[#263644] hover:text-[#FF1E2D] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4 transition-transform group-hover:scale-110" />
          </button>
        </div>

        {/* Scrollable Content Body with Request and Response Prioritized */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* SECTION 1: REQUEST (Primary Priority) */}
          <section className="space-y-3.5">
            <div className="flex items-center justify-between border-b border-[#364655]/60 pb-2">
              <div className="flex items-center gap-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#F5F7FA]">
                  1. Request
                </h3>
                <MethodBadge method={log.request?.method} />
              </div>

              {/* cURL Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowCurlPreview((prev) => !prev)}
                  aria-label="Preview cURL command"
                  title="Inspect cURL command"
                  className={`group/btn relative overflow-hidden flex items-center gap-1.5 rounded-md border border-[#364655] bg-[#1B2A38] px-2.5 py-1 text-xs font-semibold text-[#AAB7C4] hover:bg-[#263644] hover:border-[#FF1E2D] hover:text-white transition-all cursor-pointer ${
                    showCurlPreview ? 'border-[#FF1E2D] text-white bg-[#263644]' : ''
                  }`}
                >
                  <Terminal className="h-3.5 w-3.5 text-[#8493A1] group-hover/btn:text-white transition-colors" />
                  <span>{showCurlPreview ? 'Hide cURL' : 'Preview cURL'}</span>
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#FF1E2D] origin-left scale-x-0 group-hover/btn:scale-x-100 transition-transform duration-200" />
                </button>

                <button
                  type="button"
                  onClick={handleCopyCurl}
                  aria-label="Copy cURL"
                  title="Copy cURL command"
                  className="group/btn relative overflow-hidden flex items-center gap-1.5 rounded-md border border-[#364655] bg-[#1B2A38] px-2.5 py-1 text-xs font-semibold text-[#AAB7C4] hover:bg-[#263644] hover:border-[#FF1E2D] hover:text-white transition-all shrink-0 cursor-pointer"
                >
                  {copiedCurl ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Terminal className="h-3.5 w-3.5 text-[#8493A1] group-hover/btn:text-white transition-colors" />
                      <span>Copy cURL</span>
                    </>
                  )}
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#FF1E2D] origin-left scale-x-0 group-hover/btn:scale-x-100 transition-transform duration-200" />
                </button>
              </div>
            </div>

            {/* Error Message if clipboard access fails */}
            {copyError && (
              <div className="rounded-md border border-rose-500/50 bg-rose-950/40 px-3 py-2 text-xs text-rose-300">
                {copyError}
              </div>
            )}

            {/* Optional cURL Command Preview */}
            {showCurlPreview && (
              <div
                data-testid="curl-preview-box"
                className="rounded-lg border border-[#364655] bg-[#141E29] p-3.5 space-y-2.5 shadow-inner"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Terminal className="h-4 w-4 text-[#FF1E2D]" />
                    <span className="text-xs font-semibold text-[#F5F7FA]">cURL Command Preview</span>
                    <span className="rounded bg-[#202F3D] px-2 py-0.5 text-[10px] font-mono text-emerald-400 border border-[#364655]">
                      Tokens Redacted
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyCurl}
                      aria-label="Copy cURL from preview"
                      title="Copy cURL"
                      className="group/btn relative overflow-hidden flex items-center gap-1.5 rounded border border-[#364655] bg-[#1B2A38] px-2.5 py-1 text-xs font-semibold text-[#AAB7C4] hover:bg-[#263644] hover:border-[#FF1E2D] hover:text-white transition-all cursor-pointer"
                    >
                      {copiedCurl ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" />
                          <span className="text-emerald-400">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3 text-[#8493A1] group-hover/btn:text-white transition-colors" />
                          <span>Copy cURL</span>
                        </>
                      )}
                      <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#FF1E2D] origin-left scale-x-0 group-hover/btn:scale-x-100 transition-transform duration-200" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCurlPreview(false)}
                      aria-label="Close preview"
                      title="Close preview"
                      className="rounded p-1 text-[#8493A1] hover:text-[#F5F7FA] hover:bg-[#263644] transition-colors cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="relative rounded-md border border-[#364655]/70 bg-[#0E1620] p-3 overflow-x-auto">
                  <pre className="font-mono text-xs leading-relaxed text-[#AAB7C4] whitespace-pre select-all">
                    {curlCommand}
                  </pre>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#8493A1]">
                  <p className="flex items-center gap-1.5">
                    <span className="text-amber-400 font-semibold">Note:</span>
                    <span>Replace <code className="text-emerald-400 font-mono bg-[#1B2A38] px-1 py-0.5 rounded">&lt;REDACTED_TOKEN&gt;</code> with your credentials before executing in terminal or Postman.</span>
                  </p>
                </div>
              </div>
            )}

            {/* Request URL Box with Copy Button */}
            <div className="group relative overflow-hidden flex items-center justify-between rounded-lg border border-[#364655] bg-[#141E29] p-3 transition-all hover:border-[#FF1E2D]/60">
              <span className="font-mono text-xs text-[#AAB7C4] select-all break-all pr-2" title={fullUrl}>
                {fullUrl}
              </span>
              {fullUrl && (
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  aria-label="Copy Request URL"
                  title="Copy Request URL"
                  className="group/btn relative overflow-hidden flex items-center gap-1.5 rounded-md border border-[#364655] bg-[#1B2A38] px-2.5 py-1 text-xs font-semibold text-[#AAB7C4] hover:bg-[#263644] hover:border-[#FF1E2D] hover:text-white transition-all shrink-0 cursor-pointer"
                >
                  {copiedUrl ? (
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
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#FF1E2D] origin-left scale-x-0 group-hover/btn:scale-x-100 transition-transform duration-200" />
                </button>
              )}
            </div>

            {/* Request Payloads: Request Body visually FIRST and prominent, Headers secondary */}
            <div className="flex flex-col space-y-3">
              {/* Request Headers in DOM (index 0) - order-2 visually places it second */}
              <div className="order-2">
                <JsonViewer
                  label="Headers"
                  data={log.request?.headers}
                  emptyLabel="No headers"
                  collapsible
                  defaultCollapsed
                />
              </div>

              {/* Request Body in DOM (index 1) - order-1 visually places it first */}
              <div className="order-1">
                <JsonViewer
                  label="Request Body"
                  data={log.request?.data}
                  emptyLabel="No request body available"
                  isPrimary
                />
              </div>
            </div>
          </section>

          {/* SECTION 2: RESPONSE (Primary Priority) */}
          <section className="space-y-3.5">
            <div className="flex items-center gap-2.5 border-b border-[#364655]/60 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#F5F7FA]">
                2. Response
              </h3>
              <StatusBadge status={log.response?.status} />
              {statusInfo.status !== null && (
                <span
                  className={`font-mono text-xs font-semibold ${
                    statusInfo.isSuccess ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                  title={statusInfo.fullMessage}
                >
                  {statusInfo.message}
                </span>
              )}
            </div>

            {/* Error Banner when response is an error */}
            {isError && (
              <div
                data-testid="error-banner"
                className="rounded-lg border border-[#FCA5A5]/40 bg-[#4A2528] p-3.5 text-xs text-[#FCA5A5] shadow-sm"
              >
                <div className="flex items-center gap-2 font-semibold">
                  <span>Error {log.response?.status}</span>
                  {statusInfo.standardName && <span>· {statusInfo.standardName}</span>}
                  {log.response?.data?.status_message && (
                    <span>· {log.response?.data?.status_message}</span>
                  )}
                </div>
                <p className="mt-1.5 font-mono text-xs break-all text-[#FCA5A5]/90">
                  {statusInfo.apiMessage ||
                    log.response?.data?.message ||
                    log.response?.data?.status_message ||
                    'An error response was returned for this OCPI call.'}
                </p>
              </div>
            )}

            {/* Response Payloads: Response Body visually FIRST and prominent, Headers secondary */}
            <div className="flex flex-col space-y-3">
              {/* Response Headers in DOM (index 2) - order-2 visually places it second */}
              <div className="order-2">
                <JsonViewer
                  label="Headers"
                  data={log.response?.headers}
                  emptyLabel="No headers"
                  collapsible
                  defaultCollapsed
                />
              </div>

              {/* Response Body in DOM (index 3) - order-1 visually places it first */}
              <div className="order-1">
                <JsonViewer
                  label="Response Body"
                  data={log.response?.data}
                  emptyLabel="No response body available"
                  isPrimary
                />
              </div>
            </div>
          </section>

          {/* SECTION 3: OVERVIEW (Secondary, placed below Request & Response) */}
          <section className="rounded-xl border border-[#364655] bg-[#18232F] p-4.5 transition-all hover:border-[#364655]/90">
            <h3 className="mb-3.5 text-xs font-bold uppercase tracking-wider text-[#8493A1]">
              3. Overview
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
              <Field label="Document ID" value={log.id} copyable />
              <Field label="Module" value={moduleLabelForKey(log.module)} />
              <Field label="OCPI Credential" value={log.ocpiCredential} copyable />
              <Field label="Created At" value={formatFullTimestamp(log.createdAt)} />
              {log.updatedAt && (
                <Field label="Updated At" value={formatFullTimestamp(log.updatedAt)} />
              )}
            </dl>
          </section>

          {/* SECTION 4: RELATED IDENTIFIERS (when available) */}
          {(locationStationId ||
            locationChargerId ||
            log.charger ||
            log.booking ||
            log.sessionId ||
            log.tokenUid ||
            log.tariffId ||
            log.cdrId) && (
            <section className="rounded-xl border border-[#364655] bg-[#18232F] p-4.5 transition-all hover:border-[#364655]/90">
              <h3 className="mb-3.5 text-xs font-bold uppercase tracking-wider text-[#8493A1]">
                4. Related Identifiers
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
                <Field label="Booking ID" value={log.booking} copyable />
                {log.sessionId ? <Field label="Session ID" value={log.sessionId} copyable /> : null}
                {locationStationId ? (
                  <Field label="Station ID" value={locationStationId} copyable />
                ) : null}
                {locationChargerId ? (
                  <Field label="Charger ID (EVSE)" value={locationChargerId} copyable />
                ) : log.charger ? (
                  <Field label="Charger ID" value={log.charger} copyable />
                ) : null}
                {log.tokenUid ? <Field label="Token UID" value={log.tokenUid} copyable /> : null}
                {log.tariffId ? <Field label="Tariff ID" value={log.tariffId} copyable /> : null}
                {log.cdrId ? <Field label="CDR ID" value={log.cdrId} copyable /> : null}
              </dl>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
