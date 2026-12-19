import { describe, it, expect } from 'vitest';
import { getCredentials, getModules, getLogs, getLogById } from '../api';

describe('getCredentials', () => {
  it('resolves the mock credential list', async () => {
    const credentials = await getCredentials();
    expect(Array.isArray(credentials)).toBe(true);
    expect(credentials.length).toBeGreaterThan(0);
    expect(credentials[0]).toHaveProperty('id');
    expect(credentials[0]).toHaveProperty('partyId');
  });
});

describe('getModules', () => {
  it('returns modules for a known credential', async () => {
    const credentials = await getCredentials();
    const modules = await getModules(credentials[0].id);
    expect(modules.length).toBeGreaterThan(0);
    modules.forEach((m) => {
      expect(m).toHaveProperty('key');
      expect(m).toHaveProperty('label');
    });
  });

  it('returns an empty array for an unknown credential', async () => {
    const modules = await getModules('does-not-exist');
    expect(modules).toEqual([]);
  });

  it('renames the cdrs module for eMSP-role credentials', async () => {
    const credentials = await getCredentials();
    const emsp = credentials.find((c) => c.role === 'eMSP');
    const modules = await getModules(emsp.id);
    const keys = modules.map((m) => m.key);
    expect(keys).toContain('emsp-cdrs');
    expect(keys).not.toContain('cdrs');
  });
});

describe('getLogs', () => {
  it('scopes logs to the given module and credential', async () => {
    const credentials = await getCredentials();
    const cpo = credentials.find((c) => c.role === 'CPO');
    const logs = await getLogs('sessions', cpo.id);
    expect(logs.length).toBeGreaterThan(0);
    logs.forEach((log) => {
      expect(log.module).toBe('sessions');
      expect(log.ocpiCredential).toBe(cpo.id);
    });
  });

  it('applies filters passed through to filterLogs', async () => {
    const credentials = await getCredentials();
    const cpo = credentials.find((c) => c.role === 'CPO');
    const all = await getLogs('sessions', cpo.id);
    const filtered = await getLogs('sessions', cpo.id, { method: 'PUT' });
    expect(filtered.length).toBeLessThanOrEqual(all.length);
    filtered.forEach((log) => expect(log.request.method).toBe('PUT'));
  });

  it('returns an empty array for a module with no logs on that credential', async () => {
    const logs = await getLogs('not-a-real-module', 'not-a-real-credential');
    expect(logs).toEqual([]);
  });
});

describe('getLogById', () => {
  it('finds the known anchor session record by id', async () => {
    const log = await getLogById('7d3f9a2b1c4e5f6a7b8c9d01');
    expect(log).not.toBeNull();
    expect(log.booking).toBe('6aa91a7c3912022999e479d7');
  });

  it('returns null for an unknown id', async () => {
    const log = await getLogById('does-not-exist');
    expect(log).toBeNull();
  });
});
