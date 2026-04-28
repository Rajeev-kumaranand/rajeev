// Feature: admin-cms-completion
// Property tests for list-based admin pages (Projects, Experience, Gallery)

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { test, fc } from '@fast-check/vitest';
import { render, screen, waitFor, act, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';

// ── Mock CSS modules ──────────────────────────────────────────────────────────
vi.mock('../ProjectsPage.module.css', () => ({ default: {} }));
vi.mock('../ExperiencePage.module.css', () => ({ default: {} }));
vi.mock('../GalleryPage.module.css', () => ({ default: {} }));

// ── Mock shared UI components ─────────────────────────────────────────────────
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

vi.mock('../../components/ui/EmptyState', () => ({
  default: ({ message }) =>
    React.createElement('div', { 'data-testid': 'empty-state' }, message),
}));

vi.mock('../../components/ui/ConfirmDialog', () => ({
  default: ({ message, onConfirm, onCancel }) =>
    React.createElement('div', { 'data-testid': 'confirm-dialog' },
      React.createElement('p', null, message),
      React.createElement('button', { 'data-testid': 'confirm-btn', onClick: onConfirm }, 'Confirm'),
      React.createElement('button', { 'data-testid': 'cancel-btn', onClick: onCancel }, 'Cancel'),
    ),
}));

vi.mock('../../components/ui/useNotification', () => ({
  useNotification: () => ({
    notification: null,
    showSuccess: vi.fn(),
    showError: vi.fn(),
    clearNotification: vi.fn(),
  }),
}));

// ── Mock the API module ───────────────────────────────────────────────────────
vi.mock('../../services/api', () => ({
  projectsApi: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  experienceApi: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  galleryApi: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  uploadApi: {
    upload: vi.fn(),
  },
}));

import { projectsApi, experienceApi, galleryApi } from '../../services/api';
import ProjectsPage from '../ProjectsPage';
import ExperiencePage from '../ExperiencePage';
import GalleryPage from '../GalleryPage';

// ── Arbitraries ───────────────────────────────────────────────────────────────

// Strings that are safe for DOM text matching (no leading/trailing whitespace, no null bytes)
const safeDisplayString = (minLength = 1, maxLength = 30) =>
  fc.string({ minLength, maxLength, unit: 'grapheme-composite' })
    .filter(s => s.trim() === s && s.trim().length >= minLength && !s.includes('\x00'));

const projectArb = fc.record({
  id:          fc.integer({ min: 1, max: 10000 }),
  project_id:  safeDisplayString(1, 30),
  title:       safeDisplayString(1, 50),
  description: fc.string({ maxLength: 100 }),
  tech:        fc.array(fc.string({ maxLength: 20 })),
  features:    fc.array(fc.string({ maxLength: 50 })),
  live:        fc.string({ maxLength: 50 }),
  github:      fc.string({ maxLength: 50 }),
  image:       fc.string({ maxLength: 50 }),
  video:       fc.string({ maxLength: 50 }),
  featured:    fc.boolean(),
  sort_order:  fc.integer({ min: 0, max: 100 }),
});

const experienceArb = fc.record({
  id:          fc.integer({ min: 1, max: 10000 }),
  company:     safeDisplayString(1, 50),
  role:        safeDisplayString(1, 50),
  type:        fc.string({ maxLength: 30 }),
  duration:    fc.string({ maxLength: 30 }),
  description: fc.string({ maxLength: 100 }),
  highlights:  fc.array(fc.string({ maxLength: 50 })),
  sort_order:  fc.integer({ min: 0, max: 100 }),
});

const galleryArb = fc.record({
  id:         fc.integer({ min: 1, max: 10000 }),
  type:       fc.constantFrom('image', 'video'),
  src:        safeDisplayString(1, 50),
  alt:        fc.string({ maxLength: 50 }),
  caption:    fc.string({ maxLength: 50 }),
  sort_order: fc.integer({ min: 0, max: 100 }),
});

// ── Helper: render a component and wait for loading to finish ─────────────────
async function renderAndWait(Component) {
  await act(async () => {
    render(React.createElement(Component));
  });
  await waitFor(() => {
    expect(screen.queryByTestId('loading-spinner')).toBeNull();
  }, { timeout: 5000 });
}

// ── Property 5: List item rendering completeness ──────────────────────────────
// Feature: admin-cms-completion, Property 5: List item rendering completeness
// Validates: Requirements 3.2, 5.2, 6.2, 7.2
describe('Property 5: List item rendering completeness', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  test.prop([fc.array(projectArb, { minLength: 1, maxLength: 3 })], { numRuns: 10 })(
    'ProjectsPage: each project renders title, project_id, and Edit/Delete buttons',
    async (projects) => {
      // Ensure unique IDs to avoid React key warnings
      const uniqueProjects = projects.map((p, i) => ({ ...p, id: i + 1 }));
      projectsApi.list.mockResolvedValue(uniqueProjects);

      await renderAndWait(ProjectsPage);

      // Each project should have its title and project_id rendered
      for (const project of uniqueProjects) {
        // Use a custom matcher to handle strings with internal spaces
        const titleElements = screen.getAllByText((content, element) =>
          element?.textContent?.trim() === project.title
        );
        expect(titleElements.length).toBeGreaterThan(0);

        const idElements = screen.getAllByText((content, element) =>
          element?.textContent?.trim() === project.project_id
        );
        expect(idElements.length).toBeGreaterThan(0);
      }

      // Edit and Delete buttons should be present for each project
      const editButtons = screen.getAllByRole('button', { name: /edit/i });
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      expect(editButtons.length).toBeGreaterThanOrEqual(uniqueProjects.length);
      expect(deleteButtons.length).toBeGreaterThanOrEqual(uniqueProjects.length);
    },
    30000
  );

  test.prop([fc.array(experienceArb, { minLength: 1, maxLength: 3 })], { numRuns: 10 })(
    'ExperiencePage: each record renders company, role, and Edit/Delete buttons',
    async (records) => {
      // Ensure unique IDs
      const uniqueRecords = records.map((r, i) => ({ ...r, id: i + 1 }));
      experienceApi.list.mockResolvedValue(uniqueRecords);

      await renderAndWait(ExperiencePage);

      // Each record should have its company and role rendered
      for (const record of uniqueRecords) {
        // Use a custom matcher to handle strings with internal spaces
        const companyElements = screen.getAllByText((content, element) =>
          element?.textContent?.trim() === record.company
        );
        expect(companyElements.length).toBeGreaterThan(0);

        const roleElements = screen.getAllByText((content, element) =>
          element?.textContent?.trim() === record.role
        );
        expect(roleElements.length).toBeGreaterThan(0);
      }

      // Edit and Delete buttons should be present for each record
      const editButtons = screen.getAllByRole('button', { name: /edit/i });
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      expect(editButtons.length).toBeGreaterThanOrEqual(uniqueRecords.length);
      expect(deleteButtons.length).toBeGreaterThanOrEqual(uniqueRecords.length);
    },
    30000
  );

  test.prop([fc.array(galleryArb, { minLength: 1, maxLength: 3 })], { numRuns: 10 })(
    'GalleryPage: each item renders type, and Edit/Delete buttons',
    async (items) => {
      // Ensure unique IDs
      const uniqueItems = items.map((item, i) => ({ ...item, id: i + 1 }));
      galleryApi.list.mockResolvedValue(uniqueItems);

      await renderAndWait(GalleryPage);

      // Each item should have its type rendered
      for (const item of uniqueItems) {
        const typeElements = screen.getAllByText(item.type);
        expect(typeElements.length).toBeGreaterThan(0);
      }

      // Edit and Delete buttons should be present for each item
      const editButtons = screen.getAllByRole('button', { name: /edit/i });
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      expect(editButtons.length).toBeGreaterThanOrEqual(uniqueItems.length);
      expect(deleteButtons.length).toBeGreaterThanOrEqual(uniqueItems.length);
    },
    30000
  );
});

