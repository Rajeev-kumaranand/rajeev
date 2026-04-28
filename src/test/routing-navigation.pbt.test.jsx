/**
 * Property-Based Tests — Portfolio Routing and Navigation
 * Feature: portfolio-routing-and-navigation
 *
 * Uses fast-check + vitest + @testing-library/react.
 * All five correctness properties from the design document are covered here.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import * as fc from 'fast-check';
import React from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// Shared framer-motion mock
// Strips animation props and renders the underlying HTML element so that
// AnimatePresence children are always visible in jsdom (no real animations).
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
    // AnimatePresence always renders children — no exit animation in tests
    AnimatePresence: ({ children }) => <>{children}</>,
    useAnimation: () => ({ start: vi.fn(), stop: vi.fn() }),
    useMotionValue: (v) => ({ get: () => v, set: vi.fn() }),
    useTransform: () => ({ get: vi.fn() }),
  };
});

// ─────────────────────────────────────────────────────────────────────────────
// GSAP mock (required by Hero which is rendered as part of App/HomePage)
// ─────────────────────────────────────────────────────────────────────────────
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

// ─────────────────────────────────────────────────────────────────────────────
// Lenis mock
// ─────────────────────────────────────────────────────────────────────────────
vi.mock('lenis', () => ({
  default: vi.fn().mockImplementation(() => ({
    on: vi.fn(),
    raf: vi.fn(),
    destroy: vi.fn(),
    scrollTo: vi.fn(),
  })),
}));

// ─────────────────────────────────────────────────────────────────────────────
// react-icons mock
// ─────────────────────────────────────────────────────────────────────────────
vi.mock('react-icons/fa', () => ({
  FaGithub: (props) => React.createElement('svg', { 'data-testid': 'fa-github', ...props }),
  FaLinkedin: (props) => React.createElement('svg', { 'data-testid': 'fa-linkedin', ...props }),
}));

// ─────────────────────────────────────────────────────────────────────────────
// Hook mocks — declared at module level so individual tests can override them
// ─────────────────────────────────────────────────────────────────────────────
vi.mock('../hooks/useProfileData');
vi.mock('../hooks/useProjectsData');
vi.mock('../hooks/useScrollTo');
vi.mock('../hooks/useActiveSection');

import useProfileData from '../hooks/useProfileData';
import useProjectsData from '../hooks/useProjectsData';
import useScrollTo from '../hooks/useScrollTo';
import useActiveSection from '../hooks/useActiveSection';

// ─────────────────────────────────────────────────────────────────────────────
// Shared mock data
// ─────────────────────────────────────────────────────────────────────────────
const MOCK_PROFILE = {
  name: 'Test User',
  role: 'Developer',
  location: 'Test City',
  email: 'test@example.com',
  phone: '+1 555 0000',
  github: 'https://github.com/testuser',
  bio: 'A test bio.',
  skills: { frontend: ['React'], backend: ['Node.js'] },
  experience: [{
    company: 'Test Corp', role: 'Engineer', type: 'Full-time',
    duration: '2023 - Present', description: 'Did things.', highlights: ['Built stuff'],
  }],
  education: [{
    degree: 'BSc Computer Science', institute: 'Test University', duration: '2019 - 2023',
  }],
  resume: '/assets/resume/resume.pdf',
  hero: {
    title: 'I build things',
    subtitle: 'Turning ideas into reality',
    ctaText: "Let's Connect",
    backgroundImage: '',
    backgroundVideo: '',
  },
};

const MOCK_PROJECTS = [{
  id: 'proj-1', title: 'Project One', description: 'A test project.',
  tech: ['React', 'Node.js'], features: [], live: 'https://example.com',
  github: '', image: '', video: '', featured: false,
}];

// NAV_LINKS mirrors the constant in Navbar.jsx
const NAV_LINKS = [
  { label: 'About',        id: 'about' },
  { label: 'Skills',       id: 'skills' },
  { label: 'Projects',     id: 'projects' },
  { label: 'Experience',   id: 'experience' },
  { label: 'Quick Access', id: 'quick-access' },
  { label: 'Contact',      id: 'contact' },
];

// The four defined routes — used to filter them out in Property 1
const DEFINED_ROUTES = new Set(['/', '/work', '/experience', '/gallery']);

// ─────────────────────────────────────────────────────────────────────────────
// Global test setup / teardown
// ─────────────────────────────────────────────────────────────────────────────
beforeEach(() => {
  vi.clearAllMocks();

  useProfileData.mockReturnValue({ data: MOCK_PROFILE, loading: false });
  useProjectsData.mockReturnValue({ data: MOCK_PROJECTS, loading: false });
  useScrollTo.mockReturnValue(vi.fn());
  useActiveSection.mockReturnValue('hero');

  window.__lenis = { scrollTo: vi.fn() };

  const mockObserver = { observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn() };
  vi.stubGlobal('IntersectionObserver', vi.fn(() => mockObserver));

  Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  // Restore body overflow in case a test left it set
  document.body.style.overflow = '';
});

// ─────────────────────────────────────────────────────────────────────────────
// Lazy imports — resolved after mocks are registered
// ─────────────────────────────────────────────────────────────────────────────
let App;
let Navbar;
let ConnectModal;

beforeEach(async () => {
  // Dynamic imports ensure mocks are in place before module evaluation
  App = (await import('../App')).default;
  Navbar = (await import('../components/layout/Navbar')).default;
  ConnectModal = (await import('../components/ui/ConnectModal/ConnectModal')).default;
});

// ─────────────────────────────────────────────────────────────────────────────
// Property 1 — Undefined routes redirect to home
// Feature: portfolio-routing-and-navigation, Property 1: undefined routes redirect to /
// Validates: Requirements 1.3
// ─────────────────────────────────────────────────────────────────────────────
describe('Property 1 — Undefined routes redirect to home', () => {
  it('For any path that is not a defined route, the Home page is rendered', async () => {
    const pathArb = fc
      .webPath()
      .filter((p) => !DEFINED_ROUTES.has(p));

    await fc.assert(
      fc.asyncProperty(pathArb, async (path) => {
        cleanup();

        render(
          <MemoryRouter initialEntries={[path]}>
            <App />
          </MemoryRouter>
        );

        // The Home page renders a <section id="hero"> — this is the canonical
        // indicator that the router redirected to "/" and rendered HomePage.
        const heroSection = document.getElementById('hero');
        expect(heroSection).not.toBeNull();

        cleanup();
      }),
      { numRuns: 50 }
    );
  }, 30000); // 30s timeout — renders full App 50 times
});

// ─────────────────────────────────────────────────────────────────────────────
// Property 2 — Dropdown link click invokes scrollTo with matching section ID
// Feature: portfolio-routing-and-navigation, Property 2: dropdown link click calls scrollTo with correct section ID
// Validates: Requirements 2.5
// ─────────────────────────────────────────────────────────────────────────────
describe('Property 2 — Dropdown link click invokes scrollTo with matching section ID', () => {
  it('For any nav link, clicking it in the dropdown calls scrollTo with the correct section ID and closes the dropdown', async () => {
    const linkArb = fc.constantFrom(...NAV_LINKS);

    await fc.assert(
      fc.asyncProperty(linkArb, async ({ label, id }) => {
        cleanup();

        const scrollToMock = vi.fn();
        useScrollTo.mockReturnValue(scrollToMock);

        render(
          <MemoryRouter>
            <Navbar />
          </MemoryRouter>
        );

        // Find the "More" trigger button and hover over the wrapper to open dropdown
        const moreBtn = screen.getByRole('button', { name: /more/i });
        const moreWrapper = moreBtn.closest('[class]');

        // Trigger mouseenter on the wrapper div to open the dropdown
        fireEvent.mouseEnter(moreWrapper);

        // The dropdown link with the matching label should now be visible
        const dropdownLink = screen.getByRole('button', { name: label });
        expect(dropdownLink).toBeInTheDocument();

        // Click the link
        fireEvent.click(dropdownLink);

        // scrollTo must have been called with the correct section ID
        expect(scrollToMock).toHaveBeenCalledWith(id);

        // After clicking, the dropdown should be closed (mouseleave was not fired,
        // but the click handler calls setDropdownOpen(false)).
        // The dropdown links should no longer be in the document.
        // We check by querying for the specific link — it should be gone.
        const dropdownAfterClick = screen.queryByRole('button', { name: label });
        // The dropdown closes on click, so the link should no longer be present
        // (AnimatePresence renders nothing when dropdownOpen is false)
        expect(dropdownAfterClick).toBeNull();

        cleanup();
      }),
      { numRuns: 6 } // 6 links — exhaustive coverage
    );
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Property 3 — Active section link receives active styling
// Feature: portfolio-routing-and-navigation, Property 3: active section link has active class
// Validates: Requirements 2.8
// ─────────────────────────────────────────────────────────────────────────────
describe('Property 3 — Active section link receives active styling', () => {
  it('For any active section ID, only the matching dropdown link has the active CSS class', async () => {
    const sectionIdArb = fc.constantFrom(
      'about', 'skills', 'projects', 'experience', 'quick-access', 'contact'
    );

    await fc.assert(
      fc.asyncProperty(sectionIdArb, async (activeSectionId) => {
        cleanup();

        // Mock useActiveSection to return the chosen section ID
        useActiveSection.mockReturnValue(activeSectionId);

        render(
          <MemoryRouter>
            <Navbar />
          </MemoryRouter>
        );

        // Open the dropdown
        const moreBtn = screen.getByRole('button', { name: /more/i });
        const moreWrapper = moreBtn.closest('[class]');
        fireEvent.mouseEnter(moreWrapper);

        // Collect all dropdown link buttons (the six section links)
        // They are rendered inside the dropdown div — we identify them by their
        // text content matching NAV_LINKS labels.
        const dropdownLinks = NAV_LINKS.map(({ label }) =>
          screen.getByRole('button', { name: label })
        );

        // Count how many have the active class
        // CSS Modules hash class names in tests, so we check className contains
        // the substring "active" (the module generates something like "_active_xyz").
        const activeLinks = dropdownLinks.filter((el) =>
          el.className.includes('active')
        );

        // Exactly one link should be active
        expect(activeLinks).toHaveLength(1);

        // The active link must correspond to the active section ID
        const activeLink = activeLinks[0];
        const expectedLabel = NAV_LINKS.find(({ id }) => id === activeSectionId)?.label;
        expect(activeLink.textContent).toBe(expectedLabel);

        cleanup();
      }),
      { numRuns: 6 } // 6 section IDs — exhaustive coverage
    );
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Property 4 — Form submission calls POST /api/contact with correct data
// Feature: portfolio-routing-and-navigation, Property 4: form submission POSTs { name, email, message }
// Validates: Requirements 5.7
// ─────────────────────────────────────────────────────────────────────────────
describe('Property 4 — Form submission calls POST /contact with correct data', () => {
  it('For any non-empty name, valid email, and non-empty message, submitting the form calls apiClient.post with the exact values', async () => {
    const formArb = fc.record({
      name: fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0),
      email: fc.emailAddress(),
      message: fc.string({ minLength: 1, maxLength: 500 }).filter(s => s.trim().length > 0),
    });

    await fc.assert(
      fc.asyncProperty(formArb, async ({ name, email, message }) => {
        cleanup();

        // Spy on the global fetch to intercept the POST /contact call
        const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
          ok: true,
          json: async () => ({ message: 'Message sent successfully' }),
        });

        const onClose = vi.fn();
        render(<ConnectModal isOpen={true} onClose={onClose} />);

        // Fill in the Name field
        const nameInput = screen.getByRole('textbox', { name: /name/i });
        fireEvent.change(nameInput, { target: { value: name } });

        // Fill in the Email field
        const emailInput = screen.getByRole('textbox', { name: /email/i });
        fireEvent.change(emailInput, { target: { value: email } });

        // Fill in the Message field (textarea)
        const messageInput = screen.getByRole('textbox', { name: /message/i });
        fireEvent.change(messageInput, { target: { value: message } });

        // Submit the form
        const submitBtn = screen.getByRole('button', { name: /send message/i });
        await act(async () => {
          fireEvent.click(submitBtn);
        });

        // fetch must have been called with the /contact endpoint and the correct body
        expect(fetchSpy).toHaveBeenCalledWith(
          expect.stringContaining('/contact'),
          expect.objectContaining({
            method: 'POST',
            body: JSON.stringify({ name, email, message }),
          })
        );

        fetchSpy.mockRestore();
        cleanup();
      }),
      { numRuns: 50 }
    );
  }, 30000); // 30s timeout — renders ConnectModal 50 times with async act
});

// ─────────────────────────────────────────────────────────────────────────────
// Property 5 — Modal open/close cycle toggles body overflow
// Feature: portfolio-routing-and-navigation, Property 5: modal open sets overflow hidden, close restores it
// Validates: Requirements 5.10
// ─────────────────────────────────────────────────────────────────────────────
describe('Property 5 — Modal open/close cycle toggles body overflow', () => {
  it('body overflow is "hidden" while modal is open and "" after it closes', async () => {
    // Vary the close method: 'button' = click the × button, 'backdrop' = click the overlay
    const closeMethodArb = fc.constantFrom('button', 'backdrop');

    await fc.assert(
      fc.asyncProperty(closeMethodArb, async (closeMethod) => {
        cleanup();
        document.body.style.overflow = '';

        const onClose = vi.fn();

        const { rerender } = render(
          <ConnectModal isOpen={true} onClose={onClose} />
        );

        // While open, body overflow must be 'hidden'
        expect(document.body.style.overflow).toBe('hidden');

        if (closeMethod === 'button') {
          // Click the close (×) button
          const closeBtn = screen.getByRole('button', { name: /close modal/i });
          fireEvent.click(closeBtn);
        } else {
          // Click the backdrop overlay (the outermost motion.div)
          // The overlay has onClick={onClose}; we find it by its role or by
          // querying the element that contains the card but is not the card itself.
          // The overlay is the direct child of AnimatePresence — it wraps the card.
          // We fire a click on the overlay element directly.
          const card = screen.getByRole('heading', { name: /let's connect/i }).closest('[class]');
          const overlay = card?.parentElement;
          if (overlay) {
            fireEvent.click(overlay);
          }
        }

        // onClose was called — now rerender with isOpen=false to simulate the parent
        // updating state in response to onClose
        rerender(<ConnectModal isOpen={false} onClose={onClose} />);

        // After close, body overflow must be restored to ''
        expect(document.body.style.overflow).toBe('');

        cleanup();
        document.body.style.overflow = '';
      }),
      { numRuns: 20 }
    );
  });

  it('body overflow is "hidden" when modal mounts open and "" when it unmounts', async () => {
    // Feature: portfolio-routing-and-navigation, Property 5: modal open sets overflow hidden, close restores it
    const onClose = vi.fn();
    document.body.style.overflow = '';

    const { unmount } = render(<ConnectModal isOpen={true} onClose={onClose} />);

    expect(document.body.style.overflow).toBe('hidden');

    unmount();

    // The cleanup effect resets overflow on unmount
    expect(document.body.style.overflow).toBe('');
  });
});
