// src/admin/pages/__tests__/longDescription.admin.test.jsx
// Tests for long_description field handling in admin forms.
// Verifies that:
//   - ProjectsPage pre-populates long_description when editing an existing record
//   - WorkMediaPage pre-populates long_description when editing an existing work project
//   - long_description is included in the payload sent to the API on save
//
// Requirements: Bug 2.12, Bug 2.13, Bug 2.15

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, act, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';

// ── Mock CSS modules ──────────────────────────────────────────────────────────
vi.mock('../ProjectsPage.module.css', () => ({ default: {} }));
vi.mock('../WorkMediaPage.module.css', () => ({ default: {} }));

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
  workProjectsApi: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  projectMediaApi: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  uploadApi: {
    upload: vi.fn(),
  },
}));

import { projectsApi, workProjectsApi, projectMediaApi } from '../../services/api';
import ProjectsPage from '../ProjectsPage';
import WorkMediaPage from '../WorkMediaPage';

// ── Helpers ───────────────────────────────────────────────────────────────────

async function renderAndWait(Component) {
  await act(async () => {
    render(React.createElement(Component));
  });
  await waitFor(() => {
    expect(screen.queryByTestId('loading-spinner')).toBeNull();
  }, { timeout: 5000 });
}

// ─────────────────────────────────────────────────────────────────────────────
// ProjectsPage — long_description field
// ─────────────────────────────────────────────────────────────────────────────

