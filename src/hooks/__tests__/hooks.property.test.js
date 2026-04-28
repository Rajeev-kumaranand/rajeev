// Feature: admin-cms-completion
// Property tests for public data hooks

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { test, fc } from '@fast-check/vitest';
import { renderHook, waitFor } from '@testing-library/react';

// Import the static fallback data to compare against
import profileFallback from '../../data/profile.json';
import projectsFallback from '../../data/projects.json';

import useProfileData from '../useProfileData';
import useProjectsData from '../useProjectsData';

// ── Property 12: Public hooks fall back to static data on API failure ─────────
// Feature: admin-cms-completion, Property 12: Public hooks fall back to static data on API failure
// Validates: Requirements 11.1, 11.2
describe('Property 12: Public hooks fall back to static data on API failure', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  test.prop(
    [
      fc.oneof(
        fc.constant(new Error('Network error')),
        fc.constant(new Error('Failed to fetch')),
        fc.string({ minLength: 1, maxLength: 50 }).map(msg => new Error(msg)),
      ),
    ],
    { numRuns: 10 }
  )(
    'useProfileData returns profile.json data when fetch rejects',
    async (networkError) => {
      vi.unstubAllGlobals();

      // Mock fetch to reject
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(networkError));

      const { result } = renderHook(() => useProfileData());

      // Initially returns fallback data with loading=true
      expect(result.current.data).toEqual(profileFallback);

      // Wait for the hook to finish loading
      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      }, { timeout: 3000 });

      // After failure, should still return the static fallback data
      expect(result.current.data).toEqual(profileFallback);
      expect(result.current.loading).toBe(false);
    }
  );

  test.prop(
    [
      fc.oneof(
        fc.constant(new Error('Network error')),
        fc.constant(new Error('Failed to fetch')),
        fc.string({ minLength: 1, maxLength: 50 }).map(msg => new Error(msg)),
      ),
    ],
    { numRuns: 10 }
  )(
    'useProjectsData returns projects.json data when fetch rejects',
    async (networkError) => {
      vi.unstubAllGlobals();

      // Mock fetch to reject
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(networkError));

      const { result } = renderHook(() => useProjectsData());

      // Initially returns fallback data with loading=true
      expect(result.current.data).toEqual(projectsFallback);

      // Wait for the hook to finish loading
      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      }, { timeout: 3000 });

      // After failure, should still return the static fallback data
      expect(result.current.data).toEqual(projectsFallback);
      expect(result.current.loading).toBe(false);
    }
  );

  test.prop(
    [fc.integer({ min: 400, max: 599 })],
    { numRuns: 10 }
  )(
    'useProfileData returns profile.json data when fetch returns non-2xx response',
    async (statusCode) => {
      vi.unstubAllGlobals();

      // Mock fetch to return a non-2xx response
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
        ok: false,
        status: statusCode,
        json: async () => ({ error: 'Server error' }),
      }));

      const { result } = renderHook(() => useProfileData());

      // Wait for the hook to finish loading
      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      }, { timeout: 3000 });

      // After failure, should return the static fallback data
      expect(result.current.data).toEqual(profileFallback);
    }
  );

  test.prop(
    [fc.integer({ min: 400, max: 599 })],
    { numRuns: 10 }
  )(
    'useProjectsData returns projects.json data when fetch returns non-2xx response',
    async (statusCode) => {
      vi.unstubAllGlobals();

      // Mock fetch to return a non-2xx response
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
        ok: false,
        status: statusCode,
        json: async () => ({ error: 'Server error' }),
      }));

      const { result } = renderHook(() => useProjectsData());

      // Wait for the hook to finish loading
      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      }, { timeout: 3000 });

      // After failure, should return the static fallback data
      expect(result.current.data).toEqual(projectsFallback);
    }
  );
});


// ── Mock service modules for the new hooks ────────────────────────────────────
// These hooks call service functions, NOT fetch directly.
vi.mock('../../services/workProjectService', () => ({
  getWorkProjects: vi.fn(),
}));
vi.mock('../../services/experienceService', () => ({
  getExperience: vi.fn(),
}));
vi.mock('../../services/techStackService', () => ({
  getTechStack: vi.fn(),
}));
vi.mock('../../services/galleryService', () => ({
  getGallery: vi.fn(),
}));
vi.mock('../../services/footerService', () => ({
  getFooter: vi.fn(),
}));

