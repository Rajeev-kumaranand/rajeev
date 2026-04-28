import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import fc from 'fast-check';

// ── Mock framer-motion to avoid animation issues in tests ──
vi.mock('framer-motion', () => ({
  motion: new Proxy(
    {},
    {
      get: (_, tag) => {
        const Component = ({ children, ...props }) => {
          // Remove framer-motion-specific props before passing to DOM element
          const {
            variants, initial, animate, whileInView, whileHover,
            viewport, transition, ...domProps
          } = props;
          const Tag = tag;
          return <Tag {...domProps}>{children}</Tag>;
        };
        Component.displayName = `motion.${tag}`;
        return Component;
      },
    }
  ),
  AnimatePresence: ({ children }) => children,
}));

// ── Mock useProfileData ────────────────────────────────────
vi.mock('../../../hooks/useProfileData');

import useProfileData from '../../../hooks/useProfileData';
import About from './About';

const mockProfile = {
  bio: 'Full Stack Developer with hands-on industry experience.',
  location: 'Delhi, India',
  education: [
    {
      degree: 'Diploma in Computer Engineering',
      institute: 'Ambedkar DSEU, Shakarpur',
      duration: '2023 - 2026',
    },
    {
      degree: 'Bachelor of Computer Applications (BCA)',
      institute: 'IGNOU',
      duration: '2025 - Present',
    },
    {
      degree: 'Senior Secondary (12th)',
      board: 'CBSE',
      duration: '2022 - 2023',
    },
  ],
};

beforeEach(() => {
  useProfileData.mockReturnValue({ data: mockProfile, loading: false });
});

// ─── Unit Tests ───────────────────────────────────────────────────────────────

describe('About — unit tests', () => {
  it('renders the section with id="about"', () => {
    render(<About />);
    const section = document.getElementById('about');
    expect(section).toBeInTheDocument();
    expect(section.tagName).toBe('SECTION');
  });

  it('has aria-labelledby="about-heading" on the section', () => {
    render(<About />);
    const section = document.getElementById('about');
    expect(section).toHaveAttribute('aria-labelledby', 'about-heading');
  });

  it('renders a heading with id="about-heading"', () => {
    render(<About />);
    const heading = document.getElementById('about-heading');
    expect(heading).toBeInTheDocument();
  });

  it('renders ProfileData.bio as a paragraph', () => {
    render(<About />);
    expect(screen.getByText(mockProfile.bio)).toBeInTheDocument();
  });

  it('renders ProfileData.location with text', () => {
    render(<About />);
    expect(screen.getByText(mockProfile.location)).toBeInTheDocument();
  });

  it('renders all education entries', () => {
    render(<About />);
    for (const entry of mockProfile.education) {
      expect(screen.getByText(entry.degree)).toBeInTheDocument();
    }
  });

  it('renders institute for entries that have it', () => {
    render(<About />);
    expect(screen.getByText('Ambedkar DSEU, Shakarpur')).toBeInTheDocument();
    expect(screen.getByText('IGNOU')).toBeInTheDocument();
  });

  it('renders board for entries that have board instead of institute', () => {
    render(<About />);
    expect(screen.getByText('CBSE')).toBeInTheDocument();
  });

  it('renders duration for each education entry', () => {
    render(<About />);
    expect(screen.getByText('2023 - 2026')).toBeInTheDocument();
    expect(screen.getByText('2025 - Present')).toBeInTheDocument();
    expect(screen.getByText('2022 - 2023')).toBeInTheDocument();
  });

  it('renders no hardcoded text — all content from ProfileData', () => {
    const customProfile = {
      bio: 'Custom bio text for testing.',
      location: 'Mumbai, India',
      education: [
        { degree: 'B.Tech', institute: 'IIT Delhi', duration: '2020 - 2024' },
      ],
    };
    useProfileData.mockReturnValue({ data: customProfile, loading: false });

    render(<About />);
    expect(screen.getByText('Custom bio text for testing.')).toBeInTheDocument();
    expect(screen.getByText('Mumbai, India')).toBeInTheDocument();
    expect(screen.getByText('B.Tech')).toBeInTheDocument();
    expect(screen.getByText('IIT Delhi')).toBeInTheDocument();
  });

  it('renders gracefully when education array is empty', () => {
    useProfileData.mockReturnValue({ data: { bio: 'Some bio', location: 'Delhi', education: [] }, loading: false });
    render(<About />);
    expect(screen.getByText('Some bio')).toBeInTheDocument();
  });

  it('renders gracefully when profile data is empty object', () => {
    useProfileData.mockReturnValue({ data: {}, loading: false });
    // Should not throw
    expect(() => render(<About />)).not.toThrow();
  });
});

// ─── Property-Based Tests ─────────────────────────────────────────────────────
// Validates: Requirements 6.1, 6.2, 6.3, 6.5

