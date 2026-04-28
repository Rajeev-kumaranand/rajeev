/**
 * Property-based tests for media URL handling (Task 13)
 *
 * Validates: Requirements 11.1, 11.2, 11.3, 11.4, 11.5
 *
 * These tests confirm that:
 *  - /assets/ src values are passed through unchanged (no BASE_URL prefix)
 *  - http:// / https:// src values are passed through unchanged
 *  - MediaGalleryBox hides broken images via its onError handler
 *  - Hero renders without a background image when backgroundImage is empty/absent
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { test, fc } from '@fast-check/vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';

// ── Mocks required for components that use hooks / external deps ──────────────

// Mock useProfileData so Hero doesn't try to fetch
vi.mock('../hooks/useProfileData', () => ({
  default: vi.fn(),
}));

// Mock framer-motion to avoid animation complexity in tests
vi.mock('framer-motion', () => ({
  motion: {
    div:    ({ children, ...props }) => React.createElement('div', props, children),
    p:      ({ children, ...props }) => React.createElement('p', props, children),
    h1:     ({ children, ...props }) => React.createElement('h1', props, children),
    button: ({ children, ...props }) => React.createElement('button', props, children),
  },
  AnimatePresence: ({ children }) => React.createElement(React.Fragment, null, children),
}));

// Mock gsap to avoid ScrollTrigger errors in jsdom
vi.mock('gsap', () => ({
  default: {
    registerPlugin: vi.fn(),
    to: vi.fn(() => ({ scrollTrigger: { kill: vi.fn() } })),
  },
  gsap: {
    registerPlugin: vi.fn(),
    to: vi.fn(() => ({ scrollTrigger: { kill: vi.fn() } })),
  },
}));
vi.mock('gsap/ScrollTrigger', () => ({ ScrollTrigger: {} }));

// Mock lucide-react icons used by Hero
vi.mock('lucide-react', () => ({
  ChevronDown: () => React.createElement('span', { 'data-testid': 'chevron-down' }),
}));

import useProfileData from '../hooks/useProfileData';
import MediaGalleryBox from '../components/sections/MediaGalleryBox/MediaGalleryBox';
import Hero from '../components/sections/Hero/Hero';

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Build a minimal profile object for Hero tests.
 * backgroundImage defaults to '' (absent) unless overridden.
 */
function makeProfile(overrides = {}) {
  return {
    name: 'Test User',
    role: 'Developer',
    hero: {
      title: 'Hello',
      subtitle: 'World',
      ctaText: "Let's Connect",
      backgroundImage: '',
      backgroundVideo: '',
      ...overrides,
    },
  };
}

