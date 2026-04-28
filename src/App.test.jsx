import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import React from 'react';

// ── Mock framer-motion ──────────────────────────────────────
// Render motion.* as the actual HTML element (motion.h1 → <h1>, motion.nav → <nav>)
// by using React.createElement inside the factory (which is hoisted by Vitest).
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
    AnimatePresence: ({ children }) => children,
    useAnimation: () => ({ start: vi.fn(), stop: vi.fn() }),
    useMotionValue: (v) => ({ get: () => v, set: vi.fn() }),
    useTransform: () => ({ get: vi.fn() }),
  };
});

// ── Mock GSAP ───────────────────────────────────────────────
vi.mock('gsap', () => ({
  default: {
    registerPlugin: vi.fn(),
    to: vi.fn(() => ({ scrollTrigger: { kill: vi.fn() } })),
    from: vi.fn(),
    fromTo: vi.fn(),
    set: vi.fn(),
    timeline: vi.fn(() => ({ to: vi.fn(), from: vi.fn(), kill: vi.fn() })),
  },
}));

vi.mock('gsap/ScrollTrigger', () => ({
  ScrollTrigger: {
    create: vi.fn(),
    kill: vi.fn(),
    refresh: vi.fn(),
    getAll: vi.fn(() => []),
  },
}));

// ── Mock Lenis ──────────────────────────────────────────────
vi.mock('lenis', () => ({
  default: vi.fn().mockImplementation(() => ({
    on: vi.fn(),
    raf: vi.fn(),
    destroy: vi.fn(),
    scrollTo: vi.fn(),
  })),
}));

// ── Mock react-icons ────────────────────────────────────────
vi.mock('react-icons/fa', () => ({
  FaGithub: ({ size, ...props }) => React.createElement('svg', { 'data-testid': 'fa-github', ...props }),
  FaLinkedin: ({ size, ...props }) => React.createElement('svg', { 'data-testid': 'fa-linkedin', ...props }),
}));

// ── Mock hooks ──────────────────────────────────────────────
vi.mock('./hooks/useProfileData');
vi.mock('./hooks/useProjectsData');
vi.mock('./hooks/useScrollTo');
vi.mock('./hooks/useActiveSection');

import useProfileData from './hooks/useProfileData';
import useProjectsData from './hooks/useProjectsData';
import useScrollTo from './hooks/useScrollTo';
import useActiveSection from './hooks/useActiveSection';

import App from './App';

// ── Helper ──────────────────────────────────────────────────
// App now uses <Routes> internally, so tests must provide a router context.
const renderApp = (initialPath = '/') =>
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <App />
    </MemoryRouter>
  );

// ── Mock data ───────────────────────────────────────────────
const mockProfile = {
  name: 'Test User',
  role: 'Developer',
  location: 'Test City',
  email: 'test@example.com',
  phone: '+1 555 0000',
  github: 'https://github.com/testuser',
  bio: 'A test bio.',
  skills: {
    frontend: ['React'],
    backend: ['Node.js'],
  },
  experience: [
    {
      company: 'Test Corp',
      role: 'Engineer',
      type: 'Full-time',
      duration: '2023 - Present',
      description: 'Did things.',
      highlights: ['Built stuff'],
    },
  ],
  education: [
    {
      degree: 'BSc Computer Science',
      institute: 'Test University',
      duration: '2019 - 2023',
    },
  ],
  resume: '/assets/resume/resume.pdf',
  hero: {
    title: 'I build things',
    subtitle: 'Turning ideas into reality',
    ctaText: "Let's Connect",
    backgroundImage: '/assets/images/hero.png',
    backgroundVideo: '',
  },
};

const mockProjects = [
  {
    id: 'proj-1',
    title: 'Project One',
    description: 'A test project.',
    tech: ['React', 'Node.js'],
    features: [],
    live: 'https://example.com',
    github: '',
    image: '',
    video: '',
    featured: false,
  },
];

