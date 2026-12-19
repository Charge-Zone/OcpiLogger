import { useEffect, useState, useCallback } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import LogSearch from '../components/LogSearch';
import LogTable from '../components/LogTable';
import LogDetails from '../components/LogDetails';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';
import { getCredentials, getModules, getLogs, isBackendConnected } from '../utils/api';
import { moduleLabelForKey } from '../data/mockModules';
import Pagination from '../components/Pagination';
import { RotateCcw, Layers } from 'lucide-react';

const DEFAULT_FILTERS = {
  query: '',
  method: 'all',
  status: 'all',
  date: 'all',
  specificDate: '',
  startDate: '',
  endDate: '',
};

export default function Dashboard() {
  const [credentials, setCredentials] = useState([]);
  const [selectedCredentialId, setSelectedCredentialId] = useState(null);
  const [isLive, setIsLive] = useState(false);

  const [modules, setModules] = useState([]);
  const [selectedModuleKey, setSelectedModuleKey] = useState(null);
  const [modulesLoading, setModulesLoading] = useState(false);

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);

  // Pagination state: page-based (25 per page)
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 25, total: 0, totalPages: 1 });

  const [activeLog, setActiveLog] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);

  // Load credentials on mount and on refresh.
  useEffect(() => {
    getCredentials().then((creds) => {
      setCredentials(creds);
      setIsLive(isBackendConnected());
    });
  }, [refreshTick]);

  // Load modules whenever the selected credential changes.
  useEffect(() => {
    if (!selectedCredentialId) {
      setModules([]);
      setSelectedModuleKey(null);
      return;
    }
    let cancelled = false;
    setModulesLoading(true);
    getModules(selectedCredentialId).then((data) => {
      if (cancelled) return;
      setModules(data);
      setSelectedModuleKey(data[0]?.key ?? null);
      setModulesLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [selectedCredentialId, refreshTick]);

  // Load logs whenever module/credential/filters/currentPage changes.
  useEffect(() => {
    if (!selectedCredentialId || !selectedModuleKey) {
      setLogs([]);
      setPagination({ page: 1, limit: 25, total: 0, totalPages: 1 });
      return;
    }
    let cancelled = false;
    setLogsLoading(true);
    getLogs(selectedModuleKey, selectedCredentialId, filters, currentPage).then((data) => {
      if (cancelled) return;
      setLogs(data);
      setPagination(
        data.pagination || {
          page: currentPage,
          limit: 25,
          total: data.length,
          totalPages: Math.max(1, Math.ceil(data.length / 25)),
        }
      );
      setLogsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [selectedCredentialId, selectedModuleKey, filters, currentPage, refreshTick]);

  const handleSelectCredential = useCallback((id) => {
    setSelectedCredentialId(id);
    setFilters(DEFAULT_FILTERS);
    setCurrentPage(1);
  }, []);

  const handleSelectModule = useCallback((key) => {
    setSelectedModuleKey(key);
    setFilters(DEFAULT_FILTERS);
    setCurrentPage(1);
  }, []);

  const handleFiltersChange = useCallback((newFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
  }, []);

  const handlePageChange = useCallback((newPage) => {
    setCurrentPage(newPage);
  }, []);

  const handleRefresh = useCallback(() => {
    setRefreshTick((t) => t + 1);
  }, []);

  const moduleLabel = selectedModuleKey ? moduleLabelForKey(selectedModuleKey) : null;

  const activeFilterCount =
    (Boolean(filters.query) ? 1 : 0) +
    (filters.method !== 'all' ? 1 : 0) +
    (filters.status !== 'all' ? 1 : 0) +
    (filters.date !== 'all' ? 1 : 0) +
    (Boolean(filters.startDate) ? 1 : 0) +
    (Boolean(filters.endDate) ? 1 : 0);

  const hasActiveFilters = activeFilterCount > 0;

  return (
    <div className="flex h-screen flex-col bg-bg">
      <Header
        onRefresh={handleRefresh}
        refreshing={logsLoading || modulesLoading}
        isLive={isLive}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          credentials={credentials}
          selectedCredentialId={selectedCredentialId}
          onSelectCredential={handleSelectCredential}
          modules={modules}
          selectedModuleKey={selectedModuleKey}
          onSelectModule={handleSelectModule}
        />

        <main className="flex flex-1 flex-col overflow-hidden bg-bg p-4 md:p-6">
          {!selectedCredentialId ? (
            <div className="flex flex-1 items-center justify-center rounded-xl border border-border bg-bg-surface px-6 text-center shadow-lg">
              <div className="max-w-md py-12">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-bg-elevated border border-border/60">
                  <Layers className="h-7 w-7 text-[#FF1E2D]" />
                </div>
                <h2 className="text-base font-semibold text-ink-primary">
                  Select an OCPI credential to begin
                </h2>
                <p className="mt-2 text-sm text-ink-secondary leading-relaxed">
                  Search by credential ID or party name in the sidebar to inspect real-time OCPI requests, payloads, and responses.
                </p>
              </div>
            </div>
          ) : modulesLoading ? (
            <div className="flex flex-1 flex-col rounded-xl border border-border bg-bg-surface p-6 shadow-lg overflow-hidden">
              <LoadingState rows={6} />
            </div>
          ) : (
            <div className="flex flex-1 flex-col rounded-xl border border-border bg-bg-surface shadow-lg overflow-hidden">
              {/* TOP HEADER: Module Title & Top Corner Clear All Filters Button */}
              <div className="flex flex-wrap items-center justify-between border-b border-border bg-bg-surface px-6 py-4 gap-3">
                <div>
                  <h1 className="text-2xl font-semibold tracking-tight text-ink-primary">
                    {moduleLabel}
                  </h1>
                  <p className="mt-0.5 text-xs md:text-sm text-ink-secondary">
                    OCPI {moduleLabel?.toLowerCase()} request and response logs
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleFiltersChange(DEFAULT_FILTERS)}
                  title="Clear all filters (Search, Methods, Status, From/To Dates)"
                  className={`group relative overflow-hidden flex h-[38px] items-center gap-2 rounded-lg px-3.5 text-xs font-semibold transition-all duration-200 cursor-pointer ${
                    hasActiveFilters
                      ? 'border border-[#FF1E2D]/60 bg-[#18232F] text-ink-primary hover:border-[#FF1E2D] hover:bg-[#202F3D]'
                      : 'border border-border bg-[#18232F] text-ink-muted hover:text-ink-primary hover:border-border-hover'
                  }`}
                >
                  <RotateCcw className={`h-3.5 w-3.5 transition-colors ${hasActiveFilters ? 'text-[#FF1E2D]' : ''}`} />
                  <span>Clear All Filters</span>
                  {hasActiveFilters && (
                    <span className="ml-1 rounded-full bg-[#FF1E2D] px-1.5 py-0.2 text-[10px] font-bold text-white leading-none">
                      {activeFilterCount}
                    </span>
                  )}
                  {/* Subtle red bottom accent line on hover */}
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#FF1E2D] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-200" />
                </button>
              </div>

              <LogSearch filters={filters} onChange={handleFiltersChange} module={selectedModuleKey} />

              <div className="flex flex-1 flex-col overflow-hidden min-h-0">
                <div className="flex-1 overflow-y-auto">
                  {logsLoading ? (
                    <LoadingState />
                  ) : logs.length === 0 ? (
                    <EmptyState onClear={() => handleFiltersChange(DEFAULT_FILTERS)} />
                  ) : (
                    <LogTable logs={logs} onView={setActiveLog} />
                  )}
                </div>

                {/* Pagination Toolbar */}
                {logs.length > 0 && (
                  <Pagination
                    page={pagination.page || currentPage}
                    limit={pagination.limit || 25}
                    total={pagination.total ?? logs.length}
                    totalPages={pagination.totalPages || 1}
                    onPageChange={handlePageChange}
                    disabled={logsLoading}
                  />
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {activeLog && <LogDetails log={activeLog} onClose={() => setActiveLog(null)} />}
    </div>
  );
}
