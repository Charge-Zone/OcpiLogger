import { mockCredentials } from '../data/mockCredentials';
import { modulesForCredential, moduleCatalogue } from '../data/mockModules';
import { mockLogs } from '../data/mockLogs';
import { filterLogs } from './search';

const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || 'http://localhost:5000';
let cachedCredentials = [];
let isBackendLiveStatus = false;

export function isBackendConnected() {
  return isBackendLiveStatus;
}

const MOCK_LATENCY_MS = 260;

function delay(ms = MOCK_LATENCY_MS) {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * GET /api/ocpi/credentials
 */
export async function getCredentials() {
  if (import.meta.env?.MODE === 'test') {
    cachedCredentials = mockCredentials;
    return mockCredentials;
  }
  try {
    const res = await fetch(`${API_BASE_URL}/api/ocpi/credentials`);
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    const json = await res.json();
    if (json.success && Array.isArray(json.data)) {
      isBackendLiveStatus = true;
      cachedCredentials = json.data.map((c) => ({
        id: c.id,
        partyId: c.partyId || 'N/A',
        countryCode: c.countryCode || 'IN',
        role: c.role || 'CPO',
        name: c.partnerName || c.company?.name || c.partyId || 'Partner',
        partnerName: c.partnerName || '',
        companyName: c.company?.name || '',
        status: 'active',
        company: c.company,
        tenantId: c.tenantId,
        ocpiStandard: c.ocpiStandard,
      }));
      return cachedCredentials;
    }
  } catch (err) {
    isBackendLiveStatus = false;
    console.error('Failed to fetch credentials from backend:', err);
  }
  return [];
}

/**
 * GET /api/ocpi/credentials/:credentialId/modules
 * Returns each module with quick presence check from MongoDB.
 */
export async function getModules(credentialId) {
  if (import.meta.env?.MODE === 'test') {
    const credential =
      cachedCredentials.find((c) => c.id === credentialId) ||
      mockCredentials.find((c) => c.id === credentialId);
    if (!credential) return [];
    await delay();
    return modulesForCredential(credential);
  }

  try {
    const res = await fetch(`${API_BASE_URL}/api/ocpi/credentials/${credentialId}/modules`);
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    const json = await res.json();
    if (json.success && Array.isArray(json.data)) {
      return json.data.map((m) => {
        const cat = moduleCatalogue.find((c) => c.key === m.key) || {};
        return {
          key: m.key,
          label: m.label || cat.label || m.key,
          icon: m.icon || cat.icon || 'Folder',
        };
      });
    }
  } catch (err) {
    console.error('Failed to fetch modules from backend:', err);
  }

  const credential = cachedCredentials.find((c) => c.id === credentialId) || { id: credentialId, role: 'CPO' };
  const fallbackModules = modulesForCredential(credential);
  return fallbackModules.map((m) => ({
    ...m,
  }));
}

export function extractBookingId(log) {
  if (!log) return '';
  if (log.booking) return String(log.booking);
  if (log.request?.booking) return String(log.request.booking);
  if (log.database?.booking) return String(log.database.booking);
  if (log.request?.data?.authorization_reference) {
    return String(log.request.data.authorization_reference);
  }
  const targetUrl = log.url || log.request?.url || '';
  if (targetUrl) {
    // Match /sessionwebhook/<bookingId>
    const webhookMatch = targetUrl.match(/\/sessionwebhook\/([a-f0-9]{24}|[^/?#]+)/i);
    if (webhookMatch) return webhookMatch[1];
  }
  return '';
}

export function extractSessionId(log) {
  if (!log) return '';
  if (log.sessionId) return String(log.sessionId);
  if (log.request?.data?.id) return String(log.request.data.id);
  const targetUrl = log.url || log.request?.url || '';
  if (targetUrl) {
    // Match /sessions/{country}/{party}/{sessionId}
    const sessionMatch = targetUrl.match(/\/sessions\/[^/]+\/[^/]+\/([^/?#]+)/i);
    if (sessionMatch) return sessionMatch[1];
  }
  return '';
}

export function extractResponseStatus(log) {
  if (typeof log.response?.status === 'number' && !Number.isNaN(log.response.status)) {
    return log.response.status;
  }
  const statusCode = log.response?.body?.status_code;
  if (typeof statusCode === 'number') {
    return statusCode === 1000 ? 200 : statusCode;
  }
  return 200;
}

/**
 * GET /api/ocpi/credentials/:credentialId/modules/:moduleKey
 * Returns paginated logs (25 per page default) filtered by date, calendar day, method, status, search.
 */
export async function getLogs(moduleKey, credentialId, filters = {}, page = 1) {
  if (import.meta.env?.MODE === 'test') {
    await delay();
    const scoped = mockLogs.filter(
      (log) => log.module === moduleKey && log.ocpiCredential === credentialId
    );
    const filtered = filterLogs(scoped, filters);
    const limit = 25;
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const start = (page - 1) * limit;
    const paginated = filtered.slice(start, start + limit);
    Object.defineProperty(paginated, 'pagination', {
      value: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      enumerable: false,
      configurable: true,
    });
    return paginated;
  }

  try {
    const params = new URLSearchParams();
    if (filters.query?.trim()) params.set('search', filters.query.trim());
    if (filters.method && filters.method !== 'all') params.set('method', filters.method);
    if (filters.status && filters.status !== 'all') params.set('status', filters.status);
    if (filters.startDate?.trim()) params.set('startDate', filters.startDate.trim());
    if (filters.endDate?.trim()) params.set('endDate', filters.endDate.trim());
    if (filters.specificDate?.trim()) params.set('specificDate', filters.specificDate.trim());
    if (filters.date && filters.date !== 'all') params.set('date', filters.date);
    params.set('page', String(page || 1));
    params.set('limit', '25'); // 25 documents per page

    // Pass client's timezone offset so UTC queries match the user's calendar day
    const offsetMin = -new Date().getTimezoneOffset();
    const sign = offsetMin >= 0 ? '+' : '-';
    const absMin = Math.abs(offsetMin);
    const tzHours = String(Math.floor(absMin / 60)).padStart(2, '0');
    const tzMins = String(absMin % 60).padStart(2, '0');
    params.set('tz', `${sign}${tzHours}:${tzMins}`);

    const url = `${API_BASE_URL}/api/ocpi/credentials/${credentialId}/modules/${moduleKey}?${params.toString()}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();

    if (json.success && Array.isArray(json.data)) {
      const logs = json.data.map((log) => ({
        id: log._id || log.id,
        module: log.module || moduleKey,
        ocpiCredential: log.ocpiCredential,
        booking: extractBookingId(log),
        sessionId: extractSessionId(log),
        charger: log.charger || log.request?.charger || log.database?.charger || '',
        url: log.url || log.request?.url || '',
        request: {
          method: (log.request?.method || 'GET').toUpperCase(),
          url: log.request?.url || log.url || '',
          headers: log.request?.headers,
          data: log.request?.data,
        },
        response: {
          status: extractResponseStatus(log),
          message: log.response?.message || log.response?.body?.status_message,
          headers: log.response?.headers,
          data: log.response?.data || log.response?.body?.data || log.response?.body,
        },
        createdAt: log.createdAt,
        updatedAt: log.updatedAt,
      }));

      Object.defineProperty(logs, 'pagination', {
        value: json.meta || {
          page,
          limit: 25,
          total: logs.length,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
        enumerable: false,
        configurable: true,
      });
      return logs;
    }
  } catch (err) {
    console.error('Failed to fetch logs from backend:', err);
  }

  const emptyLogs = [];
  Object.defineProperty(emptyLogs, 'pagination', {
    value: {
      page: 1,
      limit: 25,
      total: 0,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    },
    enumerable: false,
    configurable: true,
  });
  return emptyLogs;
}

/**
 * GET /api/logs/:id
 * Fetches full MongoDB document for the detail modal view with sensitive tokens redacted.
 */
export async function getLogById(id) {
  if (import.meta.env?.MODE === 'test') {
    await delay();
    return mockLogs.find((log) => log.id === id) || null;
  }

  try {
    const res = await fetch(`${API_BASE_URL}/api/logs/${id}`);
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    const json = await res.json();
    if (json.success && json.data) {
      const log = json.data;
      return {
        id: log._id || log.id,
        module: log.module,
        ocpiCredential: log.ocpiCredential,
        booking: extractBookingId(log),
        sessionId: extractSessionId(log),
        charger: log.charger || log.request?.charger || log.database?.charger || '',
        request: {
          method: (log.request?.method || 'GET').toUpperCase(),
          url: log.request?.url || log.url || '',
          headers: log.request?.headers || log.request?.config?.headers,
          data: log.request?.data || log.request?.config?.data,
        },
        response: {
          status: extractResponseStatus(log),
          message: log.response?.message || log.response?.body?.status_message,
          headers: log.response?.headers,
          data: log.response?.data || log.response?.body?.data || log.response?.body || (log.response?.message ? { message: log.response.message } : null),
        },
        createdAt: log.createdAt,
        updatedAt: log.updatedAt,
      };
    }
  } catch (err) {
    console.error('Failed to fetch log details from backend:', err);
  }

  return null;
}
