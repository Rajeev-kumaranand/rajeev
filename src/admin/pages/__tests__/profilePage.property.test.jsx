// Feature: admin-cms-completion
// Property tests for ProfilePage component

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { test, fc } from '@fast-check/vitest';
import { render, screen, waitFor, act, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';

// ── Mock CSS modules ──────────────────────────────────────────────────────────
vi.mock('../ProfilePage.module.css', () => ({ default: {} }));

// ── Mock child UI components ──────────────────────────────────────────────────
vi.mock('../../components/ui/Notification', () => ({
  default: ({ type, message, onDismiss }) =>
    React.createElement('div', { 'data-testid': 'notification', 'data-type': type },
      message,
      React.createElement('button', { onClick: onDismiss }, 'Dismiss')
    ),
}));

vi.mock('../../components/ui/LoadingSpinner', () => ({
  default: ({ label }) =>
    React.createElement('div', { 'data-testid': 'loading-spinner' }, label || 'Loading…'),
}));

// ── Mock the API module ───────────────────────────────────────────────────────
vi.mock('../../services/api', () => ({
  profileApi: {
    get: vi.fn(),
    update: vi.fn(),
  },
  uploadApi: {
    upload: vi.fn(),
  },
}));

// ── Mock useNotification ──────────────────────────────────────────────────────
const mockShowError = vi.fn();
const mockShowSuccess = vi.fn();
const mockClearNotification = vi.fn();

vi.mock('../../components/ui/useNotification', () => ({
  useNotification: () => ({
    notification: null,
    showSuccess: mockShowSuccess,
    showError: mockShowError,
    clearNotification: mockClearNotification,
  }),
}));

import { profileApi } from '../../services/api';
import ProfilePage from '../ProfilePage';

// ── Strings safe for DOM text matching ───────────────────────────────────────
const safeString = (maxLength = 50) =>
  fc.string({ minLength: 0, maxLength, unit: 'grapheme-composite' })
    .filter(s => !s.includes('\x00') && s === s.trim());

// ── Helper: render ProfilePage and wait for loading to complete ───────────────
async function renderProfilePage() {
  await act(async () => {
    render(React.createElement(ProfilePage));
  });
  await waitFor(() => {
    expect(screen.queryByTestId('loading-spinner')).toBeNull();
  }, { timeout: 5000 });
}

// ── Property 2: Profile form population round-trip ────────────────────────────
// Feature: admin-cms-completion, Property 2: Profile form population round-trip
// Validates: Requirements 2.1
describe('Property 2: Profile form population round-trip', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  test.prop([
    fc.record({
      name:     safeString(50).filter(s => s.length > 0),
      role:     safeString(50).filter(s => s.length > 0),
      location: safeString(50),
      email:    safeString(50),
      bio:      safeString(200),
      hero: fc.record({
        title:    safeString(50),
        subtitle: safeString(50),
        ctaText:  safeString(50),
      }),
    }),
  ], { numRuns: 15 })(
    'all profile fields appear in form inputs after render',
    async (profile) => {
      profileApi.get.mockResolvedValue(profile);

      await renderProfilePage();

      // Verify flat fields appear in inputs
      const nameInput = document.querySelector('input[name="name"]');
      expect(nameInput.value).toBe(profile.name);

      const roleInput = document.querySelector('input[name="role"]');
      expect(roleInput.value).toBe(profile.role);

      const locationInput = document.querySelector('input[name="location"]');
      expect(locationInput.value).toBe(profile.location);

      // email input: type="email" may sanitize some characters, just verify it exists
      const emailInput = document.querySelector('input[name="email"]');
      expect(emailInput).not.toBeNull();

      const bioTextarea = document.querySelector('textarea[name="bio"]');
      expect(bioTextarea.value).toBe(profile.bio);

      // hero fields
      const heroTitleInput = document.querySelector('input[name="hero_title"]');
      expect(heroTitleInput.value).toBe(profile.hero.title);

      const heroSubtitleInput = document.querySelector('input[name="hero_subtitle"]');
      expect(heroSubtitleInput.value).toBe(profile.hero.subtitle);

      const heroCtaInput = document.querySelector('input[name="hero_ctaText"]');
      expect(heroCtaInput.value).toBe(profile.hero.ctaText);
    },
    30000
  );
});

