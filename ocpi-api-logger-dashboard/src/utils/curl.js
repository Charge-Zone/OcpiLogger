// Utilities for generating safe, reproducible cURL commands from OCPI request logs.

const TRANSPORT_HEADERS = new Set([
  'content-length',
  'host',
  'connection',
  'keep-alive',
  'transfer-encoding',
  'accept-encoding',
  'te',
  'trailer',
  'upgrade',
  'sec-ch-ua',
  'sec-ch-ua-mobile',
  'sec-ch-ua-platform',
  'sec-fetch-dest',
  'sec-fetch-mode',
  'sec-fetch-site',
  'origin',
]);

const SENSITIVE_HEADER_KEYS = [
  'authorization',
  'x-api-key',
  'api-key',
  'apikey',
  'ocpi-token',
  'x-token',
  'token',
  'cookie',
  'set-cookie',
  'proxy-authorization',
  'password',
  'secret',
  'x-secret',
];

/**
 * Escapes single quotes for POSIX shell single-quoted strings: 'foo'\''bar'
 */
export function escapeShellSingleQuote(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/'/g, "'\\''");
}

/**
 * Checks whether a header is hop-by-hop or transport-specific that shouldn't be replayed.
 */
export function isTransportHeader(headerName) {
  if (!headerName) return false;
  return TRANSPORT_HEADERS.has(String(headerName).toLowerCase());
}

/**
 * Redacts credentials from sensitive header values.
 */
export function redactHeaderValue(headerName, headerValue) {
  if (!headerValue) return headerValue;
  const lowerName = String(headerName).toLowerCase();
  const strVal = String(headerValue);

  if (lowerName === 'authorization' || lowerName === 'proxy-authorization') {
    const authSchemeMatch = strVal.match(/^([A-Za-z0-9_-]+)\s+(.+)$/);
    if (authSchemeMatch) {
      return `${authSchemeMatch[1]} <REDACTED_TOKEN>`;
    }
    return '<REDACTED_TOKEN>';
  }

  if (
    lowerName === 'x-api-key' ||
    lowerName === 'api-key' ||
    lowerName === 'apikey' ||
    lowerName === 'ocpi-token' ||
    lowerName === 'x-token' ||
    lowerName === 'token'
  ) {
    return '<REDACTED_TOKEN>';
  }

  if (lowerName === 'cookie' || lowerName === 'set-cookie') {
    return '<REDACTED_COOKIE>';
  }

  if (lowerName.includes('password') || lowerName.includes('secret')) {
    return '<REDACTED_SECRET>';
  }

  return strVal;
}

/**
 * Generates a valid cURL command from an OCPI request object.
 *
 * @param {Object} request - The request object ({ method, url, headers, data }).
 * @param {Object} [options]
 * @param {boolean} [options.redactSensitive=true] - Whether to redact sensitive tokens/credentials.
 * @returns {string} The formatted cURL command.
 */
export function generateCurlCommand(request, options = {}) {
  const { redactSensitive = true } = options;

  if (!request) return '';

  const method = (request.method || 'GET').toUpperCase();
  const url = request.url || '';

  const lines = [];
  lines.push(`curl --request ${method} \\`);
  lines.push(`  --url '${escapeShellSingleQuote(url)}' \\`);

  // Process headers
  const headers = request.headers || {};
  const processedHeaders = [];

  for (const [key, value] of Object.entries(headers)) {
    if (isTransportHeader(key)) continue;
    const finalVal = redactSensitive
      ? redactHeaderValue(key, value)
      : String(value);
    processedHeaders.push([key, finalVal]);
  }

  // Ensure Content-Type is present for non-empty object data if not already specified
  const hasContentType = processedHeaders.some(
    ([k]) => k.toLowerCase() === 'content-type'
  );
  if (
    !hasContentType &&
    request.data !== undefined &&
    request.data !== null &&
    typeof request.data === 'object'
  ) {
    processedHeaders.unshift(['Content-Type', 'application/json']);
  }

  for (const [key, value] of processedHeaders) {
    lines.push(
      `  --header '${escapeShellSingleQuote(key)}: ${escapeShellSingleQuote(value)}' \\`
    );
  }

  // Process request body/payload
  let dataStr = null;
  if (request.data !== undefined && request.data !== null) {
    if (typeof request.data === 'object') {
      try {
        dataStr = JSON.stringify(request.data);
      } catch {
        dataStr = String(request.data);
      }
    } else if (typeof request.data === 'string' && request.data.length > 0) {
      dataStr = request.data;
    }
  }

  if (dataStr !== null) {
    lines.push(`  --data '${escapeShellSingleQuote(dataStr)}'`);
  } else {
    // Remove the trailing backslash from the last line
    const lastIndex = lines.length - 1;
    lines[lastIndex] = lines[lastIndex].replace(/\s*\\$/, '');
  }

  return lines.join('\n');
}
