/**
 * Property-Based Tests — Work Page Components
 * Feature: work-page-case-study
 *
 * Uses fast-check + vitest + @testing-library/react.
 * Covers Property 16 from the design document.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import * as fc from 'fast-check';
import React from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// framer-motion mock — strips animation props, renders plain HTML elements
// ─────────────────────────────────────────────────────────────────────────────
vi.mock('framer-motion', async () => {
  const { createElement } = await import('react');

  const STRIP = new Set([
    'initial', 'animate', 'exit', 'variants', 'whileHover', 'whileInView',
    'viewport', 'transition', 'whileTap', 'whileFocus', 'whileDrag',
    'drag', 'dragConstraints', 'dragElastic', 'dragMomentum',
    'onAnimationStart', 'onAnimationComplete', 'onUpdate',
    'layout', 'layoutId', 'custom', 'inherit',
  ]);

  function makeEl(tag) {
    return function MotionEl({ children, ...props }) {
      const safe = {};
      for (const [k, v] of Object.entries(props)) {
        if (!STRIP.has(k)) safe[k] = v;
      }
      return createElement(tag, safe, children);
    };
  }

  return {
    motion: new Proxy({}, { get: (_, tag) => makeEl(tag) }),
    AnimatePresence: ({ children }) => <>{children}</>,
    useAnimation: () => ({ start: vi.fn(), stop: vi.fn() }),
    useMotionValue: (v) => ({ get: () => v, set: vi.fn() }),
    useTransform: () => ({ get: vi.fn() }),
  };
});

// ─────────────────────────────────────────────────────────────────────────────
// workProjects mock — replaced per test run with generated arrays
// ─────────────────────────────────────────────────────────────────────────────
vi.mock('../data/workProjects', () => ({
  default: [],
}));

// ─────────────────────────────────────────────────────────────────────────────
// ProjectShowcase mock — renders a lightweight sentinel element so we can
// count instances without rendering the full component tree
// ─────────────────────────────────────────────────────────────────────────────
vi.mock('../components/sections/ProjectShowcase/ProjectShowcase', () => ({
  default: function MockProjectShowcase({ project }) {
    return (
      <div data-testid="project-showcase" data-project-id={project.id}>
        {project.title}
      </div>
    );
  },
}));

// ─────────────────────────────────────────────────────────────────────────────
// InnerPageHero mock — renders a simple placeholder
// ─────────────────────────────────────────────────────────────────────────────
vi.mock('../components/ui/InnerPageHero/InnerPageHero', () => ({
  default: function MockInnerPageHero() {
    return <div data-testid="inner-page-hero" />;
  },
}));

// ─────────────────────────────────────────────────────────────────────────────
// FullscreenViewer mock — renders nothing (viewer is closed by default)
// ─────────────────────────────────────────────────────────────────────────────
vi.mock('../components/ui/FullscreenViewer/FullscreenViewer', () => ({
  default: function MockFullscreenViewer() {
    return <div data-testid="fullscreen-viewer" />;
  },
}));

// ─────────────────────────────────────────────────────────────────────────────
// Arbitraries
// ─────────────────────────────────────────────────────────────────────────────

/** Generates a valid media item object */
const mediaItemArb = fc.record({
  type: fc.constantFrom('image', 'video'),
  src: fc.string({ minLength: 1, maxLength: 80 }),
  alt: fc.string({ minLength: 1, maxLength: 80 }),
});

/** Generates a valid WorkProject object */
const projectArb = fc.record({
  id: fc.uuid(),
  slug: fc.stringMatching(/^[a-z][a-z0-9-]{0,30}$/),
  title: fc.string({ minLength: 1, maxLength: 60 }),
  subheading: fc.string({ minLength: 1, maxLength: 120 }),
  description: fc.string({ minLength: 1, maxLength: 300 }),
  contributionType: fc.constantFrom(
    'Full Product',
    'Feature Contribution',
    'Worked On Module'
  ),
  techStack: fc.array(fc.string({ minLength: 1, maxLength: 20 }), {
    minLength: 1,
    maxLength: 8,
  }),
  media: fc.array(mediaItemArb, { minLength: 1, maxLength: 5 }),
  featured: fc.boolean(),
  detailPageRoute: fc.constant('/work/placeholder'),
});

// ─────────────────────────────────────────────────────────────────────────────
// Global teardown
// ─────────────────────────────────────────────────────────────────────────────
afterEach(() => {
  cleanup();
});

// ─────────────────────────────────────────────────────────────────────────────
// Property 16: WorkPage renders one ProjectShowcase per project
// Feature: work-page-case-study, Property 16: WorkPage renders one ProjectShowcase per project
// Validates: Requirements 6.2
// ─────────────────────────────────────────────────────────────────────────────
describe('Property 16 — WorkPage renders one ProjectShowcase per project', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('For any projects array of length N, WorkPage renders exactly N ProjectShowcase components', async () => {
    const projectsArrayArb = fc.array(projectArb, { minLength: 0, maxLength: 10 });

    await fc.assert(
      fc.asyncProperty(projectsArrayArb, async (projects) => {
        cleanup();

        // Mock fetch to resolve with the test projects data
        fetch.mockResolvedValueOnce({
          ok: true,
          json: async () => projects,
        });

        // Dynamically import WorkPage after the mock is updated
        const { default: WorkPage } = await import('../pages/WorkPage');

        render(
          <MemoryRouter>
            <WorkPage />
          </MemoryRouter>
        );

        // Wait for the loading to complete and API data to be used
        await waitFor(() => {
          const showcases = screen.queryAllByTestId('project-showcase');
          expect(showcases).toHaveLength(projects.length);
        });

        cleanup();
      }),
      { numRuns: 100 }
    );
  });
});