describe('ProjectsPage — long_description field', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  const existingProject = {
    id: 1,
    project_id: 'my-project',
    title: 'My Project',
    description: 'Short description',
    long_description: 'This is the detailed long-form content with architecture notes.',
    tech: ['React', 'Node.js'],
    features: ['Feature A', 'Feature B'],
    live: 'https://example.com',
    github: 'https://github.com/example/project',
    image: '/assets/images/project.png',
    video: null,
    featured: true,
    sort_order: 1,
  };

  it('pre-populates long_description textarea when editing an existing project', async () => {
    projectsApi.list.mockResolvedValue([existingProject]);

    await renderAndWait(ProjectsPage);

    // Click the Edit button for the project
    const editBtn = screen.getByRole('button', { name: /edit my project/i });
    await act(async () => {
      await userEvent.click(editBtn);
    });

    // The long_description textarea should be pre-populated
    const textarea = screen.getByLabelText(/long description/i);
    expect(textarea).toBeDefined();
    expect(textarea.value).toBe(existingProject.long_description);
  });

  it('long_description textarea is empty when adding a new project', async () => {
    projectsApi.list.mockResolvedValue([]);

    await renderAndWait(ProjectsPage);

    // Click the Add Project button
    const addBtn = screen.getByRole('button', { name: /\+ add project/i });
    await act(async () => {
      await userEvent.click(addBtn);
    });

    // The long_description textarea should be empty
    const textarea = screen.getByLabelText(/long description/i);
    expect(textarea).toBeDefined();
    expect(textarea.value).toBe('');
  });

  it('includes long_description in the payload when updating a project', async () => {
    const updatedProject = {
      ...existingProject,
      long_description: 'Updated long-form content.',
    };
    projectsApi.list.mockResolvedValue([existingProject]);
    projectsApi.update.mockResolvedValue(updatedProject);

    await renderAndWait(ProjectsPage);

    // Open edit panel
    const editBtn = screen.getByRole('button', { name: /edit my project/i });
    await act(async () => {
      await userEvent.click(editBtn);
    });

    // Clear and type new long_description
    const textarea = screen.getByLabelText(/long description/i);
    await act(async () => {
      await userEvent.clear(textarea);
      await userEvent.type(textarea, 'Updated long-form content.');
    });

    // Submit the form
    const saveBtn = screen.getByRole('button', { name: /update project/i });
    await act(async () => {
      await userEvent.click(saveBtn);
    });

    // Verify the API was called with long_description in the payload
    await waitFor(() => {
      expect(projectsApi.update).toHaveBeenCalledWith(
        existingProject.id,
        expect.objectContaining({
          long_description: 'Updated long-form content.',
        })
      );
    });
  });

  it('includes long_description in the payload when creating a new project', async () => {
    const newProject = {
      id: 2,
      project_id: 'new-project',
      title: 'New Project',
      description: '',
      long_description: 'Detailed writeup for the new project.',
      tech: ['TypeScript'],
      features: [],
      live: '',
      github: '',
      image: '',
      video: null,
      featured: false,
      sort_order: 0,
    };
    projectsApi.list.mockResolvedValue([]);
    projectsApi.create.mockResolvedValue(newProject);

    await renderAndWait(ProjectsPage);

    // Open add panel
    const addBtn = screen.getByRole('button', { name: /\+ add project/i });
    await act(async () => {
      await userEvent.click(addBtn);
    });

    // Fill in required fields
    const projectIdInput = screen.getByLabelText(/project id/i);
    const titleInput = screen.getByLabelText(/^title/i);
    const longDescTextarea = screen.getByLabelText(/long description/i);

    await act(async () => {
      await userEvent.type(projectIdInput, 'new-project');
      await userEvent.type(titleInput, 'New Project');
      await userEvent.type(longDescTextarea, 'Detailed writeup for the new project.');
    });

    // Submit
    const createBtn = screen.getByRole('button', { name: /create project/i });
    await act(async () => {
      await userEvent.click(createBtn);
    });

    await waitFor(() => {
      expect(projectsApi.create).toHaveBeenCalledWith(
        expect.objectContaining({
          long_description: 'Detailed writeup for the new project.',
        })
      );
    });
  });

  it('long_description round-trips without truncation for long content', async () => {
    const longContent = 'A'.repeat(5000) + ' architecture notes ' + 'B'.repeat(5000);
    const projectWithLongContent = {
      ...existingProject,
      long_description: longContent,
    };
    projectsApi.list.mockResolvedValue([projectWithLongContent]);

    await renderAndWait(ProjectsPage);

    // Open edit panel
    const editBtn = screen.getByRole('button', { name: /edit my project/i });
    await act(async () => {
      await userEvent.click(editBtn);
    });

    // Verify the full content is present without truncation
    const textarea = screen.getByLabelText(/long description/i);
    expect(textarea.value).toBe(longContent);
    expect(textarea.value.length).toBe(longContent.length);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// WorkMediaPage — long_description field
// ─────────────────────────────────────────────────────────────────────────────

describe('WorkMediaPage — long_description field', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  const existingWorkProject = {
    id: 1,
    slug: 'my-work-project',
    title: 'My Work Project',
    subheading: 'A great work project',
    description: 'Short description',
    long_description: 'Detailed case study content with implementation details.',
    contribution_type: 'Full Product',
    tech_stack: ['React', 'Node.js'],
    featured: false,
    sort_order: 1,
    media: [],
  };

  it('pre-populates long_description textarea when editing an existing work project', async () => {
    workProjectsApi.list.mockResolvedValue([existingWorkProject]);

    await renderAndWait(WorkMediaPage);

    // Click the Edit button for the work project
    const editBtn = screen.getByRole('button', { name: /edit my work project/i });
    await act(async () => {
      await userEvent.click(editBtn);
    });

    // The long_description textarea should be pre-populated
    const textarea = screen.getByLabelText(/long description/i);
    expect(textarea).toBeDefined();
    expect(textarea.value).toBe(existingWorkProject.long_description);
  });

  it('long_description textarea is empty when adding a new work project', async () => {
    workProjectsApi.list.mockResolvedValue([]);

    await renderAndWait(WorkMediaPage);

    // Click the Add Work Project button
    const addBtn = screen.getByRole('button', { name: /\+ add work project/i });
    await act(async () => {
      await userEvent.click(addBtn);
    });

    // The long_description textarea should be empty
    const textarea = screen.getByLabelText(/long description/i);
    expect(textarea).toBeDefined();
    expect(textarea.value).toBe('');
  });

  it('includes long_description in the payload when updating a work project', async () => {
    const updatedWorkProject = {
      ...existingWorkProject,
      long_description: 'Updated case study content.',
    };
    workProjectsApi.list.mockResolvedValue([existingWorkProject]);
    workProjectsApi.update.mockResolvedValue(updatedWorkProject);

    await renderAndWait(WorkMediaPage);

    // Open edit panel
    const editBtn = screen.getByRole('button', { name: /edit my work project/i });
    await act(async () => {
      await userEvent.click(editBtn);
    });

    // Clear and type new long_description
    const textarea = screen.getByLabelText(/long description/i);
    await act(async () => {
      await userEvent.clear(textarea);
      await userEvent.type(textarea, 'Updated case study content.');
    });

    // Submit the form
    const saveBtn = screen.getByRole('button', { name: /update project/i });
    await act(async () => {
      await userEvent.click(saveBtn);
    });

    // Verify the API was called with long_description in the payload
    await waitFor(() => {
      expect(workProjectsApi.update).toHaveBeenCalledWith(
        existingWorkProject.id,
        expect.objectContaining({
          long_description: 'Updated case study content.',
        })
      );
    });
  });

  it('long_description round-trips without truncation for long content', async () => {
    const longContent = 'Case study: ' + 'X'.repeat(4000) + ' implementation details ' + 'Y'.repeat(4000);
    const workProjectWithLongContent = {
      ...existingWorkProject,
      long_description: longContent,
    };
    workProjectsApi.list.mockResolvedValue([workProjectWithLongContent]);

    await renderAndWait(WorkMediaPage);

    // Open edit panel
    const editBtn = screen.getByRole('button', { name: /edit my work project/i });
    await act(async () => {
      await userEvent.click(editBtn);
    });

    // Verify the full content is present without truncation
    const textarea = screen.getByLabelText(/long description/i);
    expect(textarea.value).toBe(longContent);
    expect(textarea.value.length).toBe(longContent.length);
  });
});