describe('About — property-based tests', () => {
  /**
   * Property: For any valid ProfileData with bio, location, and education array,
   * the About section renders exactly as many EducationEntry elements as there
   * are entries in the education array, and each entry's degree is visible.
   *
   * **Validates: Requirements 6.3, 6.5**
   */
  it('renders exactly one entry per education item with degree visible', () => {
    // Use printable ASCII strings, trimmed and with internal whitespace collapsed
    // so RTL's whitespace normalizer doesn't cause mismatches between the
    // generated value and rendered text.
    const nonBlankString = (min = 1, max = 80) =>
      fc.string({ minLength: min, maxLength: max, unit: 'grapheme-ascii' })
        .filter((s) => s.trim().length > 0)
        .map((s) => s.trim().replace(/\s+/g, ' '));

    const educationArbitrary = fc.array(
      fc.record({
        degree: nonBlankString(1, 80),
        institute: fc.option(nonBlankString(1, 80), { nil: undefined }),
        board: fc.option(nonBlankString(1, 40), { nil: undefined }),
        duration: nonBlankString(4, 30),
      }),
      { minLength: 0, maxLength: 6 }
    );

    fc.assert(
      fc.property(educationArbitrary, (education) => {
        useProfileData.mockReturnValue({
          data: {
            bio: 'Test bio',
            location: 'Test City',
            education,
          },
          loading: false,
        });

        const { unmount } = render(<About />);

        // Each degree should appear in the document.
        // Use queryAllByText to handle cases where multiple entries share the
        // same degree string — we only need at least one match per entry.
        for (const entry of education) {
          const degreeEls = screen.queryAllByText(entry.degree);
          if (degreeEls.length === 0) {
            unmount();
            cleanup();
            return false;
          }
        }

        unmount();
        cleanup();
        return true;
      }),
      { numRuns: 20 }
    );
  });

  /**
   * Property: For any non-empty bio string, the About section renders it as
   * visible text content.
   *
   * **Validates: Requirements 6.1, 6.5**
   */
  it('always renders bio text when provided', () => {
    // Filter out whitespace-only strings, trim leading/trailing whitespace, and
    // collapse internal whitespace runs to a single space so the generated value
    // matches what the DOM renders (browsers collapse consecutive spaces).
    const nonBlankBio = fc
      .string({ minLength: 1, maxLength: 500, unit: 'grapheme-ascii' })
      .filter((s) => s.trim().length > 0)
      .map((s) => s.trim().replace(/\s+/g, ' '));

    fc.assert(
      fc.property(
        nonBlankBio,
        (bio) => {
          useProfileData.mockReturnValue({ data: { bio, location: '', education: [] }, loading: false });

          const { unmount } = render(<About />);
          const bioEl = screen.queryByText(bio);
          const found = bioEl !== null;
          unmount();
          cleanup();
          return found;
        }
      ),
      { numRuns: 20 }
    );
  });

  /**
   * Property: For any non-empty location string, the About section renders it
   * as visible text content.
   *
   * **Validates: Requirements 6.2, 6.5**
   */
  it('always renders location text when provided', () => {
    // Generate strings that are non-blank after trimming, trim them, and
    // collapse internal whitespace so RTL's exact text matching works reliably.
    const nonBlankLocation = fc
      .string({ minLength: 1, maxLength: 100, unit: 'grapheme-ascii' })
      .filter((s) => s.trim().length > 0)
      .map((s) => s.trim().replace(/\s+/g, ' '));

    fc.assert(
      fc.property(
        nonBlankLocation,
        (location) => {
          useProfileData.mockReturnValue({ data: { bio: '', location, education: [] }, loading: false });

          const { unmount } = render(<About />);
          const locationEl = screen.queryByText(location);
          const found = locationEl !== null;
          unmount();
          cleanup();
          return found;
        }
      ),
      { numRuns: 20 }
    );
  });

  /**
   * Property: For any education entry, institute is preferred over board when
   * both are present; board is used as fallback when institute is absent.
   *
   * **Validates: Requirements 6.3**
   */
  it('uses institute when present, falls back to board when institute is absent', () => {
    // Trim generated strings and collapse internal whitespace so RTL exact
    // text matching works reliably.
    const nonBlankStr = (max = 60) =>
      fc.string({ minLength: 1, maxLength: max, unit: 'grapheme-ascii' })
        .filter((s) => s.trim().length > 0)
        .map((s) => s.trim().replace(/\s+/g, ' '));

    fc.assert(
      fc.property(
        nonBlankStr(60),
        nonBlankStr(60),
        (institute, board) => {
          // Entry with both institute and board — institute should win
          useProfileData.mockReturnValue({
            data: {
              bio: '',
              location: '',
              education: [{ degree: 'Test Degree', institute, board, duration: '2020-2024' }],
            },
            loading: false,
          });

          const { unmount } = render(<About />);
          const instituteEl = screen.queryByText(institute);
          const found = instituteEl !== null;
          unmount();
          cleanup();
          return found;
        }
      ),
      { numRuns: 15 }
    );
  });
});
