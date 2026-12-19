// Mock documents shaped exactly like the real `ocpiApiLogger` Mongo
// collection. Swapping this module for a real fetch() to GET /logs is the
// only change needed once a backend exists — see src/utils/api.js.

// --- tiny deterministic PRNG so the mock dataset is stable across renders/tests ---
function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(str) {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return h;
}

function hexId(rand) {
  let out = '';
  const chars = '0123456789abcdef';
  for (let i = 0; i < 24; i += 1) {
    out += chars[Math.floor(rand() * chars.length)];
  }
  return out;
}

function isoAt(rand, daysBack = 14) {
  const now = Date.now();
  const offsetMs = rand() * daysBack * 24 * 60 * 60 * 1000;
  return new Date(now - offsetMs).toISOString();
}

const STANDARD_REQUEST_HEADERS = {
  Authorization: 'Token 7f3c9a1e-4b2d-4e6a-9c1f-2a8b5d6e7f90',
  'Content-Type': 'application/json',
  'X-Request-ID': 'req-8f21c0',
  'X-Correlation-ID': 'corr-51ad2f',
};

const STANDARD_RESPONSE_HEADERS = {
  'Content-Type': 'application/json',
  'X-Request-ID': 'req-8f21c0',
};

// --- hand-crafted anchor records referenced directly in the brief ---
const anchorLogs = [
  {
    id: '7d3f9a2b1c4e5f6a7b8c9d01',
    module: 'sessions',
    ocpiCredential: '633c3845861469a0a9c54b8e',
    booking: '6aa91a7c3912022999e479d7',
    charger: 'IN*TCZ*E123456',
    request: {
      method: 'PUT',
      url: 'https://ocpi.example.in/ocpi/2.2/sessions/IN/TCZ/6aa91a7c3912022999e479d7',
      headers: STANDARD_REQUEST_HEADERS,
      data: {
        country_code: 'IN',
        party_id: 'TCZ',
        id: '6aa91a7c3912022999e479d7',
        start_date_time: '2026-09-14T09:12:03Z',
        kwh: 43.41,
        cdr_token: {
          uid: '04A2B3C4D5E6F7',
          type: 'RFID',
          contract_id: 'IN-TCZ-C000123',
        },
        charging_periods: [
          {
            start_date_time: '2026-09-14T09:12:03Z',
            dimensions: [{ type: 'ENERGY', volume: 43.41 }],
          },
        ],
        currency: 'INR',
        status: 'ACTIVE',
        state_of_charge: 45,
        last_updated: '2026-09-14T09:42:03Z',
      },
    },
    response: {
      status: 200,
      headers: STANDARD_RESPONSE_HEADERS,
      data: {
        status_code: 1000,
        status_message: 'Success',
        timestamp: '2026-09-14T09:42:04Z',
        data: {},
      },
    },
    createdAt: '2026-09-14T09:42:03.221Z',
    updatedAt: '2026-09-14T09:42:04.108Z',
  },
  {
    id: '7d3f9a2b1c4e5f6a7b8c9d02',
    module: 'sessions',
    ocpiCredential: '633c3845861469a0a9c54b8e',
    booking: '6aa91a7c3912022999e479d7',
    charger: 'IN*TCZ*E123456',
    request: {
      method: 'PUT',
      url: 'https://ocpi.example.in/ocpi/2.2/sessions/IN/TCZ/6aa91a7c3912022999e479d7',
      headers: STANDARD_REQUEST_HEADERS,
      data: {
        country_code: 'IN',
        party_id: 'TCZ',
        id: '6aa91a7c3912022999e479d7',
        start_date_time: '2026-09-14T09:12:03Z',
        kwh: 45.28,
        cdr_token: {
          uid: '04A2B3C4D5E6F7',
          type: 'RFID',
          contract_id: 'IN-TCZ-C000123',
        },
        charging_periods: [
          {
            start_date_time: '2026-09-14T09:12:03Z',
            dimensions: [{ type: 'ENERGY', volume: 45.28 }],
          },
        ],
        currency: 'INR',
        status: 'ACTIVE',
        state_of_charge: 46,
        last_updated: '2026-09-14T09:44:33Z',
      },
    },
    response: {
      status: 200,
      headers: STANDARD_RESPONSE_HEADERS,
      data: {
        status_code: 1000,
        status_message: 'Success',
        timestamp: '2026-09-14T09:44:34Z',
        data: {},
      },
    },
    createdAt: '2026-09-14T09:44:33.552Z',
    updatedAt: '2026-09-14T09:44:34.061Z',
  },
  {
    id: '7d3f9a2b1c4e5f6a7b8c9d03',
    module: 'cdrs',
    ocpiCredential: '633c3845861469a0a9c54b8e',
    booking: '6aa91a7c3912022999e479d7',
    charger: 'IN*TCZ*E123456',
    request: {
      method: 'POST',
      url: 'https://ocpi.example.in/ocpi/2.2/cdrs',
      headers: STANDARD_REQUEST_HEADERS,
      data: {
        country_code: 'IN',
        party_id: 'TCZ',
        id: 'CDR-6aa91a7c-01',
        start_date_time: '2026-09-14T09:12:03Z',
        end_date_time: '2026-09-14T09:51:10Z',
        session_id: '6aa91a7c3912022999e479d7',
        total_energy: 45.28,
        currency: 'INR',
        total_cost: { excl_vat: 452.8, incl_vat: 534.3 },
      },
    },
    response: {
      status: 500,
      headers: STANDARD_RESPONSE_HEADERS,
      data: {
        message: 'getaddrinfo ENOTFOUND example.amazonaws.com',
        code: 'ENOTFOUND',
      },
    },
    createdAt: '2026-09-14T09:51:11.777Z',
    updatedAt: '2026-09-14T09:51:11.902Z',
  },
  {
    id: '7d3f9a2b1c4e5f6a7b8c9d04',
    module: 'locations',
    ocpiCredential: '633c3845861469a0a9c54b8e',
    booking: null,
    charger: 'IN*TCZ*E123456',
    request: {
      method: 'PATCH',
      url: 'https://ocpi.example.in/ocpi/2.2/locations/IN/TCZ/LOC-TCZ-0042',
      headers: STANDARD_REQUEST_HEADERS,
      data: {
        country_code: 'IN',
        party_id: 'TCZ',
        id: 'LOC-TCZ-0042',
        name: 'Vadodara Alkapuri Hub',
        address: 'RC Dutt Road, Alkapuri',
        city: 'Vadodara',
        postal_code: '390007',
        country: 'IND',
        coordinates: { latitude: '22.3072', longitude: '73.1812' },
      },
    },
    response: {
      status: 200,
      headers: STANDARD_RESPONSE_HEADERS,
      data: { status_code: 1000, status_message: 'Success', data: {} },
    },
    createdAt: '2026-09-15T06:20:11.010Z',
    updatedAt: '2026-09-15T06:20:11.320Z',
  },
  {
    id: '7d3f9a2b1c4e5f6a7b8c9d05',
    module: 'commands',
    ocpiCredential: '633c3845861469a0a9c54b8e',
    booking: '6b12c8de4a2f7710e3caa9f2',
    charger: 'IN*TCZ*E118820',
    request: {
      method: 'POST',
      url: 'https://ocpi.example.in/ocpi/2.2/commands/START_SESSION',
      headers: STANDARD_REQUEST_HEADERS,
      data: {
        response_url: 'https://emsp.example.in/ocpi/commands/callback/9f21',
        token: { uid: '04A2B3C4D5E6F7', type: 'RFID' },
        location_id: 'LOC-TCZ-0042',
        evse_uid: 'E118820',
      },
    },
    response: {
      status: 400,
      headers: STANDARD_RESPONSE_HEADERS,
      data: {
        status_code: 2003,
        status_message: 'generic client error: unknown evse_uid',
        timestamp: '2026-09-16T11:05:44Z',
      },
    },
    createdAt: '2026-09-16T11:05:43.410Z',
    updatedAt: '2026-09-16T11:05:44.190Z',
  },
];