// ── Property 6: Delete removes item from list ─────────────────────────────────
// Feature: admin-cms-completion, Property 6: Delete removes item from list
// Validates: Requirements 3.7, 5.7, 6.7, 9.4
describe('Property 6: Delete removes item from list', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  test.prop([fc.array(projectArb, { minLength: 1, maxLength: 3 })], { numRuns: 5 })(
    'ProjectsPage: deleted project is no longer in the rendered list after confirmation',
    async (projects) => {
      // Ensure unique IDs
      const uniqueProjects = projects.map((p, i) => ({ ...p, id: i + 1 }));
      projectsApi.list.mockResolvedValue(uniqueProjects);
      projectsApi.delete.mockResolvedValue(null);

      await renderAndWait(ProjectsPage);

      // The first project's title should be visible
      const firstProject = uniqueProjects[0];
      const titleElements = screen.getAllByText((content, element) =>
        element?.textContent?.trim() === firstProject.title
      );
      expect(titleElements.length).toBeGreaterThan(0);

      // Click the first Delete button
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      await act(async () => {
        await userEvent.click(deleteButtons[0]);
      });

      // Confirm dialog should appear — click Confirm
      const confirmBtn = screen.getByTestId('confirm-btn');
      await act(async () => {
        await userEvent.click(confirmBtn);
      });

      // Wait for the optimistic removal
      await waitFor(() => {
        // The deleted project's title should no longer appear in the list items
        const listItems = document.querySelectorAll('li');
        const listTexts = Array.from(listItems).map(li => li.textContent?.trim() || '');
        const stillInList = listTexts.some(text => text.includes(firstProject.title));
        expect(stillInList).toBe(false);
      }, { timeout: 3000 });
    },
    30000
  );
});

