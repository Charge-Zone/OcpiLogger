function includesCaseInsensitive(haystack, needle) {
  if (haystack === null || haystack === undefined) return false;
  return String(haystack).toLowerCase().includes(needle);
}

function matchesDeep(value, needle) {
  if (value === null || value === undefined) return false;
  if (typeof value === 'object') {
    return Object.values(value).some((v) => matchesDeep(v, needle));
  }
  return includesCaseInsensitive(value, needle);
}

/**
 * Returns true if `log` matches the free-text `query` against the fields a
 * support engineer would actually search by: id, booking, charger, module,
 * credential, request url/method/body, response body/status.
 */
export function logMatchesQuery(log, query) {
  if (!query || !query.trim()) return true;
  let needle = query.trim();

  if (log.module === 'locations') {
    if (/^https?:\/\//i.test(needle)) {
      try {
        const parsed = new URL(needle);
        const parts = parsed.pathname.split('/').filter(Boolean);
        if (parts.length > 0) needle = parts[parts.length - 1];
      } catch {
        // keep needle
      }
    }
    const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const locationRegex = new RegExp(
      `/locations/[^/]+/[^/]+/(?:${escaped}|[^/]+/${escaped})/?(?:[?#].*)?$`,
      'i'
    );
    const targetUrl = log.request?.url || log.url || '';
    return locationRegex.test(targetUrl);
  }

  const lower = needle.toLowerCase();
  return (
    includesCaseInsensitive(log.id, lower) ||
    includesCaseInsensitive(log.booking, lower) ||
    includesCaseInsensitive(log.sessionId, lower) ||
    includesCaseInsensitive(log.request?.booking, lower) ||
    includesCaseInsensitive(log.charger, lower) ||
    includesCaseInsensitive(log.request?.charger, lower) ||
    includesCaseInsensitive(log.module, lower) ||
    includesCaseInsensitive(log.ocpiCredential, lower) ||
    includesCaseInsensitive(log.request?.url, lower) ||
    includesCaseInsensitive(log.url, lower) ||
    includesCaseInsensitive(log.request?.method, lower) ||
    includesCaseInsensitive(log.response?.status, lower) ||
    matchesDeep(log.request?.data, lower) ||
    matchesDeep(log.response?.data, lower)
  );
}

/**
 * Applies the toolbar filters (method / status bucket / success-error / date / date range)
 * on top of the free-text query. All filters are ANDed together.
 */
export function filterLogs(
  logs,
  {
    query = '',
    method = 'all',
    status = 'all',
    date = 'all',
    startDate = '',
    endDate = '',
    specificDate = '',
  } = {}
) {
  let rangeStart = null;
  let rangeEnd = null;

  if (startDate || endDate) {
    let s = startDate?.trim() ? new Date(`${startDate.trim()}T00:00:00`) : null;
    let e = endDate?.trim() ? new Date(`${endDate.trim()}T23:59:59.999`) : null;
    if (s && e && !Number.isNaN(s.getTime()) && !Number.isNaN(e.getTime())) {
      if (s > e) {
        const temp = s;
        s = new Date(`${endDate.trim()}T00:00:00`);
        e = new Date(`${startDate.trim()}T23:59:59.999`);
      }
      rangeStart = s.getTime();
      rangeEnd = e.getTime();
    } else if (s && !Number.isNaN(s.getTime())) {
      rangeStart = s.getTime();
    } else if (e && !Number.isNaN(e.getTime())) {
      rangeEnd = e.getTime();
    }
  } else if (specificDate?.trim()) {
    const s = new Date(`${specificDate.trim()}T00:00:00`);
    const e = new Date(`${specificDate.trim()}T23:59:59.999`);
    if (!Number.isNaN(s.getTime())) {
      rangeStart = s.getTime();
      rangeEnd = e.getTime();
    }
  } else if (date !== 'all') {
    const days = { today: 1, '7d': 7, '15d': 15, '30d': 30, '90d': 90 }[date];
    if (days) {
      rangeStart = Date.now() - days * 24 * 60 * 60 * 1000;
    }
  }

  return logs.filter((log) => {
    if (!logMatchesQuery(log, query)) return false;

    if (method !== 'all' && log.request?.method !== method) return false;

    if (status === 'success' && !(log.response?.status < 400)) return false;
    if (status === 'error' && !(log.response?.status >= 400)) return false;

    if (rangeStart !== null || rangeEnd !== null) {
      const logTime = new Date(log.createdAt).getTime();
      if (rangeStart !== null && logTime < rangeStart) return false;
      if (rangeEnd !== null && logTime > rangeEnd) return false;
    }

    return true;
  });
}