const CREDENTIAL_IDS = [
  '633c3845861469a0a9c54b8e',
  '64a1f2b3c4d5e6f7a8b9c0d1',
  '651e0a2f9c3d4b5a6e7f8091',
  '6598a1c2d3e4f5061728394a',
];

// Target volume per module for the primary demo credential, mirroring the
// counts shown in the sidebar example in the brief.
const MODULE_TARGET_COUNTS = {
  locations: 24,
  sessions: 18,
  commands: 7,
  cdrs: 5,
  tariffs: 12,
  tokens: 9,
  credentials: 3,
  versions: 2,
};

const METHODS_BY_MODULE = {
  locations: ['GET', 'PATCH', 'PUT'],
  sessions: ['GET', 'PUT', 'PATCH'],
  commands: ['POST'],
  cdrs: ['GET', 'POST'],
  'emsp-cdrs': ['GET', 'POST'],
  tariffs: ['GET', 'PUT', 'DELETE'],
  tokens: ['GET', 'PATCH'],
  credentials: ['GET', 'POST', 'PUT', 'DELETE'],
  versions: ['GET'],
};

const CITIES = [
  { city: 'Vadodara', code: '0042' },
  { city: 'Ahmedabad', code: '0107' },
  { city: 'Surat', code: '0183' },
  { city: 'Pune', code: '0219' },
  { city: 'Bengaluru', code: '0301' },
];

function buildUrl(moduleKey, countryCode, partyId, refId) {
  const base = `https://ocpi.example.in/ocpi/2.2/${moduleKey}`;
  if (moduleKey === 'commands') {
    return `${base}/START_SESSION`;
  }
  if (moduleKey === 'versions') {
    return 'https://ocpi.example.in/ocpi/versions';
  }
  return `${base}/${countryCode}/${partyId}/${refId}`;
}

