// Property-based tests for the API client
// Validates: Correctness Property 1 — API Client error propagation

import { describe, it, expect, vi, afterEach } from 'vitest';
import { test, fc } from '@fast-check/vitest';
import apiClient from '../client';

afterEach(() => {
  vi.unstubAllGlobals();
});

// ── Property 12.3: apiClient.get error propagation ────────────────────────────
// Validates: Requirements 1.1, 1.2, 1.3, 1.4, 1.5 (Correctness Property 1)
describe('Property 12.3: apiClient.get throws Error with correct .status for non-2xx responses', () => {
  test.prop(
    [fc.integer({ min: 400, max: 599 })],
    { numRuns: 20 }
  )(
    'throws an Error with .status equal to the HTTP status code for any 4xx/5xx response',
    async (statusCode) => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
        ok: false,
        status: statusCode,
        json: async () => ({}),
      }));

      await expect(apiClient.get('/test')).rejects.toMatchObject({ status: statusCode });
    }
  );

  it('returns parsed JSON for a successful 2xx response', async () => {
    const mockData = { id: 1, name: 'Test' };

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockData,
    }));

    const result = await apiClient.get('/test');
    expect(result).toEqual(mockData);
  });

  it('throws an Error with .status for a 404 response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({ error: 'Not found' }),
    }));

    await expect(apiClient.get('/missing')).rejects.toMatchObject({ status: 404 });
  });

  it('throws an Error with .status for a 500 response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({ error: 'Internal server error' }),
    }));

    await expect(apiClient.get('/error')).rejects.toMatchObject({ status: 500 });
  });
});