import { getWorkProjects } from '../../services/workProjectService';
import { getExperience }   from '../../services/experienceService';
import { getTechStack }    from '../../services/techStackService';
import { getGallery }      from '../../services/galleryService';
import { getFooter }       from '../../services/footerService';

import useWorkProjectsData, { normalise } from '../useWorkProjectsData';
import useExperienceData                  from '../useExperienceData';
import useTechStackData, { techStackFallback } from '../useTechStackData';
import useGalleryData                     from '../useGalleryData';
import useFooterData                      from '../useFooterData';

// Fallback data for comparison
import workProjectsRaw    from '../../data/workProjects';
import footerFallbackData from '../../data/footerData';

const workProjectsFallback = workProjectsRaw.map(normalise);

const experienceFallback = profileFallback.experience || [];

// ── Property: useWorkProjectsData ─────────────────────────────────────────────
// Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.11 (Correctness Properties 2, 3, 4)
describe('Property: useWorkProjectsData hook contract', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('loading is true on mount before promise resolves, false after', async () => {
    let resolve;
    vi.mocked(getWorkProjects).mockReturnValue(new Promise(r => { resolve = r; }));

    const { result } = renderHook(() => useWorkProjectsData());
    expect(result.current.loading).toBe(true);

    resolve([]);
    await waitFor(() => expect(result.current.loading).toBe(false));
  });

  test.prop(
    [fc.array(fc.record({ id: fc.string(), title: fc.string() }), { maxLength: 5 })],
    { numRuns: 10 }
  )(
    'success state: data equals normalised API response and error is null',
    async (apiResponse) => {
      vi.mocked(getWorkProjects).mockResolvedValue(apiResponse);

      const { result } = renderHook(() => useWorkProjectsData());
      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.error).toBeNull();
      expect(result.current.data).toEqual(apiResponse.map(normalise));
    }
  );

  test.prop(
    [fc.string({ minLength: 1, maxLength: 50 }).map(msg => new Error(msg))],
    { numRuns: 10 }
  )(
    'failure state: data deep-equals static fallback and error is non-null',
    async (err) => {
      vi.mocked(getWorkProjects).mockRejectedValue(err);

      const { result } = renderHook(() => useWorkProjectsData());
      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.error).not.toBeNull();
      expect(result.current.data).toEqual(workProjectsFallback);
    }
  );

  it('no-retry: service is called exactly once after failure', async () => {
    vi.mocked(getWorkProjects).mockRejectedValue(new Error('fail'));

    const { result } = renderHook(() => useWorkProjectsData());
    await waitFor(() => expect(result.current.loading).toBe(false));

    // Wait a bit to confirm no retry
    await new Promise(r => setTimeout(r, 100));
    expect(vi.mocked(getWorkProjects)).toHaveBeenCalledTimes(1);
  });
});

// ── Property: useExperienceData ───────────────────────────────────────────────
// Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.11 (Correctness Properties 2, 3, 4)
describe('Property: useExperienceData hook contract', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('loading is true on mount before promise resolves, false after', async () => {
    let resolve;
    vi.mocked(getExperience).mockReturnValue(new Promise(r => { resolve = r; }));

    const { result } = renderHook(() => useExperienceData());
    expect(result.current.loading).toBe(true);

    resolve([]);
    await waitFor(() => expect(result.current.loading).toBe(false));
  });

  test.prop(
    [fc.array(fc.record({ company: fc.string(), role: fc.string() }), { maxLength: 5 })],
    { numRuns: 10 }
  )(
    'success state: data equals API response and error is null',
    async (apiResponse) => {
      vi.mocked(getExperience).mockResolvedValue(apiResponse);

      const { result } = renderHook(() => useExperienceData());
      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.error).toBeNull();
      expect(result.current.data).toEqual(apiResponse);
    }
  );

  test.prop(
    [fc.string({ minLength: 1, maxLength: 50 }).map(msg => new Error(msg))],
    { numRuns: 10 }
  )(
    'failure state: data deep-equals experience fallback and error is non-null',
    async (err) => {
      vi.mocked(getExperience).mockRejectedValue(err);

      const { result } = renderHook(() => useExperienceData());
      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.error).not.toBeNull();
      expect(result.current.data).toEqual(experienceFallback);
    }
  );

  it('no-retry: service is called exactly once after failure', async () => {
    vi.mocked(getExperience).mockRejectedValue(new Error('fail'));

    const { result } = renderHook(() => useExperienceData());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await new Promise(r => setTimeout(r, 100));
    expect(vi.mocked(getExperience)).toHaveBeenCalledTimes(1);
  });
});

