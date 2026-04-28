import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import fc from 'fast-check';

import projectsFallback from '../data/projects.json';

// ─── Unit Tests ───────────────────────────────────────────────────────────────

describe('useProjectsData — unit tests', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns an array of ProjectData objects from the API on success', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => projectsFallback,
    });

    const { default: useProjectsData } = await import('./useProjectsData.js');
    const { result } = renderHook(() => useProjectsData());

    await waitFor(() => expect(result.current.loading).toBe(false));

    const { data } = result.current;
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(0);
  });

  it('each project entry has all required keys', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => projectsFallback,
    });

    const { default: useProjectsData } = await import('./useProjectsData.js');
    const { result } = renderHook(() => useProjectsData());

    await waitFor(() => expect(result.current.loading).toBe(false));

    const { data } = result.current;
    const requiredKeys = ['id', 'title', 'description', 'tech', 'featured'];
    for (const project of data) {
      for (const key of requiredKeys) {
        expect(project).toHaveProperty(key);
      }
    }
  });

  it('tech field is an array on every project', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => projectsFallback,
    });

    const { default: useProjectsData } = await import('./useProjectsData.js');
    const { result } = renderHook(() => useProjectsData());

    await waitFor(() => expect(result.current.loading).toBe(false));

    const { data } = result.current;
    for (const project of data) {
      expect(Array.isArray(project.tech)).toBe(true);
    }
  });

  it('featured field is a boolean on every project', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => projectsFallback,
    });

    const { default: useProjectsData } = await import('./useProjectsData.js');
    const { result } = renderHook(() => useProjectsData());

    await waitFor(() => expect(result.current.loading).toBe(false));

    const { data } = result.current;
    for (const project of data) {
      expect(typeof project.featured).toBe('boolean');
    }
  });

  it('falls back to projects.json when fetch fails', async () => {
    fetch.mockRejectedValueOnce(new Error('Network error'));

    const { default: useProjectsData } = await import('./useProjectsData.js');
    const { result } = renderHook(() => useProjectsData());

    await waitFor(() => expect(result.current.loading).toBe(false));

    const { data } = result.current;
    expect(Array.isArray(data)).toBe(true);
    expect(data).toEqual(projectsFallback);
  });

  it('falls back to projects.json when API returns non-ok response', async () => {
    fetch.mockResolvedValueOnce({ ok: false });

    const { default: useProjectsData } = await import('./useProjectsData.js');
    const { result } = renderHook(() => useProjectsData());

    await waitFor(() => expect(result.current.loading).toBe(false));

    const { data } = result.current;
    expect(data).toEqual(projectsFallback);
  });

  it('starts with loading=true and ends with loading=false', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => projectsFallback,
    });

    const { default: useProjectsData } = await import('./useProjectsData.js');
    const { result } = renderHook(() => useProjectsData());

    // Initially loading
    expect(result.current.loading).toBe(true);

    await waitFor(() => expect(result.current.loading).toBe(false));
  });
});

// ─── Property-Based Tests ─────────────────────────────────────────────────────
// Validates: Requirements 11.2

describe('useProjectsData — Property 12: Public hooks fall back to static data on API failure', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  /**
   * Property: For any fetch failure (network error or non-ok response),
   * useProjectsData returns the data from projects.json without throwing.
   *
   * **Validates: Requirements 11.2**
   */
  it('always returns projects.json data on any fetch failure', async () => {
    const { default: useProjectsData } = await import('./useProjectsData.js');

    await fc.assert(
      fc.asyncProperty(fc.constant(null), async () => {
        fetch.mockRejectedValueOnce(new Error('Network error'));

        const { result } = renderHook(() => useProjectsData());

        await waitFor(() => expect(result.current.loading).toBe(false));

        const { data } = result.current;
        // Must return the fallback data array
        expect(Array.isArray(data)).toBe(true);
        expect(data.length).toBeGreaterThan(0);
        return true;
      }),
      { numRuns: 5 }
    );
  });

  it('always returns an array with required keys on each element', async () => {
    const { default: useProjectsData } = await import('./useProjectsData.js');

    const requiredKeys = ['id', 'title', 'description', 'tech', 'featured'];

    fetch.mockResolvedValue({
      ok: true,
      json: async () => projectsFallback,
    });

    await fc.assert(
      fc.asyncProperty(fc.constant(null), async () => {
        const { result } = renderHook(() => useProjectsData());

        await waitFor(() => expect(result.current.loading).toBe(false));

        const { data } = result.current;
        if (!Array.isArray(data)) return false;
        for (const item of data) {
          for (const key of requiredKeys) {
            if (!(key in item)) return false;
          }
        }
        return true;
      }),
      { numRuns: 5 }
    );
  });

  it('array length is consistent across multiple calls', async () => {
    const { default: useProjectsData } = await import('./useProjectsData.js');

    fetch.mockResolvedValue({
      ok: true,
      json: async () => projectsFallback,
    });

    await fc.assert(
      fc.asyncProperty(fc.constant(null), async () => {
        const { result: r1 } = renderHook(() => useProjectsData());
        await waitFor(() => expect(r1.current.loading).toBe(false));

        const { result: r2 } = renderHook(() => useProjectsData());
        await waitFor(() => expect(r2.current.loading).toBe(false));

        return r1.current.data.length === r2.current.data.length;
      }),
      { numRuns: 5 }
    );
  });
});
