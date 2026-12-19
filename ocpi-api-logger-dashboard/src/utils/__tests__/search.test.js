import { describe, it, expect } from 'vitest';
import { logMatchesQuery, filterLogs } from '../search';

const baseLog = {
  id: '7d3f9a2b1c4e5f6a7b8c9d01',
  module: 'sessions',
  ocpiCredential: '633c3845861469a0a9c54b8e',
  booking: '6aa91a7c3912022999e479d7',
  charger: 'IN*TCZ*E123456',
  request: {
    method: 'PUT',
    url: 'https://ocpi.example.in/ocpi/2.2/sessions/IN/TCZ/6aa91a7c3912022999e479d7',
    data: { kwh: 43.41, status: 'ACTIVE' },
  },
  response: {
    status: 200,
    data: { status_code: 1000, status_message: 'Success' },
  },
  createdAt: new Date().toISOString(),
};

const errorLog = {
  ...baseLog,
  id: 'err-log-01',
  module: 'cdrs',
  booking: 'other-booking-id',
  request: { method: 'POST', url: 'https://ocpi.example.in/ocpi/2.2/cdrs', data: {} },
  response: {
    status: 500,
    data: { message: 'getaddrinfo ENOTFOUND example.amazonaws.com', code: 'ENOTFOUND' },
  },
  createdAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString(), // 40 days ago
};

describe('logMatchesQuery', () => {
  it('returns true for an empty query', () => {
    expect(logMatchesQuery(baseLog, '')).toBe(true);
    expect(logMatchesQuery(baseLog, '   ')).toBe(true);
  });

  it('matches by booking id, case-insensitively', () => {
    expect(logMatchesQuery(baseLog, '6AA91A7C3912022999E479D7')).toBe(true);
  });

  it('matches by charger id', () => {
    expect(logMatchesQuery(baseLog, 'charger')).toBe(false); // "charger" itself isn't in the data
    expect(logMatchesQuery(baseLog, 'E123456')).toBe(true);
  });

  it('matches by module name', () => {
    expect(logMatchesQuery(baseLog, 'sessions')).toBe(true);
  });

  it('matches nested request/response body content', () => {
    expect(logMatchesQuery(baseLog, 'ACTIVE')).toBe(true);
    expect(logMatchesQuery(errorLog, 'ENOTFOUND')).toBe(true);
  });

  it('does not match unrelated text', () => {
    expect(logMatchesQuery(baseLog, 'totally-unrelated-string')).toBe(false);
  });

  it('handles null/undefined fields safely', () => {
    const sparseLog = { id: 'x', booking: null, charger: undefined, request: {}, response: {} };
    expect(() => logMatchesQuery(sparseLog, 'anything')).not.toThrow();
    expect(logMatchesQuery(sparseLog, 'x')).toBe(true);
  });

  describe('Locations module - Station ID and Charger ID URL matching', () => {
    const stationId = '682c7367a631c29a64a7f0be';
    const chargerId1 = '682c75fda631c29a64ad3614_1';
    const chargerId2 = '682c75fda631c29a64ad3614_2';

    const logStationOnly = {
      id: 'loc-01',
      module: 'locations',
      request: {
        method: 'GET',
        url: `https://api-gateway-prod.evnnovator.com/api/ocpi/ocpi/emsp/2.2/locations/IN/TCZ/${stationId}`,
      },
      response: { status: 200 },
      createdAt: new Date().toISOString(),
    };

    const logWithCharger1 = {
      id: 'loc-02',
      module: 'locations',
      request: {
        method: 'PATCH',
        url: `https://api-gateway-prod.evnnovator.com/api/ocpi/ocpi/emsp/2.2/locations/IN/TCZ/${stationId}/${chargerId1}`,
      },
      response: { status: 200 },
      createdAt: new Date().toISOString(),
    };

    const logWithCharger2 = {
      id: 'loc-03',
      module: 'locations',
      request: {
        method: 'PATCH',
        url: `https://api-gateway-prod.evnnovator.com/api/ocpi/ocpi/emsp/2.2/locations/IN/TCZ/${stationId}/${chargerId2}`,
      },
      response: { status: 200 },
      createdAt: new Date().toISOString(),
    };

    it('Case 1: searching Charger ID returns only logs with that exact Charger ID in URL', () => {
      expect(logMatchesQuery(logWithCharger1, chargerId1)).toBe(true);
      expect(logMatchesQuery(logWithCharger2, chargerId1)).toBe(false);
      expect(logMatchesQuery(logStationOnly, chargerId1)).toBe(false);
    });

    it('Case 2: searching Station ID returns only station-level logs (does not include child chargers/connectors)', () => {
      expect(logMatchesQuery(logStationOnly, stationId)).toBe(true);
      expect(logMatchesQuery(logWithCharger1, stationId)).toBe(false);
      expect(logMatchesQuery(logWithCharger2, stationId)).toBe(false);
    });

    it('Case 3: URL with missing Charger ID is included in station search and excluded in charger search', () => {
      expect(logMatchesQuery(logStationOnly, stationId)).toBe(true);
      expect(logMatchesQuery(logStationOnly, chargerId1)).toBe(false);
      expect(logMatchesQuery(logStationOnly, chargerId2)).toBe(false);
    });
  });
});

describe('filterLogs', () => {
  const logs = [baseLog, errorLog];

  it('returns all logs when filters are default', () => {
    expect(filterLogs(logs, {})).toHaveLength(2);
  });

  it('filters by free-text query', () => {
    const result = filterLogs(logs, { query: 'ENOTFOUND' });
    expect(result).toEqual([errorLog]);
  });

  it('filters by HTTP method', () => {
    const result = filterLogs(logs, { method: 'PUT' });
    expect(result).toEqual([baseLog]);
  });

  it('filters by success status', () => {
    const result = filterLogs(logs, { status: 'success' });
    expect(result).toEqual([baseLog]);
  });

  it('filters by error status', () => {
    const result = filterLogs(logs, { status: 'error' });
    expect(result).toEqual([errorLog]);
  });

  it('filters by date range, excluding older records', () => {
    const result = filterLogs(logs, { date: '30d' });
    expect(result).toEqual([baseLog]);
  });

  it('combines multiple filters with AND semantics', () => {
    const result = filterLogs(logs, { method: 'POST', status: 'error' });
    expect(result).toEqual([errorLog]);
  });

  it('returns an empty array when nothing matches', () => {
    const result = filterLogs(logs, { query: 'nope-not-here' });
    expect(result).toEqual([]);
  });
});