// ── Property: useTechStackData ────────────────────────────────────────────────
// Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.11 (Correctness Properties 2, 3, 4)
describe('Property: useTechStackData hook contract', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('loading is true on mount before promise resolves, false after', async () => {
    let resolve;
    vi.mocked(getTechStack).mockReturnValue(new Promise(r => { resolve = r; }));

    const { result } = renderHook(() => useTechStackData());
    expect(result.current.loading).toBe(true);

    resolve([]);
    await waitFor(() => expect(result.current.loading).toBe(false));
  });

  test.prop(
    [fc.array(fc.record({ category: fc.string(), items: fc.array(fc.record({ label: fc.string() }), { maxLength: 3 }) }), { maxLength: 3 })],
    { numRuns: 10 }
  )(
    'success state: data equals API response and error is null',
    async (apiResponse) => {
      vi.mocked(getTechStack).mockResolvedValue(apiResponse);

      const { result } = renderHook(() => useTechStackData());
      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.error).toBeNull();
      expect(result.current.data).toEqual(apiResponse);
    }
  );

  test.prop(
    [fc.string({ minLength: 1, maxLength: 50 }).map(msg => new Error(msg))],
    { numRuns: 10 }
  )(
    'failure state: data deep-equals techStack fallback and error is non-null',
    async (err) => {
      vi.mocked(getTechStack).mockRejectedValue(err);

      const { result } = renderHook(() => useTechStackData());
      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.error).not.toBeNull();
      expect(result.current.data).toEqual(techStackFallback);
    }
  );

  it('no-retry: service is called exactly once after failure', async () => {
    vi.mocked(getTechStack).mockRejectedValue(new Error('fail'));

    const { result } = renderHook(() => useTechStackData());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await new Promise(r => setTimeout(r, 100));
    expect(vi.mocked(getTechStack)).toHaveBeenCalledTimes(1);
  });
});

// ── Property: useGalleryData ──────────────────────────────────────────────────
// Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.11 (Correctness Properties 2, 3, 4)
describe('Property: useGalleryData hook contract', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('loading is true on mount before promise resolves, false after', async () => {
    let resolve;
    vi.mocked(getGallery).mockReturnValue(new Promise(r => { resolve = r; }));

    const { result } = renderHook(() => useGalleryData());
    expect(result.current.loading).toBe(true);

    resolve([]);
    await waitFor(() => expect(result.current.loading).toBe(false));
  });

  test.prop(
    [fc.array(fc.record({ id: fc.integer(), type: fc.constantFrom('image', 'video'), src: fc.string() }), { maxLength: 5 })],
    { numRuns: 10 }
  )(
    'success state: data equals API response and error is null',
    async (apiResponse) => {
      vi.mocked(getGallery).mockResolvedValue(apiResponse);

      const { result } = renderHook(() => useGalleryData());
      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.error).toBeNull();
      expect(result.current.data).toEqual(apiResponse);
    }
  );

  test.prop(
    [fc.string({ minLength: 1, maxLength: 50 }).map(msg => new Error(msg))],
    { numRuns: 10 }
  )(
    'failure state: data deep-equals empty array fallback and error is non-null',
    async (err) => {
      vi.mocked(getGallery).mockRejectedValue(err);

      const { result } = renderHook(() => useGalleryData());
      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.error).not.toBeNull();
      expect(result.current.data).toEqual([]);
    }
  );

  it('no-retry: service is called exactly once after failure', async () => {
    vi.mocked(getGallery).mockRejectedValue(new Error('fail'));

    const { result } = renderHook(() => useGalleryData());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await new Promise(r => setTimeout(r, 100));
    expect(vi.mocked(getGallery)).toHaveBeenCalledTimes(1);
  });
});

