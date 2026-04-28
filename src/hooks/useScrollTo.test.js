import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import useScrollTo from './useScrollTo.js';

// ─── Unit Tests ───────────────────────────────────────────────────────────────

describe('useScrollTo — unit tests', () => {
  let targetEl;

  beforeEach(() => {
    // Create a target element in the DOM
    targetEl = document.createElement('section');
    targetEl.id = 'contact';
    document.body.appendChild(targetEl);

    // Clean up any Lenis mock
    delete window.__lenis;
  });

  afterEach(() => {
    document.body.removeChild(targetEl);
    delete window.__lenis;
    vi.restoreAllMocks();
  });

  it('returns a function', () => {
    const { result } = renderHook(() => useScrollTo());
    expect(typeof result.current).toBe('function');
  });

  it('calls window.__lenis.scrollTo with the element and duration 1.2 when Lenis is available', () => {
    const mockScrollTo = vi.fn();
    window.__lenis = { scrollTo: mockScrollTo };

    const { result } = renderHook(() => useScrollTo());
    result.current('contact');

    expect(mockScrollTo).toHaveBeenCalledWith(targetEl, { duration: 1.2 });
  });

  it('falls back to native scrollIntoView when window.__lenis is not set', () => {
    const scrollIntoViewMock = vi.fn();
    targetEl.scrollIntoView = scrollIntoViewMock;

    const { result } = renderHook(() => useScrollTo());
    result.current('contact');

    expect(scrollIntoViewMock).toHaveBeenCalledWith({ behavior: 'smooth' });
  });

  it('logs a warning and does nothing when the target element is not found', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const { result } = renderHook(() => useScrollTo());
    result.current('nonexistent-section');

    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining('nonexistent-section')
    );
  });

  it('does not call lenis.scrollTo when element is not found', () => {
    const mockScrollTo = vi.fn();
    window.__lenis = { scrollTo: mockScrollTo };

    const { result } = renderHook(() => useScrollTo());
    result.current('nonexistent-section');

    expect(mockScrollTo).not.toHaveBeenCalled();
  });

  it('scrolls to different sections correctly', () => {
    const heroEl = document.createElement('section');
    heroEl.id = 'hero';
    document.body.appendChild(heroEl);

    const mockScrollTo = vi.fn();
    window.__lenis = { scrollTo: mockScrollTo };

    const { result } = renderHook(() => useScrollTo());
    result.current('hero');

    expect(mockScrollTo).toHaveBeenCalledWith(heroEl, { duration: 1.2 });

    document.body.removeChild(heroEl);
  });
});