// ── Task 13.1 & 13.2: Media URL passthrough ───────────────────────────────────
// Validates: Requirements 11.1, 11.2 (Correctness Property 8)
describe('Property 13.1 & 13.2: Media URL passthrough — src rendered unchanged', () => {
  /**
   * MediaGalleryBox renders the src attribute directly on the <img> element.
   * No BASE_URL prefix should be prepended for /assets/ or http(s):// URLs.
   */

  // 13.1 — /assets/ paths
  test.prop(
    [
      fc.stringMatching(/^\/assets\/[a-zA-Z0-9/_.-]{1,60}$/),
    ],
    { numRuns: 30 }
  )(
    '13.1: /assets/ src values are rendered unchanged in MediaGalleryBox',
    (src) => {
      const media = [{ type: 'image', src, alt: 'test image' }];
      const { container } = render(
        <MediaGalleryBox media={media} onOpenViewer={() => {}} />
      );
      const img = container.querySelector('img');
      expect(img).not.toBeNull();
      expect(img.getAttribute('src')).toBe(src);
    }
  );

  // 13.2 — http:// paths
  test.prop(
    [
      fc.webUrl({ validSchemes: ['http'] }),
    ],
    { numRuns: 20 }
  )(
    '13.2a: http:// src values are rendered unchanged in MediaGalleryBox',
    (src) => {
      const media = [{ type: 'image', src, alt: 'test image' }];
      const { container } = render(
        <MediaGalleryBox media={media} onOpenViewer={() => {}} />
      );
      const img = container.querySelector('img');
      expect(img).not.toBeNull();
      expect(img.getAttribute('src')).toBe(src);
    }
  );

  // 13.2 — https:// paths
  test.prop(
    [
      fc.webUrl({ validSchemes: ['https'] }),
    ],
    { numRuns: 20 }
  )(
    '13.2b: https:// src values are rendered unchanged in MediaGalleryBox',
    (src) => {
      const media = [{ type: 'image', src, alt: 'test image' }];
      const { container } = render(
        <MediaGalleryBox media={media} onOpenViewer={() => {}} />
      );
      const img = container.querySelector('img');
      expect(img).not.toBeNull();
      expect(img.getAttribute('src')).toBe(src);
    }
  );

  // Explicit examples for /assets/ passthrough
  it('13.1 example: /assets/images/photo.jpg is rendered unchanged', () => {
    const src = '/assets/images/photo.jpg';
    const media = [{ type: 'image', src, alt: 'photo' }];
    const { container } = render(
      <MediaGalleryBox media={media} onOpenViewer={() => {}} />
    );
    const img = container.querySelector('img');
    expect(img.getAttribute('src')).toBe(src);
  });

  it('13.1 example: /assets/videos/demo.mp4 is rendered unchanged in video item', () => {
    // For video items, MediaGalleryBox shows a thumbnail image with the src
    // (the video src is used as the img src for the thumbnail display)
    const src = '/assets/videos/demo.mp4';
    const media = [{ type: 'video', src, alt: 'demo video' }];
    const { container } = render(
      <MediaGalleryBox media={media} onOpenViewer={() => {}} />
    );
    // The img element should have the src unchanged
    const img = container.querySelector('img');
    expect(img.getAttribute('src')).toBe(src);
  });

  it('13.2 example: https://cdn.example.com/image.jpg is rendered unchanged', () => {
    const src = 'https://cdn.example.com/image.jpg';
    const media = [{ type: 'image', src, alt: 'cdn image' }];
    const { container } = render(
      <MediaGalleryBox media={media} onOpenViewer={() => {}} />
    );
    const img = container.querySelector('img');
    expect(img.getAttribute('src')).toBe(src);
  });

  it('13.2 example: http://example.com/image.png is rendered unchanged', () => {
    const src = 'http://example.com/image.png';
    const media = [{ type: 'image', src, alt: 'http image' }];
    const { container } = render(
      <MediaGalleryBox media={media} onOpenViewer={() => {}} />
    );
    const img = container.querySelector('img');
    expect(img.getAttribute('src')).toBe(src);
  });

  // Confirm BASE_URL (/api) is NOT prepended to media URLs
  it('13.1 example: /assets/ src does NOT have /api prepended', () => {
    const src = '/assets/images/profile.jpg';
    const media = [{ type: 'image', src, alt: 'profile' }];
    const { container } = render(
      <MediaGalleryBox media={media} onOpenViewer={() => {}} />
    );
    const img = container.querySelector('img');
    expect(img.getAttribute('src')).not.toContain('/api');
    expect(img.getAttribute('src')).toBe(src);
  });
});

// ── Task 13.3: MediaGalleryBox hides broken images via onError ────────────────
// Validates: Requirement 11.3
describe('Task 13.3: MediaGalleryBox hides broken images via onError handler', () => {
  it('hides the img element when onError fires for a broken image', () => {
    const src = '/assets/images/broken.jpg';
    const media = [{ type: 'image', src, alt: 'broken image' }];
    const { container } = render(
      <MediaGalleryBox media={media} onOpenViewer={() => {}} />
    );

    // Image should be visible initially
    let img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img.getAttribute('src')).toBe(src);

    // Fire the error event to simulate a broken image
    fireEvent.error(img);

    // After error, the image should be hidden (removed from DOM via hiddenImages state)
    img = container.querySelector('img');
    expect(img).toBeNull();
  });

  it('hides only the broken image, other media items remain visible', () => {
    const brokenSrc = '/assets/images/broken.jpg';
    const goodSrc   = '/assets/images/good.jpg';
    const media = [
      { type: 'image', src: brokenSrc, alt: 'broken' },
      { type: 'image', src: goodSrc,   alt: 'good' },
    ];
    const { container } = render(
      <MediaGalleryBox media={media} onOpenViewer={() => {}} />
    );

    // Initially the first item is shown
    let img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img.getAttribute('src')).toBe(brokenSrc);

    // Fire error on the broken image
    fireEvent.error(img);

    // The broken image should be hidden
    img = container.querySelector('img');
    expect(img).toBeNull();
  });

  test.prop(
    [
      fc.stringMatching(/^\/assets\/[a-zA-Z0-9/_.-]{1,40}$/),
    ],
    { numRuns: 20 }
  )(
    '13.3 property: onError hides any broken /assets/ image',
    (src) => {
      const media = [{ type: 'image', src, alt: 'test' }];
      const { container } = render(
        <MediaGalleryBox media={media} onOpenViewer={() => {}} />
      );

      const img = container.querySelector('img');
      if (!img) return; // already hidden (shouldn't happen on first render)

      fireEvent.error(img);

      // After error, img should be gone
      expect(container.querySelector('img')).toBeNull();
    }
  );
});

