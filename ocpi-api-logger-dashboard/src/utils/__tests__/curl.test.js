import { describe, it, expect } from 'vitest';
import {
  escapeShellSingleQuote,
  isTransportHeader,
  redactHeaderValue,
  generateCurlCommand,
} from '../curl';

describe('escapeShellSingleQuote', () => {
  it('escapes single quotes correctly for POSIX shells', () => {
    expect(escapeShellSingleQuote("ChargeZone's Fast Charger")).toBe(
      "ChargeZone'\\''s Fast Charger"
    );
  });

  it('handles strings with no quotes safely', () => {
    expect(escapeShellSingleQuote('normal_string_123')).toBe('normal_string_123');
  });

  it('handles non-string inputs', () => {
    expect(escapeShellSingleQuote(null)).toBe('');
    expect(escapeShellSingleQuote(undefined)).toBe('');
  });
});

describe('isTransportHeader', () => {
  it('identifies transport and hop-by-hop headers to exclude', () => {
    expect(isTransportHeader('content-length')).toBe(true);
    expect(isTransportHeader('Host')).toBe(true);
    expect(isTransportHeader('connection')).toBe(true);
    expect(isTransportHeader('keep-alive')).toBe(true);
    expect(isTransportHeader('accept-encoding')).toBe(true);
    expect(isTransportHeader('sec-ch-ua')).toBe(true);
  });

  it('keeps application headers', () => {
    expect(isTransportHeader('Content-Type')).toBe(false);
    expect(isTransportHeader('Authorization')).toBe(false);
    expect(isTransportHeader('X-Request-ID')).toBe(false);
    expect(isTransportHeader('X-Correlation-ID')).toBe(false);
    expect(isTransportHeader('Accept')).toBe(false);
  });
});

describe('redactHeaderValue', () => {
  it('redacts Authorization token preserving the scheme', () => {
    expect(
      redactHeaderValue(
        'Authorization',
        'Token 7f3c9a1e-4b2d-4e6a-9c1f-2a8b5d6e7f90'
      )
    ).toBe('Token <REDACTED_TOKEN>');

    expect(
      redactHeaderValue('Authorization', 'Bearer eyJhbGciOiJIUzI1NiJ9.abc.xyz')
    ).toBe('Bearer <REDACTED_TOKEN>');

    expect(
      redactHeaderValue('Authorization', 'Basic dXNlcjpwYXNz')
    ).toBe('Basic <REDACTED_TOKEN>');

    expect(redactHeaderValue('Authorization', 'raw_secret_key_123')).toBe(
      '<REDACTED_TOKEN>'
    );
  });

  it('redacts API key and custom token headers', () => {
    expect(redactHeaderValue('x-api-key', 'secret-key-12345')).toBe(
      '<REDACTED_TOKEN>'
    );
    expect(redactHeaderValue('ocpi-token', 'my-ocpi-token')).toBe(
      '<REDACTED_TOKEN>'
    );
  });

  it('redacts cookies and secret headers', () => {
    expect(redactHeaderValue('cookie', 'session=xyz; token=123')).toBe(
      '<REDACTED_COOKIE>'
    );
    expect(redactHeaderValue('x-secret', 'top_secret')).toBe(
      '<REDACTED_SECRET>'
    );
  });

  it('leaves standard safe headers unredacted', () => {
    expect(redactHeaderValue('Content-Type', 'application/json')).toBe(
      'application/json'
    );
    expect(redactHeaderValue('X-Request-ID', 'req-8f21c0')).toBe('req-8f21c0');
  });
});

describe('generateCurlCommand', () => {
  it('returns empty string for null request', () => {
    expect(generateCurlCommand(null)).toBe('');
  });

  it('generates a complete cURL command with redacted token and JSON body', () => {
    const request = {
      method: 'PUT',
      url: 'https://ocpi.example.in/ocpi/2.2/sessions/IN/TCZ/6aa91a7c3912022999e479d7',
      headers: {
        Authorization: 'Token 7f3c9a1e-4b2d-4e6a-9c1f-2a8b5d6e7f90',
        'Content-Type': 'application/json',
        'X-Request-ID': 'req-8f21c0',
        'content-length': '142',
      },
      data: {
        country_code: 'IN',
        party_id: 'TCZ',
        id: '6aa91a7c3912022999e479d7',
      },
    };

    const cmd = generateCurlCommand(request);
    expect(cmd).toContain('curl --request PUT \\');
    expect(cmd).toContain(
      "--url 'https://ocpi.example.in/ocpi/2.2/sessions/IN/TCZ/6aa91a7c3912022999e479d7' \\"
    );
    expect(cmd).toContain(
      "--header 'Authorization: Token <REDACTED_TOKEN>' \\"
    );
    expect(cmd).toContain("--header 'Content-Type: application/json' \\");
    expect(cmd).toContain("--header 'X-Request-ID: req-8f21c0' \\");
    // transport header excluded
    expect(cmd).not.toContain('content-length');
    // data body included
    expect(cmd).toContain(
      `--data '{"country_code":"IN","party_id":"TCZ","id":"6aa91a7c3912022999e479d7"}'`
    );
  });

  it('handles GET requests without body and omits trailing backslash', () => {
    const request = {
      method: 'GET',
      url: 'https://ocpi.example.in/ocpi/2.2/locations',
      headers: {
        Authorization: 'Token secret-token',
      },
    };

    const cmd = generateCurlCommand(request);
    expect(cmd).toContain('curl --request GET \\');
    expect(cmd).toContain("--url 'https://ocpi.example.in/ocpi/2.2/locations' \\");
    expect(cmd).toContain("--header 'Authorization: Token <REDACTED_TOKEN>'");
    expect(cmd).not.toContain('--data');
    expect(cmd.endsWith('\\')).toBe(false);
  });

  it('handles string bodies and escapes single quotes', () => {
    const request = {
      method: 'POST',
      url: 'https://example.com/api',
      data: "user's data payload",
    };

    const cmd = generateCurlCommand(request);
    expect(cmd).toContain("--data 'user'\\''s data payload'");
  });
});
