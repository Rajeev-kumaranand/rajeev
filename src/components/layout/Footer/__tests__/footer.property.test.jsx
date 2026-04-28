// Feature: admin-cms-completion
// Property tests for the public Footer component

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { test, fc } from '@fast-check/vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import React from 'react';

// ── Mock CSS modules ──────────────────────────────────────────────────────────
vi.mock('../Footer.module.css', () => ({ default: {} }));

// ── Mock Footer sub-components to avoid deep dependency chains ────────────────
vi.mock('../../NeonWaveCanvas/NeonWaveCanvas', () => ({
  default: () => React.createElement('div', { 'data-testid': 'neon-wave-canvas' }),
}));

vi.mock('../../CTA_Block/CTA_Block', () => ({
  default: ({ cta }) =>
    React.createElement('div', { 'data-testid': 'cta-block' }, cta?.heading || ''),
}));

vi.mock('../../NavGroup/NavGroup', () => ({
  default: ({ title }) =>
    React.createElement('div', { 'data-testid': 'nav-group' }, title || ''),
}));

vi.mock('../../SocialRow/SocialRow', () => ({
  default: ({ links }) =>
    React.createElement('div', { 'data-testid': 'social-row' },
      (links || []).map((l, i) => React.createElement('span', { key: i }, l.label))
    ),
}));

vi.mock('../../SignatureBlock/SignatureBlock', () => ({
  default: ({ signature }) =>
    React.createElement('div', { 'data-testid': 'signature-block' }, signature?.name || ''),
}));

vi.mock('../../LegalBar/LegalBar', () => ({
  default: ({ name, legalLinks }) =>
    React.createElement('div', { 'data-testid': 'legal-bar' }, name || ''),
}));

vi.mock('../../OpenToWorkBadge/OpenToWorkBadge', () => ({
  default: ({ badge }) =>
    React.createElement('div', { 'data-testid': 'open-to-work-badge' }, badge?.label || ''),
}));

import Footer from '../Footer';

// ── Property 9: Footer public fallback ───────────────────────────────────────
// Feature: admin-cms-completion, Property 9: Footer public fallback
// Validates: Requirements 8.10, 11.5
describe('Property 9: Footer public fallback', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  test.prop(
    [
      // Generate different types of network errors
      fc.oneof(
        fc.constant(new Error('Network error')),
        fc.constant(new Error('Failed to fetch')),
        fc.constant(new Error('Connection refused')),
        fc.string({ minLength: 1, maxLength: 50 }).map(msg => new Error(msg)),
      ),
    ],
    { numRuns: 10 }
  )(
    'Footer renders using static footerData without throwing when fetch rejects',
    async (networkError) => {
      vi.unstubAllGlobals();

      // Mock fetch to reject with a network error
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(networkError));

      let renderError = null;
      let container;

      try {
        await act(async () => {
          const result = render(
            React.createElement(Footer, { onConnectClick: vi.fn() })
          );
          container = result.container;
        });
      } catch (err) {
        renderError = err;
      }

      // The component should NOT throw
      expect(renderError).toBeNull();

      // The footer element should be rendered
      const footer = container.querySelector('footer');
      expect(footer).not.toBeNull();

      // Static data sub-components should be rendered (CTA block, signature, etc.)
      expect(screen.getByTestId('cta-block')).toBeInTheDocument();
      expect(screen.getByTestId('signature-block')).toBeInTheDocument();
      expect(screen.getByTestId('legal-bar')).toBeInTheDocument();
    }
  );

  it('Footer renders with static data when fetch returns non-2xx response', async () => {
    vi.unstubAllGlobals();

    // Mock fetch to return a 500 error response
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({ error: 'Internal Server Error' }),
    }));

    let renderError = null;
    let container;

    try {
      await act(async () => {
        const result = render(
          React.createElement(Footer, { onConnectClick: vi.fn() })
        );
        container = result.container;
      });
    } catch (err) {
      renderError = err;
    }

    // The component should NOT throw
    expect(renderError).toBeNull();

    // The footer element should be rendered
    const footer = container.querySelector('footer');
    expect(footer).not.toBeNull();

    // Static data should be used — CTA block should render with static heading
    const ctaBlock = screen.getByTestId('cta-block');
    expect(ctaBlock).toBeInTheDocument();
    expect(ctaBlock.textContent).toContain("Let's build something great");
  });
});