// ── Property 7: Confirmation required before delete API call ─────────────────
// Feature: admin-cms-completion, Property 7: Confirmation required before delete API call
// Validates: Requirements 3.6, 5.6, 6.6, 7.6, 9.3, 15.5
describe('Property 7: Confirmation required before delete API call', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  test.prop([fc.array(projectArb, { minLength: 1, maxLength: 3 })], { numRuns: 10 })(
    'ProjectsPage: projectsApi.delete is NOT called when user clicks Cancel in confirm dialog',
    async (projects) => {
      const uniqueProjects = projects.map((p, i) => ({ ...p, id: i + 1 }));
      projectsApi.list.mockResolvedValue(uniqueProjects);
      projectsApi.delete.mockResolvedValue(null);

      await renderAndWait(ProjectsPage);

      // Click the first Delete button
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      await act(async () => {
        await userEvent.click(deleteButtons[0]);
      });

      // Confirm dialog should appear — click Cancel
      const cancelBtn = screen.getByTestId('cancel-btn');
      await act(async () => {
        await userEvent.click(cancelBtn);
      });

      // projectsApi.delete should NOT have been called
      expect(projectsApi.delete).not.toHaveBeenCalled();
    },
    30000
  );

  test.prop([fc.array(experienceArb, { minLength: 1, maxLength: 3 })], { numRuns: 10 })(
    'ExperiencePage: experienceApi.delete is NOT called when user clicks Cancel',
    async (records) => {
      const uniqueRecords = records.map((r, i) => ({ ...r, id: i + 1 }));
      experienceApi.list.mockResolvedValue(uniqueRecords);
      experienceApi.delete.mockResolvedValue(null);

      await renderAndWait(ExperiencePage);

      // Click the first Delete button
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      await act(async () => {
        await userEvent.click(deleteButtons[0]);
      });

      // Click Cancel in the confirm dialog
      const cancelBtn = screen.getByTestId('cancel-btn');
      await act(async () => {
        await userEvent.click(cancelBtn);
      });

      // experienceApi.delete should NOT have been called
      expect(experienceApi.delete).not.toHaveBeenCalled();
    },
    30000
  );

  test.prop([fc.array(galleryArb, { minLength: 1, maxLength: 3 })], { numRuns: 10 })(
    'GalleryPage: galleryApi.delete is NOT called when user clicks Cancel',
    async (items) => {
      const uniqueItems = items.map((item, i) => ({ ...item, id: i + 1 }));
      galleryApi.list.mockResolvedValue(uniqueItems);
      galleryApi.delete.mockResolvedValue(null);

      await renderAndWait(GalleryPage);

      // Click the first Delete button
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      await act(async () => {
        await userEvent.click(deleteButtons[0]);
      });

      // Click Cancel in the confirm dialog
      const cancelBtn = screen.getByTestId('cancel-btn');
      await act(async () => {
        await userEvent.click(cancelBtn);
      });

      // galleryApi.delete should NOT have been called
      expect(galleryApi.delete).not.toHaveBeenCalled();
    },
    30000
  );
});
