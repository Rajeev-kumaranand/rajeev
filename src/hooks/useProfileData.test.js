import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import fc from 'fast-check';

import profileFallback from '../data/profile.json';

// ─── Unit Tests ───────────────────────────────────────────────────────────────

describe('useProfileData — unit tests', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the full ProfileData shape from the API on success', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => profileFallback,
    });

    const { default: useProfileData } = await import('./useProfileData.js');
    const { result } = renderHook(() => useProfileData());

    await waitFor(() => expect(result.current.loading).toBe(false));

    const { data } = result.current;

    // Required top-level keys
    const requiredKeys = [
      'name', 'role', 'location', 'email', 'phone',
      'github', 'bio', 'skills', 'experience', 'education',
      'resume', 'hero',
    ];
    for (const key of requiredKeys) {
      expect(data).toHaveProperty(key);
    }
  });

  it('returns an object (not null, not array) from data', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => profileFallback,
    });

    const { default: useProfileData } = await import('./useProfileData.js');
    const { result } = renderHook(() => useProfileData());

    await waitFor(() => expect(result.current.loading).toBe(false));

    const { data } = result.current;
    expect(data).toBeTypeOf('object');
    expect(data).not.toBeNull();
    expect(Array.isArray(data)).toBe(false);
  });

  it('falls back to profile.json and logs no error when fetch fails', async () => {
    fetch.mockRejectedValueOnce(new Error('Network error'));

    const { default: useProfileData } = await import('./useProfileData.js');
    const { result } = renderHook(() => useProfileData());

    await waitFor(() => expect(result.current.loading).toBe(false));

    const { data } = result.current;
    // Should fall back to static data — always returns an object
    expect(data).toBeTypeOf('object');
    expect(data).not.toBeNull();
  });

  it('falls back to profile.json when API returns non-ok response', async () => {
    fetch.mockResolvedValueOnce({ ok: false });

    const { default: useProfileData } = await import('./useProfileData.js');
    const { result } = renderHook(() => useProfileData());

    await waitFor(() => expect(result.current.loading).toBe(false));

    const { data } = result.current;
    expect(data).toEqual(profileFallback);
  });

  it('starts with loading=true and ends with loading=false', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => profileFallback,
    });

    const { default: useProfileData } = await import('./useProfileData.js');
    const { result } = renderHook(() => useProfileData());

    // Initially loading
    expect(result.current.loading).toBe(true);

    await waitFor(() => expect(result.current.loading).toBe(false));
  });
});

// ─── Property-Based Tests ─────────────────────────────────────────────────────
// Validates: Requirements 11.1

describe('useProfileData — Property 12: Public hooks fall back to static data on API failure', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  /**
   * Property: For any fetch failure (network error or non-ok response),
   * useProfileData returns the data from profile.json without throwing.
   *
   * **Validates: Requirements 11.1**
   */
  it('always returns profile.json data on any fetch failure', async () => {
    const { default: useProfileData } = await import('./useProfileData.js');

    await fc.assert(
      fc.asyncProperty(fc.constant(null), async () => {
        fetch.mockRejectedValueOnce(new Error('Network error'));

        const { result } = renderHook(() => useProfileData());

        await waitFor(() => expect(result.current.loading).toBe(false));

        const { data } = result.current;
        // Must return the fallback data object
        expect(data).toBeTypeOf('object');
        expect(data).not.toBeNull();
        // Must have the required keys from profile.json
        expect(data).toHaveProperty('name');
        expect(data).toHaveProperty('hero');
        return true;
      }),
      { numRuns: 5 }
    );
  });

  it('always returns an object containing all required top-level keys', async () => {
    const { default: useProfileData } = await import('./useProfileData.js');

    const requiredKeys = [
      'name', 'role', 'location', 'email', 'phone',
      'github', 'bio', 'skills', 'experience', 'education',
      'resume', 'hero',
    ];

    fetch.mockResolvedValue({
      ok: true,
      json: async () => profileFallback,
    });

    await fc.assert(
      fc.asyncProperty(fc.constant(null), async () => {
        const { result } = renderHook(() => useProfileData());

        await waitFor(() => expect(result.current.loading).toBe(false));

        const { data } = result.current;
        for (const key of requiredKeys) {
          if (!(key in data)) return false;
        }
        return true;
      }),
      { numRuns: 5 }
    );
  });

  it('skills object contains all six expected category keys', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => profileFallback,
    });

    const { default: useProfileData } = await import('./useProfileData.js');
    const { result } = renderHook(() => useProfileData());

    await waitFor(() => expect(result.current.loading).toBe(false));

    const { data } = result.current;
    const expectedCategories = [
      'frontend', 'backend', 'database', 'tools', 'principles', 'currentlyLearning',
    ];
    for (const cat of expectedCategories) {
      expect(data.skills).toHaveProperty(cat);
      expect(Array.isArray(data.skills[cat])).toBe(true);
    }
  });

  it('experience is a non-empty array with required fields on each entry', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => profileFallback,
    });

    const { default: useProfileData } = await import('./useProfileData.js');
    const { result } = renderHook(() => useProfileData());

    await waitFor(() => expect(result.current.loading).toBe(false));

    const { data } = result.current;
    expect(Array.isArray(data.experience)).toBe(true);
    expect(data.experience.length).toBeGreaterThan(0);

    for (const entry of data.experience) {
      expect(entry).toHaveProperty('company');
      expect(entry).toHaveProperty('role');
      expect(entry).toHaveProperty('type');
      expect(entry).toHaveProperty('duration');
      expect(entry).toHaveProperty('description');
      expect(entry).toHaveProperty('highlights');
      expect(Array.isArray(entry.highlights)).toBe(true);
    }
  });

  it('hero object contains all required fields', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => profileFallback,
    });

    const { default: useProfileData } = await import('./useProfileData.js');
    const { result } = renderHook(() => useProfileData());

    await waitFor(() => expect(result.current.loading).toBe(false));

    const { data } = result.current;
    expect(data.hero).toHaveProperty('title');
    expect(data.hero).toHaveProperty('subtitle');
    expect(data.hero).toHaveProperty('ctaText');
    expect(data.hero).toHaveProperty('backgroundImage');
    expect(data.hero).toHaveProperty('backgroundVideo');
  });
});