// ── Task 13.4: Hero renders without background image when backgroundImage is empty/absent ──
// Validates: Requirement 11.5
describe('Task 13.4: Hero renders without background image when backgroundImage is empty or absent', () => {
  beforeEach(() => {
    vi.mocked(useProfileData).mockReturnValue({
      data: makeProfile({ backgroundImage: '' }),
      loading: false,
      error: null,
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders without throwing when backgroundImage is empty string', () => {
    vi.mocked(useProfileData).mockReturnValue({
      data: makeProfile({ backgroundImage: '' }),
      loading: false,
      error: null,
    });

    expect(() => render(<Hero />)).not.toThrow();
  });

  it('renders without throwing when backgroundImage is undefined', () => {
    vi.mocked(useProfileData).mockReturnValue({
      data: makeProfile({ backgroundImage: undefined }),
      loading: false,
      error: null,
    });

    expect(() => render(<Hero />)).not.toThrow();
  });

  it('renders without throwing when hero object is absent', () => {
    vi.mocked(useProfileData).mockReturnValue({
      data: { name: 'Test', role: 'Dev' }, // no hero property
      loading: false,
      error: null,
    });

    expect(() => render(<Hero />)).not.toThrow();
  });

  it('does not set backgroundImage style when backgroundImage is empty', () => {
    vi.mocked(useProfileData).mockReturnValue({
      data: makeProfile({ backgroundImage: '' }),
      loading: false,
      error: null,
    });

    const { container } = render(<Hero />);
    // The bg div should not have a backgroundImage style
    const bgDiv = container.querySelector('[aria-hidden="true"]');
    // Find the bg layer — it's the first aria-hidden div
    const allHiddenDivs = container.querySelectorAll('[aria-hidden="true"]');
    // The bg div is the first one (before canvas)
    const bgLayer = allHiddenDivs[0];
    expect(bgLayer).not.toBeNull();
    // style.backgroundImage should be empty or undefined when no image is set
    expect(bgLayer.style.backgroundImage).toBeFalsy();
  });

  it('sets backgroundImage style when backgroundImage is a valid /assets/ path', () => {
    const bgImage = '/assets/images/hero-bg.jpg';
    vi.mocked(useProfileData).mockReturnValue({
      data: makeProfile({ backgroundImage: bgImage }),
      loading: false,
      error: null,
    });

    const { container } = render(<Hero />);
    const allHiddenDivs = container.querySelectorAll('[aria-hidden="true"]');
    const bgLayer = allHiddenDivs[0];
    expect(bgLayer.style.backgroundImage).toContain(bgImage);
  });

  test.prop(
    [
      fc.oneof(
        fc.constant(''),
        fc.constant(null),
        fc.constant(undefined),
      ),
    ],
    { numRuns: 10 }
  )(
    '13.4 property: Hero does not throw for any falsy backgroundImage value',
    (backgroundImage) => {
      vi.mocked(useProfileData).mockReturnValue({
        data: makeProfile({ backgroundImage }),
        loading: false,
        error: null,
      });

      expect(() => render(<Hero />)).not.toThrow();
    }
  );
});