// ── Setup ───────────────────────────────────────────────────
beforeEach(() => {
  vi.clearAllMocks();

  useProfileData.mockReturnValue({ data: mockProfile, loading: false });
  useProjectsData.mockReturnValue({ data: mockProjects, loading: false });
  useScrollTo.mockReturnValue(vi.fn());
  useActiveSection.mockReturnValue('hero');

  // Mock window.__lenis
  window.__lenis = { scrollTo: vi.fn() };

  // Mock IntersectionObserver
  const mockObserver = {
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
  };
  vi.stubGlobal('IntersectionObserver', vi.fn(() => mockObserver));

  // Mock window.scrollY
  Object.defineProperty(window, 'scrollY', {
    configurable: true,
    value: 0,
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

// ── Tests ───────────────────────────────────────────────────

describe('App — accessibility structure tests', () => {
  /**
   * Test 1: App renders a <nav>, <main>, and 7 <section> elements
   * Validates: Requirements 13.2, 13.4
   *
   * The Navbar renders a primary <nav aria-label="Main navigation"> landmark
   * plus a nested <nav aria-label="Desktop navigation"> for desktop links.
   * The requirement is that the main navigation landmark is present; we verify
   * the primary nav by its aria-label and confirm exactly one <main> and 7 <section>.
   */
  it('renders a <nav> landmark, one <main>, and seven <section> elements', () => {
    renderApp();

    // Primary navigation landmark must be present
    const mainNav = screen.getByRole('navigation', { name: /main navigation/i });
    expect(mainNav).toBeInTheDocument();

    // Exactly one <main> element
    const mainElements = document.querySelectorAll('main');
    expect(mainElements).toHaveLength(1);

    // Exactly seven <section> elements
    const sectionElements = document.querySelectorAll('section');
    expect(sectionElements).toHaveLength(7);
  });

  /**
   * Test 2: Each <section> has aria-labelledby pointing to an existing heading
   * Validates: Requirements 13.4
   */
  it('each <section> has aria-labelledby pointing to an existing heading element', () => {
    renderApp();

    const sections = document.querySelectorAll('section');
    expect(sections).toHaveLength(7);

    sections.forEach((section) => {
      const labelledBy = section.getAttribute('aria-labelledby');
      expect(labelledBy, `section#${section.id} is missing aria-labelledby`).toBeTruthy();

      const headingEl = document.getElementById(labelledBy);
      expect(
        headingEl,
        `section#${section.id} has aria-labelledby="${labelledBy}" but no element with that id exists`
      ).not.toBeNull();

      // The referenced element should be a heading (h1–h6)
      const tagName = headingEl.tagName.toLowerCase();
      expect(
        ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tagName),
        `aria-labelledby="${labelledBy}" points to <${tagName}>, expected a heading element`
      ).toBe(true);
    });
  });

  /**
   * Test 3: Hamburger button has aria-expanded attribute
   * Validates: Requirements 13.5
   */
  it('hamburger button has aria-expanded attribute', () => {
    renderApp();

    // The hamburger button has aria-label containing "navigation menu"
    const hamburger = screen.getByLabelText(/navigation menu/i);
    expect(hamburger).toBeInTheDocument();
    expect(hamburger).toHaveAttribute('aria-expanded');
  });

  /**
   * Test 3b: aria-expanded is "false" when menu is closed (initial state)
   * Validates: Requirements 13.5
   */
  it('hamburger button has aria-expanded="false" when menu is closed', () => {
    renderApp();

    const hamburger = screen.getByLabelText(/open navigation menu/i);
    expect(hamburger).toHaveAttribute('aria-expanded', 'false');
  });

  /**
   * Test 4: Skip-nav link is the first focusable element
   * Validates: Requirements 13.2, 13.3
   */
  it('skip-nav link is the first focusable element in the DOM', () => {
    renderApp();

    // All focusable elements: a[href], button, input, select, textarea, [tabindex]
    const focusable = document.querySelectorAll(
      'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    expect(focusable.length).toBeGreaterThan(0);

    const firstFocusable = focusable[0];
    expect(firstFocusable.tagName.toLowerCase()).toBe('a');
    expect(firstFocusable.getAttribute('href')).toBe('#main-content');
    expect(firstFocusable.textContent).toMatch(/skip/i);
  });

  /**
   * Test 5: All seven expected section IDs are present exactly once
   * Validates: Requirements 3.2, 13.4
   */
  it('renders all seven section IDs exactly once', () => {
    renderApp();

    const expectedIds = ['hero', 'about', 'skills', 'projects', 'experience', 'quick-access', 'contact'];

    expectedIds.forEach((id) => {
      const elements = document.querySelectorAll(`section#${id}`);
      expect(elements, `Expected exactly one <section id="${id}">`).toHaveLength(1);
    });
  });

  /**
   * Test 6: <main> has id="main-content" (skip-nav target)
   * Validates: Requirements 13.2
   */
  it('<main> element has id="main-content" matching the skip-nav href', () => {
    renderApp();

    const main = document.querySelector('main');
    expect(main).not.toBeNull();
    expect(main.getAttribute('id')).toBe('main-content');
  });
});