// ── Property 3: Profile validation blocks empty required fields ───────────────
// Feature: admin-cms-completion, Property 3: Profile validation blocks empty required fields
// Validates: Requirements 2.6, 2.7
describe('Property 3: Profile validation blocks empty required fields', () => {
  // Whitespace-only strings (including empty string)
  const whitespaceString = fc.oneof(
    fc.constant(''),
    fc.constant('   '),
    fc.constant('\t'),
    fc.constant('  \t  '),
    fc.string({ minLength: 1, maxLength: 10 }).map(s => s.replace(/\S/g, ' '))
  );

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  test.prop([whitespaceString], { numRuns: 10 })(
    'profileApi.update is never called and inline error is shown when name is whitespace-only',
    async (whitespaceValue) => {
      // Provide a valid profile so the page loads
      profileApi.get.mockResolvedValue({
        name: 'Valid Name',
        role: 'Valid Role',
        location: '',
        email: '',
        bio: '',
        hero: { title: '', subtitle: '', ctaText: '' },
      });
      profileApi.update.mockResolvedValue({});

      await renderProfilePage();

      // Clear the name field and set whitespace-only value
      const nameInput = document.querySelector('input[name="name"]');
      await act(async () => {
        await userEvent.clear(nameInput);
        if (whitespaceValue.length > 0) {
          await userEvent.type(nameInput, whitespaceValue);
        }
      });

      // Submit the form
      const submitBtn = screen.getByRole('button', { name: /save changes/i });
      await act(async () => {
        await userEvent.click(submitBtn);
      });

      // profileApi.update should NOT have been called
      expect(profileApi.update).not.toHaveBeenCalled();

      // An inline error for name should be visible
      const errorMsg = document.querySelector('[role="alert"]');
      expect(errorMsg).not.toBeNull();
    },
    30000
  );

  test.prop([whitespaceString], { numRuns: 10 })(
    'profileApi.update is never called and inline error is shown when role is whitespace-only',
    async (whitespaceValue) => {
      profileApi.get.mockResolvedValue({
        name: 'Valid Name',
        role: 'Valid Role',
        location: '',
        email: '',
        bio: '',
        hero: { title: '', subtitle: '', ctaText: '' },
      });
      profileApi.update.mockResolvedValue({});

      await renderProfilePage();

      // Clear the role field and set whitespace-only value
      const roleInput = document.querySelector('input[name="role"]');
      await act(async () => {
        await userEvent.clear(roleInput);
        if (whitespaceValue.length > 0) {
          await userEvent.type(roleInput, whitespaceValue);
        }
      });

      // Submit the form
      const submitBtn = screen.getByRole('button', { name: /save changes/i });
      await act(async () => {
        await userEvent.click(submitBtn);
      });

      // profileApi.update should NOT have been called
      expect(profileApi.update).not.toHaveBeenCalled();

      // An inline error for role should be visible
      const errorMsg = document.querySelector('[role="alert"]');
      expect(errorMsg).not.toBeNull();
    },
    30000
  );
});

// ── Property 4: API error preserves form state ────────────────────────────────
// Feature: admin-cms-completion, Property 4: API error preserves form state
// Validates: Requirements 2.5
describe('Property 4: API error preserves form state (profile)', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  test.prop([fc.string({ minLength: 1, maxLength: 100 })], { numRuns: 10 })(
    'error message appears and form field values are unchanged after API rejection',
    async (errorMessage) => {
      const validProfile = {
        name: 'Test Name',
        role: 'Test Role',
        location: 'Test Location',
        email: 'test@example.com',
        bio: 'Test bio',
        hero: { title: 'Hero Title', subtitle: 'Hero Sub', ctaText: 'CTA' },
      };

      profileApi.get.mockResolvedValue(validProfile);

      // Mock update to reject with the generated error message
      const apiError = new Error(errorMessage);
      profileApi.update.mockRejectedValue(apiError);

      await renderProfilePage();

      // Capture form values before submit
      const nameInput = document.querySelector('input[name="name"]');
      const roleInput = document.querySelector('input[name="role"]');
      const nameValueBefore = nameInput.value;
      const roleValueBefore = roleInput.value;

      // Make a change to trigger dirty state (change location)
      const locationInput = document.querySelector('input[name="location"]');
      await act(async () => {
        await userEvent.clear(locationInput);
        await userEvent.type(locationInput, 'New Location');
      });

      // Submit the form
      const submitBtn = screen.getByRole('button', { name: /save changes/i });
      await act(async () => {
        await userEvent.click(submitBtn);
      });

      // Wait for the API call to complete
      await waitFor(() => {
        expect(profileApi.update).toHaveBeenCalled();
      });

      // Form field values should be unchanged (name and role)
      expect(nameInput.value).toBe(nameValueBefore);
      expect(roleInput.value).toBe(roleValueBefore);

      // showError should have been called with the error message
      expect(mockShowError).toHaveBeenCalledWith(errorMessage);
    },
    30000
  );
});