// ── Property: useFooterData ───────────────────────────────────────────────────
// Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.11 (Correctness Properties 2, 3, 4)
describe('Property: useFooterData hook contract', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('loading is true on mount before promise resolves, false after', async () => {
    let resolve;
    vi.mocked(getFooter).mockReturnValue(new Promise(r => { resolve = r; }));

    const { result } = renderHook(() => useFooterData());
    expect(result.current.loading).toBe(true);

    resolve({});
    await waitFor(() => expect(result.current.loading).toBe(false));
  });

  test.prop(
    [fc.record({ cta: fc.record({ heading: fc.string() }), navGroups: fc.array(fc.record({ title: fc.string() }), { maxLength: 3 }) })],
    { numRuns: 10 }
  )(
    'success state: data equals API response and error is null',
    async (apiResponse) => {
      vi.mocked(getFooter).mockResolvedValue(apiResponse);

      const { result } = renderHook(() => useFooterData());
      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.error).toBeNull();
      expect(result.current.data).toEqual(apiResponse);
    }
  );

  test.prop(
    [fc.string({ minLength: 1, maxLength: 50 }).map(msg => new Error(msg))],
    { numRuns: 10 }
  )(
    'failure state: data deep-equals footerData.js fallback and error is non-null',
    async (err) => {
      vi.mocked(getFooter).mockRejectedValue(err);

      const { result } = renderHook(() => useFooterData());
      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.error).not.toBeNull();
      expect(result.current.data).toEqual(footerFallbackData);
    }
  );

  it('no-retry: service is called exactly once after failure', async () => {
    vi.mocked(getFooter).mockRejectedValue(new Error('fail'));

    const { result } = renderHook(() => useFooterData());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await new Promise(r => setTimeout(r, 100));
    expect(vi.mocked(getFooter)).toHaveBeenCalledTimes(1);
  });
});

// ── Property 12.2: normalise function ────────────────────────────────────────
// Validates: Requirements 3.11 (Correctness Property 5 — Work project normalisation)
describe('Property 12.2: normalise function for useWorkProjectsData', () => {
  test.prop(
    [
      fc.record({
        slug:              fc.string({ minLength: 1, maxLength: 30 }).filter(s => !s.includes('/')),
        contribution_type: fc.string({ minLength: 1, maxLength: 50 }),
        tech_stack:        fc.array(fc.string({ minLength: 1, maxLength: 20 }), { maxLength: 10 }),
        title:             fc.string({ minLength: 1, maxLength: 50 }),
      }),
    ],
    { numRuns: 50 }
  )(
    'normalise maps contribution_type → contributionType for arbitrary rows',
    (row) => {
      const result = normalise(row);
      expect(result.contributionType).toBe(row.contribution_type);
    }
  );

  test.prop(
    [
      fc.record({
        slug:              fc.string({ minLength: 1, maxLength: 30 }).filter(s => !s.includes('/')),
        contribution_type: fc.string({ minLength: 1, maxLength: 50 }),
        tech_stack:        fc.array(fc.string({ minLength: 1, maxLength: 20 }), { maxLength: 10 }),
        title:             fc.string({ minLength: 1, maxLength: 50 }),
      }),
    ],
    { numRuns: 50 }
  )(
    'normalise maps tech_stack → techStack for arbitrary rows',
    (row) => {
      const result = normalise(row);
      expect(result.techStack).toEqual(row.tech_stack);
    }
  );

  test.prop(
    [
      fc.record({
        slug:              fc.string({ minLength: 1, maxLength: 30 }).filter(s => !s.includes('/')),
        contribution_type: fc.string({ minLength: 1, maxLength: 50 }),
        tech_stack:        fc.array(fc.string({ minLength: 1, maxLength: 20 }), { maxLength: 10 }),
        title:             fc.string({ minLength: 1, maxLength: 50 }),
      }),
    ],
    { numRuns: 50 }
  )(
    'normalise derives detailPageRoute as "/work/" + slug for arbitrary rows',
    (row) => {
      const result = normalise(row);
      expect(result.detailPageRoute).toBe('/work/' + row.slug);
    }
  );
});
