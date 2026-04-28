import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import fc from 'fast-check';

// Mock framer-motion to avoid animation issues in tests
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }) => <div {...props}>{children}</div>,
    article: ({ children, ...props }) => <article {...props}>{children}</article>,
  },
  AnimatePresence: ({ children }) => <>{children}</>,
}));

// Mock the useExperienceData hook so tests control data/loading/error state
vi.mock('../../../hooks/useExperienceData');
import useExperienceData from '../../../hooks/useExperienceData';

import Experience from './Experience';

// ── Helpers ──────────────────────────────────────────────────

function makeEntry(overrides = {}) {
  return {
    company: 'Acme Corp',
    role: 'Software Engineer',
    type: 'Full-time',
    duration: 'Jan 2023 - Present',
    description: 'Built things.',
    highlights: ['Did A', 'Did B'],
    ...overrides,
  };
}

/**
 * Renders Experience with the hook returning the given entries (not loading).
 */
function renderExperience(experience = []) {
  useExperienceData.mockReturnValue({ data: experience, loading: false, error: null });
  return render(<Experience />);
}

/**
 * Renders Experience while the hook is in loading state.
 */
function renderExperienceLoading() {
  useExperienceData.mockReturnValue({ data: [], loading: true, error: null });
  return render(<Experience />);
}

/**
 * Renders Experience with the hook returning fallback data after an error.
 * Simulates the hook's behaviour: data = fallback, error = Error object.
 */
function renderExperienceWithError(fallbackData = []) {
  useExperienceData.mockReturnValue({
    data: fallbackData,
    loading: false,
    error: new Error('Network error'),
  });
  return render(<Experience />);
}

// ── Unit Tests ────────────────────────────────────────────────

describe('Experience — unit tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the section with id="experience" and aria-labelledby', () => {
    renderExperience([makeEntry()]);
    const section = document.getElementById('experience');
    expect(section).not.toBeNull();
    expect(section.getAttribute('aria-labelledby')).toBe('experience-heading');
  });

  it('renders the SectionHeader with the correct heading id', () => {
    renderExperience([makeEntry()]);
    const heading = document.getElementById('experience-heading');
    expect(heading).not.toBeNull();
    expect(heading.textContent).toBe('Experience');
  });

  it('renders one TimelineEntry per experience entry', () => {
    const entries = [makeEntry({ company: 'Alpha' }), makeEntry({ company: 'Beta' })];
    renderExperience(entries);
    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('Beta')).toBeInTheDocument();
  });

  it('renders all required fields for a TimelineEntry', () => {
    const entry = makeEntry({
      company: 'TestCo',
      role: 'Dev',
      type: 'Internship',
      duration: 'Jun 2024 - Aug 2024',
      description: 'Worked on stuff.',
      highlights: ['Highlight one', 'Highlight two'],
    });
    renderExperience([entry]);

    expect(screen.getByText('TestCo')).toBeInTheDocument();
    expect(screen.getByText('Dev')).toBeInTheDocument();
    expect(screen.getByText('Internship')).toBeInTheDocument();
    expect(screen.getByText('Jun 2024 - Aug 2024')).toBeInTheDocument();
    expect(screen.getByText('Worked on stuff.')).toBeInTheDocument();
    expect(screen.getByText('Highlight one')).toBeInTheDocument();
    expect(screen.getByText('Highlight two')).toBeInTheDocument();
  });

  it('renders highlights as a list', () => {
    const entry = makeEntry({ highlights: ['Item A', 'Item B', 'Item C'] });
    renderExperience([entry]);
    const list = screen.getByRole('list');
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(3);
  });

  it('renders nothing when experience array is empty', () => {
    renderExperience([]);
    // Section still renders but no articles
    const articles = document.querySelectorAll('article');
    expect(articles).toHaveLength(0);
  });

  it('renders entries in source order', () => {
    const entries = [
      makeEntry({ company: 'First' }),
      makeEntry({ company: 'Second' }),
      makeEntry({ company: 'Third' }),
    ];
    renderExperience(entries);

    const companies = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(companies).toEqual(['First', 'Second', 'Third']);
  });

  it('shows loading indicator while loading is true', () => {
    renderExperienceLoading();
    expect(screen.getByText('Loading experience...')).toBeInTheDocument();
  });

  it('renders fallback data when the hook returns an error', () => {
    const fallback = [makeEntry({ company: 'JKC Softwares LLP' })];
    renderExperienceWithError(fallback);
    expect(screen.getByText('JKC Softwares LLP')).toBeInTheDocument();
  });

  it('calls useExperienceData hook', () => {
    renderExperience([makeEntry()]);
    expect(useExperienceData).toHaveBeenCalled();
  });
});

// ── Property-Based Tests ──────────────────────────────────────
// Property 10: Experience entries render in source order with all fields
// Validates: Requirements 9.1, 9.2, 9.3, 9.6

describe('Experience — Property 10: Experience entries render in source order with all fields', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  /**
   * Property: For any ExperienceEntry array (1–5 items), the Experience section
   * SHALL render exactly experience.length TimelineEntry elements, in source order,
   * with all required fields visible.
   *
   * **Validates: Requirements 9.1, 9.2, 9.3, 9.6**
   */
  it('renders entries in source order with all required fields for any valid input', () => {
    const entryArb = fc.record({
      company: fc.string({ minLength: 1, maxLength: 40 }),
      role: fc.string({ minLength: 1, maxLength: 40 }),
      type: fc.string({ minLength: 1, maxLength: 30 }),
      duration: fc.string({ minLength: 1, maxLength: 30 }),
      description: fc.string({ minLength: 1, maxLength: 200 }),
      highlights: fc.array(fc.string({ minLength: 1, maxLength: 80 }), { minLength: 0, maxLength: 5 }),
    });

    const experienceArb = fc.array(entryArb, { minLength: 1, maxLength: 5 });

    fc.assert(
      fc.property(experienceArb, (experience) => {
        useExperienceData.mockReturnValue({ data: experience, loading: false, error: null });

        const { unmount } = render(<Experience />);

        // 1. Entry count matches
        const articles = document.querySelectorAll('article');
        const countMatches = articles.length === experience.length;

        // 2. Source order: company names appear in the same order
        const renderedCompanies = Array.from(
          document.querySelectorAll('h3')
        ).map((h) => h.textContent);

        const orderMatches = experience.every(
          (entry, idx) => renderedCompanies[idx] === entry.company
        );

        // 3. All required fields are present in the document
        const allFieldsPresent = experience.every((entry) => {
          const doc = document.body.textContent;
          return (
            doc.includes(entry.company) &&
            doc.includes(entry.role) &&
            doc.includes(entry.type) &&
            doc.includes(entry.duration) &&
            doc.includes(entry.description) &&
            entry.highlights.every((h) => doc.includes(h))
          );
        });

        unmount();
        return countMatches && orderMatches && allFieldsPresent;
      }),
      { numRuns: 50 }
    );
  });
});
