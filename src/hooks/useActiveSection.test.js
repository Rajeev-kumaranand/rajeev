import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import useActiveSection from './useActiveSection.js';

// ─── IntersectionObserver mock ────────────────────────────────────────────────

let observerCallback = null;
const observedElements = new Set();

const observeMock = vi.fn((el) => observedElements.add(el));
const disconnectMock = vi.fn(() => observedElements.clear());
const unobserveMock = vi.fn((el) => observedElements.delete(el));

beforeEach(() => {
  observedElements.clear();
  observeMock.mockClear();
  disconnectMock.mockClear();
  unobserveMock.mockClear();
  observerCallback = null;

  // IntersectionObserver must be a constructor (class-like function)
  global.IntersectionObserver = vi.fn(function (callback) {
    observerCallback = callback;
    this.observe = observeMock;
    this.disconnect = disconnectMock;
    this.unobserve = unobserveMock;
  });
});

afterEach(() => {
  observerCallback = null;
});

// ─── Unit Tests ───────────────────────────────────────────────────────────────

describe('useActiveSection — unit tests', () => {
  it('returns the first sectionId as default before any intersection events', () => {
    const sectionIds = ['hero', 'about', 'skills'];
    const { result } = renderHook(() => useActiveSection(sectionIds));
    expect(result.current).toBe('hero');
  });

  it('returns empty string when sectionIds is empty', () => {
    const { result } = renderHook(() => useActiveSection([]));
    expect(result.current).toBe('');
  });

  it('creates an IntersectionObserver with threshold 0.4', () => {
    renderHook(() => useActiveSection(['hero', 'about']));
    expect(global.IntersectionObserver).toHaveBeenCalledWith(
      expect.any(Function),
      { threshold: 0.4 }
    );
  });

  it('observes DOM elements for each provided sectionId', () => {
    // Create DOM elements
    const heroEl = document.createElement('section');
    heroEl.id = 'hero';
    const aboutEl = document.createElement('section');
    aboutEl.id = 'about';
    document.body.appendChild(heroEl);
    document.body.appendChild(aboutEl);

    renderHook(() => useActiveSection(['hero', 'about']));

    expect(observeMock).toHaveBeenCalledWith(heroEl);
    expect(observeMock).toHaveBeenCalledWith(aboutEl);

    document.body.removeChild(heroEl);
    document.body.removeChild(aboutEl);
  });

  it('updates activeId when IntersectionObserver fires with isIntersecting: true', () => {
    const aboutEl = document.createElement('section');
    aboutEl.id = 'about';
    document.body.appendChild(aboutEl);

    const { result } = renderHook(() => useActiveSection(['hero', 'about', 'skills']));

    expect(result.current).toBe('hero');

    act(() => {
      observerCallback([
        { isIntersecting: true, target: aboutEl },
      ]);
    });

    expect(result.current).toBe('about');

    document.body.removeChild(aboutEl);
  });

  it('does not update activeId when isIntersecting is false', () => {
    const aboutEl = document.createElement('section');
    aboutEl.id = 'about';
    document.body.appendChild(aboutEl);

    const { result } = renderHook(() => useActiveSection(['hero', 'about']));

    act(() => {
      observerCallback([
        { isIntersecting: false, target: aboutEl },
      ]);
    });

    // Should still be the default (first id)
    expect(result.current).toBe('hero');

    document.body.removeChild(aboutEl);
  });

  it('disconnects the observer on unmount', () => {
    const { unmount } = renderHook(() => useActiveSection(['hero', 'about']));
    unmount();
    expect(disconnectMock).toHaveBeenCalled();
  });

  it('handles sectionIds where some elements do not exist in the DOM', () => {
    // 'nonexistent' has no DOM element — should not throw
    expect(() => {
      renderHook(() => useActiveSection(['hero', 'nonexistent']));
    }).not.toThrow();
  });
});