function statusForIndex(rand) {
  const roll = rand();
  if (roll < 0.72) return 200;
  if (roll < 0.82) return 201;
  if (roll < 0.88) return 400;
  if (roll < 0.93) return 401;
  if (roll < 0.97) return 404;
  return 500;
}

function generateForCredential(credential, index) {
  const results = [];
  const modules = Object.keys(MODULE_TARGET_COUNTS);

  modules.forEach((moduleKeyBase) => {
    const moduleKey =
      moduleKeyBase === 'cdrs' && credential.role === 'eMSP' ? 'emsp-cdrs' : moduleKeyBase;
    // Secondary/inactive credentials get a lighter volume than the primary demo one.
    const scale = credential.id === CREDENTIAL_IDS[0] ? 1 : 0.3;
    const count = Math.max(1, Math.round(MODULE_TARGET_COUNTS[moduleKeyBase] * scale));

    for (let i = 0; i < count; i += 1) {
      const seed = hashSeed(`${credential.id}-${moduleKey}-${i}`);
      const rand = mulberry32(seed);
      const refId = hexId(rand);
      const methods = METHODS_BY_MODULE[moduleKey] || ['GET'];
      const method = methods[Math.floor(rand() * methods.length)];
      const status = statusForIndex(rand);
      const isError = status >= 400;
      const city = CITIES[Math.floor(rand() * CITIES.length)];
      const createdAt = isoAt(rand);
      const bookingId = ['sessions', 'cdrs', 'emsp-cdrs', 'commands'].includes(moduleKey)
        ? hexId(rand)
        : null;
      const chargerId = `IN*${credential.partyId}*E${100000 + Math.floor(rand() * 899999)}`;

      const requestData = {
        country_code: credential.countryCode,
        party_id: credential.partyId,
        id: refId,
        ...(moduleKey === 'locations' && {
          name: `${city.city} ${['Hub', 'Point', 'Plaza', 'Station'][Math.floor(rand() * 4)]}`,
          city: city.city,
          postal_code: `39${city.code}`,
          country: 'IND',
        }),
        ...(['sessions'].includes(moduleKey) && {
          kwh: Number((rand() * 60).toFixed(2)),
          currency: 'INR',
          status: isError ? 'INVALID' : 'ACTIVE',
        }),
        ...(['cdrs', 'emsp-cdrs'].includes(moduleKey) && {
          session_id: bookingId,
          total_energy: Number((rand() * 60).toFixed(2)),
          currency: 'INR',
          total_cost: { excl_vat: Number((rand() * 900).toFixed(2)) },
        }),
        ...(moduleKey === 'tariffs' && {
          currency: 'INR',
          elements: [{ price_components: [{ type: 'ENERGY', price: Number((rand() * 20).toFixed(2)) }] }],
        }),
        ...(moduleKey === 'tokens' && {
          uid: `04${hexId(rand).slice(0, 10).toUpperCase()}`,
          type: 'RFID',
          valid: !isError,
        }),
        ...(moduleKey === 'commands' && {
          location_id: `LOC-${credential.partyId}-${city.code}`,
          evse_uid: chargerId.split('*').pop(),
        }),
      };

      const responseData = isError
        ? {
            status_code: status === 404 ? 2001 : status === 401 ? 2000 : 2003,
            status_message:
              status === 404
                ? 'Unknown location'
                : status === 401
                ? 'Invalid or missing credentials'
                : 'generic client error',
            timestamp: createdAt,
          }
        : {
            status_code: 1000,
            status_message: 'Success',
            timestamp: createdAt,
            data: moduleKey === 'versions' ? { version: '2.2' } : {},
          };

      results.push({
        id: `${credential.id.slice(0, 8)}${refId.slice(0, 16)}`,
        module: moduleKey,
        ocpiCredential: credential.id,
        booking: bookingId,
        charger: chargerId,
        request: {
          method,
          url: buildUrl(moduleKey, credential.countryCode, credential.partyId, refId),
          headers: STANDARD_REQUEST_HEADERS,
          data: requestData,
        },
        response: {
          status,
          headers: STANDARD_RESPONSE_HEADERS,
          data: responseData,
        },
        createdAt,
        updatedAt: createdAt,
      });
    }
  });

  return results;
}

const credentialsForGeneration = [
  { id: '633c3845861469a0a9c54b8e', partyId: 'TCZ', countryCode: 'IN', role: 'CPO' },
  { id: '64a1f2b3c4d5e6f7a8b9c0d1', partyId: 'VLT', countryCode: 'IN', role: 'CPO' },
  { id: '651e0a2f9c3d4b5a6e7f8091', partyId: 'EMP', countryCode: 'IN', role: 'eMSP' },
  { id: '6598a1c2d3e4f5061728394a', partyId: 'GRD', countryCode: 'IN', role: 'CPO' },
];

const generatedLogs = credentialsForGeneration.flatMap((c, i) => generateForCredential(c, i));

export const mockLogs = [...anchorLogs, ...generatedLogs].sort(
  (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
);
