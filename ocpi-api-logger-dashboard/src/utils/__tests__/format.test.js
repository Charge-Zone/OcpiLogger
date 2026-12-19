import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  formatTimestamp,
  formatFullTimestamp,
  truncateMiddle,
  isSuccessStatus,
  statusLabel,
  copyToClipboard,
  safeStringify,
  getStatusDetails,
} from '../format';

describe('formatTimestamp / formatFullTimestamp', () => {
  it('returns an em dash for missing input', () => {
    expect(formatTimestamp(undefined)).toBe('—');
    expect(formatFullTimestamp(null)).toBe('—');
  });

  it('returns an em dash for invalid dates', () => {
    expect(formatTimestamp('not-a-date')).toBe('—');
  });

  it('formats a valid ISO date to a non-empty string', () => {
    const result = formatTimestamp('2026-09-14T09:42:03.221Z');
    expect(result).not.toBe('—');
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });
});

describe('truncateMiddle', () => {
  it('leaves short strings untouched', () => {
    expect(truncateMiddle('short-url', 60)).toBe('short-url');
  });

  it('truncates long strings and keeps the middle ellipsis', () => {
    const long = 'https://ocpi.example.in/ocpi/2.2/sessions/IN/TCZ/6aa91a7c3912022999e479d7';
    const result = truncateMiddle(long, 30);
    expect(result.length).toBeLessThanOrEqual(30);
    expect(result).toContain('...');
    expect(result.startsWith('https://')).toBe(true);
  });

  it('handles empty/undefined values', () => {
    expect(truncateMiddle(undefined)).toBe('');
    expect(truncateMiddle('')).toBe('');
  });
});

describe('isSuccessStatus / statusLabel', () => {
  it('treats 2xx as success', () => {
    expect(isSuccessStatus(200)).toBe(true);
    expect(isSuccessStatus(201)).toBe(true);
  });

  it('treats 4xx/5xx as non-success', () => {
    expect(isSuccessStatus(400)).toBe(false);
    expect(isSuccessStatus(500)).toBe(false);
  });

  it('labels statuses appropriately', () => {
    expect(statusLabel(200)).toBe('200 OK');
    expect(statusLabel(404)).toBe('404 Client Error');
    expect(statusLabel(500)).toBe('500 Server Error');
    expect(statusLabel(undefined)).toBe('Unknown');
  });
});

describe('copyToClipboard', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('calls navigator.clipboard.writeText and resolves true', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const result = await copyToClipboard('hello world');
    expect(writeText).toHaveBeenCalledWith('hello world');
    expect(result).toBe(true);
  });
});

describe('safeStringify', () => {
  it('pretty-prints an object', () => {
    const result = safeStringify({ a: 1 });
    expect(result).toContain('"a": 1');
  });

  it('falls back to String() on circular structures', () => {
    const circular = {};
    circular.self = circular;
    expect(() => safeStringify(circular)).not.toThrow();
  });
});

describe('getStatusDetails', () => {
  it('handles null or missing response safely', () => {
    expect(getStatusDetails(null)).toEqual({
      status: null,
      message: '—',
      fullMessage: '—',
      apiMessage: '',
      standardName: '',
      isSuccess: false,
    });
  });

  it('formats successful status codes without prepended code or dot', () => {
    const res200 = getStatusDetails({ status: 200, data: { status_message: 'Success' } });
    expect(res200.message).toBe('OK');
    expect(res200.isSuccess).toBe(true);

    const res201 = getStatusDetails({ status: 201 });
    expect(res201.message).toBe('Created');
    expect(res201.isSuccess).toBe(true);
  });

  it('formats standard error statuses without prepended code', () => {
    const res401 = getStatusDetails({ status: 401 });
    expect(res401.message).toBe('Unauthorized');
    expect(res401.isSuccess).toBe(false);

    const res404 = getStatusDetails({ status: 404 });
    expect(res404.message).toBe('Not Found');
    expect(res404.isSuccess).toBe(false);
  });

  it('extracts custom API error message when present without prepended code', () => {
    const res400 = getStatusDetails({
      status: 400,
      data: { status_message: 'generic client error: unknown evse_uid' },
    });
    expect(res400.message).toBe('generic client error: unknown evse_uid');
    expect(res400.isSuccess).toBe(false);

    const res500 = getStatusDetails({
      status: 500,
      data: { message: 'getaddrinfo ENOTFOUND example.amazonaws.com' },
    });
    expect(res500.message).toBe('getaddrinfo ENOTFOUND example.amazonaws.com');
    expect(res500.isSuccess).toBe(false);
  });
});
