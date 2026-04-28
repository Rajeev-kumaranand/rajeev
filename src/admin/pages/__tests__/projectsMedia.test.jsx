// Feature: portfolio-bug-fixes
// Tests for ProjectsPage media management panel (Tasks 8.1, 8.2, 8.3)
// Validates: Bug 2.23 - project media management consistent with Work Media pattern

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { test, fc } from '@fast-check/vitest';
import { render, screen, waitFor, act, cleanup, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';

// ── Mock CSS modules ──────────────────────────────────────────────────────────
vi.mock('../ProjectsPage.module.css', () => ({ default: {} }));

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

vi.mock('../../components/ui/EmptyState', () => ({
  default: ({ message }) =>
    React.createElement('div', { 'data-testid': 'empty-state' }, message),
}));

vi.mock('../../components/ui/ConfirmDialog', () => ({
  default: ({ message, onConfirm, onCancel }) =>
    React.createElement('div', { 'data-testid': 'confirm-dialog' },
      message,
      React.createElement('button', { onClick: onConfirm, 'data-testid': 'confirm-btn' }, 'Confirm'),
      React.createElement('button', { onClick: onCancel, 'data-testid': 'cancel-btn' }, 'Cancel')
    ),
}));

// ── Mock the API module ───────────────────────────────────────────────────────
vi.mock('../../services/api', () => ({
  projectsApi: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  projectsMediaApi: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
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

import { projectsApi, projectsMediaApi, uploadApi } from '../../services/api';
import ProjectsPage from '../ProjectsPage';

// ── Test data ─────────────────────────────────────────────────────────────────
const MOCK_PROJECTS = [
  { id: 1, project_id: 'project-alpha', title: 'Project Alpha', featured: true, sort_order: 0 },
  { id: 2, project_id: 'project-beta', title: 'Project Beta', featured: false, sort_order: 1 },
];

const MOCK_MEDIA_ITEMS = [
  { id: 10, project_id: 1, type: 'image', src: '/assets/uploads/alpha-1.jpg', alt: 'Alpha screenshot', sort_order: 0 },
  { id: 11, project_id: 1, type: 'video', src: '/assets/uploads/alpha-demo.mp4', alt: '', sort_order: 1 },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

async function renderProjectsPage(mockProjects = MOCK_PROJECTS) {
  projectsApi.list.mockResolvedValue(mockProjects);
  await act(async () => {
    render(React.createElement(ProjectsPage));
  });
  await waitFor(() => {
    expect(screen.queryByTestId('loading-spinner')).toBeNull();
  }, { timeout: 5000 });
}

async function clickMediaButton(projectTitle) {
  const mediaBtn = screen.getByRole('button', { name: new RegExp(`manage media for ${projectTitle}`, 'i') });
  await act(async () => {
    await userEvent.click(mediaBtn);
  });
}

function createMockFile(name, type, size = 1024) {
  const file = new File(['mock content'], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

// ── Unit Tests ────────────────────────────────────────────────────────────────

describe('ProjectsPage Media Management Panel (Unit Tests)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    projectsMediaApi.list.mockResolvedValue([]);
  });

  afterEach(() => {
    cleanup();
  });

  // Task 8.1: Media button is present in each project row
  it('should render a Media button for each project in the list (Bug 2.23)', async () => {
    await renderProjectsPage();

    const mediaBtnAlpha = screen.getByRole('button', { name: /manage media for project alpha/i });
    const mediaBtnBeta  = screen.getByRole('button', { name: /manage media for project beta/i });

    expect(mediaBtnAlpha).toBeInTheDocument();
    expect(mediaBtnBeta).toBeInTheDocument();
  });

  // Task 8.1: Clicking Media button loads media for that project
  it('should load media items when Media button is clicked (Bug 2.23)', async () => {
    projectsMediaApi.list.mockResolvedValue(MOCK_MEDIA_ITEMS);

    await renderProjectsPage();
    await clickMediaButton('Project Alpha');

    await waitFor(() => {
      expect(projectsMediaApi.list).toHaveBeenCalledWith(1);
    });
  });

  // Task 8.1: Right panel shows project name when media is selected
  it('should show the selected project name in the media panel header', async () => {
    projectsMediaApi.list.mockResolvedValue(MOCK_MEDIA_ITEMS);

    await renderProjectsPage();
    await clickMediaButton('Project Alpha');

    await waitFor(() => {
      // "Project Alpha" appears in both the list and the media panel header
      const instances = screen.getAllByText('Project Alpha');
      expect(instances.length).toBeGreaterThanOrEqual(2);
    });
  });

  // Task 8.1: Right panel shows media items
  it('should display media items in the right panel after selecting a project', async () => {
    projectsMediaApi.list.mockResolvedValue(MOCK_MEDIA_ITEMS);

    await renderProjectsPage();
    await clickMediaButton('Project Alpha');

    await waitFor(() => {
      expect(screen.getByText(/alpha-1\.jpg/)).toBeInTheDocument();
      expect(screen.getByText(/alpha-demo\.mp4/)).toBeInTheDocument();
    });
  });

  // Task 8.1: Empty state shown when no media items
  it('should show empty state when project has no media items', async () => {
    projectsMediaApi.list.mockResolvedValue([]);

    await renderProjectsPage();
    await clickMediaButton('Project Alpha');

    await waitFor(() => {
      expect(screen.getByTestId('empty-state')).toBeInTheDocument();
    });
  });

  // Task 8.1: "+ Add Media" button appears in right panel
  it('should show "+ Add Media" button in the right panel when a project is selected', async () => {
    projectsMediaApi.list.mockResolvedValue([]);

    await renderProjectsPage();
    await clickMediaButton('Project Alpha');

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /\+ add media/i })).toBeInTheDocument();
    });
  });

  // Task 8.1: Media form panel opens when "+ Add Media" is clicked
  it('should open the media form panel when "+ Add Media" is clicked', async () => {
    projectsMediaApi.list.mockResolvedValue([]);

    await renderProjectsPage();
    await clickMediaButton('Project Alpha');

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /\+ add media/i })).toBeInTheDocument();
    });

    await act(async () => {
      await userEvent.click(screen.getByRole('button', { name: /\+ add media/i }));
    });

    await waitFor(() => {
      expect(screen.getByRole('region', { name: /media item form/i })).toBeInTheDocument();
    });
  });

  // Task 8.2: Adding a media item calls projectsMediaApi.create
  it('should call projectsMediaApi.create when adding a new media item (Bug 2.23)', async () => {
    const newItem = { id: 20, project_id: 1, type: 'image', src: '/assets/uploads/new.jpg', alt: 'New image', sort_order: 0 };
    projectsMediaApi.list.mockResolvedValue([]);
    projectsMediaApi.create.mockResolvedValue(newItem);

    await renderProjectsPage();
    await clickMediaButton('Project Alpha');

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /\+ add media/i })).toBeInTheDocument();
    });

    await act(async () => {
      await userEvent.click(screen.getByRole('button', { name: /\+ add media/i }));
    });

    await waitFor(() => {
      expect(screen.getByRole('region', { name: /media item form/i })).toBeInTheDocument();
    });

    // Fill in the src field
    const srcInput = document.querySelector('input[name="src"]');
    await act(async () => {
      await userEvent.type(srcInput, '/assets/uploads/new.jpg');
    });

    // Fill in alt text
    const altInput = document.querySelector('input[name="alt"]');
    await act(async () => {
      await userEvent.type(altInput, 'New image');
    });

    // Submit
    const submitBtn = screen.getByRole('button', { name: /^add media$/i });
    await act(async () => {
      await userEvent.click(submitBtn);
    });

    await waitFor(() => {
      expect(projectsMediaApi.create).toHaveBeenCalledWith(1, expect.objectContaining({
        type: 'image',
        src: '/assets/uploads/new.jpg',
        alt: 'New image',
      }));
    });
  });

  // Task 8.2: Adding a media item shows success notification
  it('should show success notification after adding a media item', async () => {
    const newItem = { id: 20, project_id: 1, type: 'image', src: '/assets/uploads/new.jpg', alt: '', sort_order: 0 };
    projectsMediaApi.list.mockResolvedValue([]);
    projectsMediaApi.create.mockResolvedValue(newItem);

    await renderProjectsPage();
    await clickMediaButton('Project Alpha');

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /\+ add media/i })).toBeInTheDocument();
    });

    await act(async () => {
      await userEvent.click(screen.getByRole('button', { name: /\+ add media/i }));
    });

    await waitFor(() => {
      expect(screen.getByRole('region', { name: /media item form/i })).toBeInTheDocument();
    });

    const srcInput = document.querySelector('input[name="src"]');
    await act(async () => {
      await userEvent.type(srcInput, '/assets/uploads/new.jpg');
    });

    const submitBtn = screen.getByRole('button', { name: /^add media$/i });
    await act(async () => {
      await userEvent.click(submitBtn);
    });

    await waitFor(() => {
      expect(mockShowSuccess).toHaveBeenCalledWith('Media item created successfully.');
    });
  });

  // Task 8.2: Editing a media item calls projectsMediaApi.update
  it('should call projectsMediaApi.update when editing a media item (Bug 2.23)', async () => {
    const updatedItem = { ...MOCK_MEDIA_ITEMS[0], alt: 'Updated alt text' };
    projectsMediaApi.list.mockResolvedValue(MOCK_MEDIA_ITEMS);
    projectsMediaApi.update.mockResolvedValue(updatedItem);

    await renderProjectsPage();
    await clickMediaButton('Project Alpha');

    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /edit media item/i })).toHaveLength(2);
    });

    // Click edit on first media item
    const editBtns = screen.getAllByRole('button', { name: /edit media item/i });
    await act(async () => {
      await userEvent.click(editBtns[0]);
    });

    await waitFor(() => {
      expect(screen.getByRole('region', { name: /media item form/i })).toBeInTheDocument();
    });

    // Update alt text
    const altInput = document.querySelector('input[name="alt"]');
    await act(async () => {
      await userEvent.clear(altInput);
      await userEvent.type(altInput, 'Updated alt text');
    });

    const submitBtn = screen.getByRole('button', { name: /update media/i });
    await act(async () => {
      await userEvent.click(submitBtn);
    });

    await waitFor(() => {
      expect(projectsMediaApi.update).toHaveBeenCalledWith(
        1,
        MOCK_MEDIA_ITEMS[0].id,
        expect.objectContaining({ alt: 'Updated alt text' })
      );
    });
  });

  // Task 8.2: Deleting a media item calls projectsMediaApi.delete
  it('should call projectsMediaApi.delete when deleting a media item (Bug 2.23)', async () => {
    projectsMediaApi.list.mockResolvedValue(MOCK_MEDIA_ITEMS);
    projectsMediaApi.delete.mockResolvedValue(null);

    await renderProjectsPage();
    await clickMediaButton('Project Alpha');

    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /delete media item/i })).toHaveLength(2);
    });

    // Click delete on first media item
    const deleteBtns = screen.getAllByRole('button', { name: /delete media item/i });
    await act(async () => {
      await userEvent.click(deleteBtns[0]);
    });

    // Confirm dialog should appear
    await waitFor(() => {
      expect(screen.getByTestId('confirm-dialog')).toBeInTheDocument();
    });

    // Confirm deletion
    await act(async () => {
      await userEvent.click(screen.getByTestId('confirm-btn'));
    });

    await waitFor(() => {
      expect(projectsMediaApi.delete).toHaveBeenCalledWith(1, MOCK_MEDIA_ITEMS[0].id);
    });
  });

  // Task 8.2: Deleting a media item shows success notification
  it('should show success notification after deleting a media item', async () => {
    projectsMediaApi.list.mockResolvedValue(MOCK_MEDIA_ITEMS);
    projectsMediaApi.delete.mockResolvedValue(null);

    await renderProjectsPage();
    await clickMediaButton('Project Alpha');

    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /delete media item/i })).toHaveLength(2);
    });

    const deleteBtns = screen.getAllByRole('button', { name: /delete media item/i });
    await act(async () => {
      await userEvent.click(deleteBtns[0]);
    });

    await waitFor(() => {
      expect(screen.getByTestId('confirm-dialog')).toBeInTheDocument();
    });

    await act(async () => {
      await userEvent.click(screen.getByTestId('confirm-btn'));
    });

    await waitFor(() => {
      expect(mockShowSuccess).toHaveBeenCalledWith('Media item deleted.');
    });
  });

  // Task 8.3: Media form validates src field is required
  it('should show validation error when src is empty on media form submit', async () => {
    projectsMediaApi.list.mockResolvedValue([]);

    await renderProjectsPage();
    await clickMediaButton('Project Alpha');

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /\+ add media/i })).toBeInTheDocument();
    });

    await act(async () => {
      await userEvent.click(screen.getByRole('button', { name: /\+ add media/i }));
    });

    await waitFor(() => {
      expect(screen.getByRole('region', { name: /media item form/i })).toBeInTheDocument();
    });

    // Submit without filling src
    const submitBtn = screen.getByRole('button', { name: /^add media$/i });
    await act(async () => {
      await userEvent.click(submitBtn);
    });

    await waitFor(() => {
      expect(screen.getByText('Source URL is required.')).toBeInTheDocument();
    });

    // API should not be called
    expect(projectsMediaApi.create).not.toHaveBeenCalled();
  });

  // Task 8.3: Media form has file upload support
  it('should render a file picker in the media form for file upload', async () => {
    projectsMediaApi.list.mockResolvedValue([]);

    await renderProjectsPage();
    await clickMediaButton('Project Alpha');

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /\+ add media/i })).toBeInTheDocument();
    });

    await act(async () => {
      await userEvent.click(screen.getByRole('button', { name: /\+ add media/i }));
    });

    await waitFor(() => {
      expect(screen.getByRole('region', { name: /media item form/i })).toBeInTheDocument();
    });

    const fileInput = screen.getByLabelText(/upload media file/i);
    expect(fileInput).toBeInTheDocument();
    expect(fileInput).toHaveAttribute('type', 'file');
  });

  // Task 8.3: File upload populates src field in media form
  it('should populate src field with upload URL when a file is uploaded in media form', async () => {
    const uploadedUrl = '/assets/uploads/media-image.jpg';
    uploadApi.upload.mockResolvedValue({ url: uploadedUrl });
    projectsMediaApi.list.mockResolvedValue([]);

    await renderProjectsPage();
    await clickMediaButton('Project Alpha');

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /\+ add media/i })).toBeInTheDocument();
    });

    await act(async () => {
      await userEvent.click(screen.getByRole('button', { name: /\+ add media/i }));
    });

    await waitFor(() => {
      expect(screen.getByRole('region', { name: /media item form/i })).toBeInTheDocument();
    });

    const fileInput = screen.getByLabelText(/upload media file/i);
    const srcInput = document.querySelector('input[name="src"]');
    const mockFile = createMockFile('media-image.jpg', 'image/jpeg');

    await act(async () => {
      await userEvent.upload(fileInput, mockFile);
    });

    await waitFor(() => {
      expect(srcInput.value).toBe(uploadedUrl);
    });
  });

  // Task 8.3: Media type selector has image and video options
  it('should have type selector with image and video options in media form', async () => {
    projectsMediaApi.list.mockResolvedValue([]);

    await renderProjectsPage();
    await clickMediaButton('Project Alpha');

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /\+ add media/i })).toBeInTheDocument();
    });

    await act(async () => {
      await userEvent.click(screen.getByRole('button', { name: /\+ add media/i }));
    });

    await waitFor(() => {
      expect(screen.getByRole('region', { name: /media item form/i })).toBeInTheDocument();
    });

    const typeSelect = document.querySelector('select[name="type"]');
    expect(typeSelect).toBeInTheDocument();

    const options = Array.from(typeSelect.options).map(o => o.value);
    expect(options).toContain('image');
    expect(options).toContain('video');
  });

  // Task 8.3: Cancelling delete does not call API
  it('should not delete media item when cancel is clicked in confirm dialog', async () => {
    projectsMediaApi.list.mockResolvedValue(MOCK_MEDIA_ITEMS);

    await renderProjectsPage();
    await clickMediaButton('Project Alpha');

    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /delete media item/i })).toHaveLength(2);
    });

    const deleteBtns = screen.getAllByRole('button', { name: /delete media item/i });
    await act(async () => {
      await userEvent.click(deleteBtns[0]);
    });

    await waitFor(() => {
      expect(screen.getByTestId('confirm-dialog')).toBeInTheDocument();
    });

    // Cancel
    await act(async () => {
      await userEvent.click(screen.getByTestId('cancel-btn'));
    });

    expect(projectsMediaApi.delete).not.toHaveBeenCalled();
  });

  // Task 8.3: Switching between projects loads correct media
  it('should load media for the newly selected project when switching projects', async () => {
    const betaMedia = [
      { id: 30, project_id: 2, type: 'image', src: '/assets/uploads/beta.jpg', alt: 'Beta', sort_order: 0 },
    ];
    projectsMediaApi.list
      .mockResolvedValueOnce(MOCK_MEDIA_ITEMS) // first call for Alpha
      .mockResolvedValueOnce(betaMedia);       // second call for Beta

    await renderProjectsPage();

    // Select Alpha
    await clickMediaButton('Project Alpha');
    await waitFor(() => {
      expect(projectsMediaApi.list).toHaveBeenCalledWith(1);
    });

    // Switch to Beta
    await clickMediaButton('Project Beta');
    await waitFor(() => {
      expect(projectsMediaApi.list).toHaveBeenCalledWith(2);
    });
  });

  // Task 8.3: API error on media load shows error notification
  it('should show error notification when media items fail to load', async () => {
    projectsMediaApi.list.mockRejectedValue(new Error('Network error'));

    await renderProjectsPage();
    await clickMediaButton('Project Alpha');

    await waitFor(() => {
      expect(mockShowError).toHaveBeenCalledWith('Network error');
    });
  });

  // Task 8.3: API error on media create shows error notification
  it('should show error notification when media item creation fails', async () => {
    projectsMediaApi.list.mockResolvedValue([]);
    projectsMediaApi.create.mockRejectedValue(new Error('Failed to create media'));

    await renderProjectsPage();
    await clickMediaButton('Project Alpha');

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /\+ add media/i })).toBeInTheDocument();
    });

    await act(async () => {
      await userEvent.click(screen.getByRole('button', { name: /\+ add media/i }));
    });

    await waitFor(() => {
      expect(screen.getByRole('region', { name: /media item form/i })).toBeInTheDocument();
    });

    const srcInput = document.querySelector('input[name="src"]');
    await act(async () => {
      await userEvent.type(srcInput, '/assets/uploads/test.jpg');
    });

    const submitBtn = screen.getByRole('button', { name: /^add media$/i });
    await act(async () => {
      await userEvent.click(submitBtn);
    });

    await waitFor(() => {
      expect(mockShowError).toHaveBeenCalledWith('Failed to create media');
    });
  });
});

// ── Property-Based Tests ──────────────────────────────────────────────────────

describe('ProjectsPage Media Management Panel (Property Tests)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    projectsMediaApi.list.mockResolvedValue([]);
  });

  afterEach(() => {
    cleanup();
  });

  // Property: Any valid src URL can be submitted as a media item
  // Validates: Bug 2.23 - media items support arbitrary valid URLs
  test.prop([
    fc.webUrl({ validSchemes: ['http', 'https'] }),
  ], { numRuns: 8 })(
    'any valid URL can be submitted as a media item src',
    async (srcUrl) => {
      vi.clearAllMocks();
      cleanup();

      const newItem = { id: 99, project_id: 1, type: 'image', src: srcUrl, alt: '', sort_order: 0 };
      projectsApi.list.mockResolvedValue(MOCK_PROJECTS);
      projectsMediaApi.list.mockResolvedValue([]);
      projectsMediaApi.create.mockResolvedValue(newItem);

      await act(async () => {
        render(React.createElement(ProjectsPage));
      });
      await waitFor(() => {
        expect(screen.queryByTestId('loading-spinner')).toBeNull();
      }, { timeout: 5000 });

      await clickMediaButton('Project Alpha');

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /\+ add media/i })).toBeInTheDocument();
      });

      await act(async () => {
        await userEvent.click(screen.getByRole('button', { name: /\+ add media/i }));
      });

      await waitFor(() => {
        expect(screen.getByRole('region', { name: /media item form/i })).toBeInTheDocument();
      });

      const srcInput = document.querySelector('input[name="src"]');
      await act(async () => {
        await userEvent.type(srcInput, srcUrl);
      });

      const submitBtn = screen.getByRole('button', { name: /^add media$/i });
      await act(async () => {
        await userEvent.click(submitBtn);
      });

      await waitFor(() => {
        expect(projectsMediaApi.create).toHaveBeenCalledWith(
          1,
          expect.objectContaining({ src: srcUrl })
        );
      });

      cleanup();
    },
    30000
  );

  // Property: Media items are always associated with the correct project
  // Validates: Bug 2.23 - media CRUD uses correct project ID
  test.prop([
    fc.integer({ min: 0, max: 1 }), // index into MOCK_PROJECTS
  ], { numRuns: 8 })(
    'media API calls always use the correct project ID',
    async (projectIndex) => {
      vi.clearAllMocks();
      cleanup();

      const project = MOCK_PROJECTS[projectIndex];
      projectsApi.list.mockResolvedValue(MOCK_PROJECTS);
      projectsMediaApi.list.mockResolvedValue([]);

      await act(async () => {
        render(React.createElement(ProjectsPage));
      });
      await waitFor(() => {
        expect(screen.queryByTestId('loading-spinner')).toBeNull();
      }, { timeout: 5000 });

      await clickMediaButton(project.title);

      await waitFor(() => {
        expect(projectsMediaApi.list).toHaveBeenCalledWith(project.id);
      });

      cleanup();
    },
    30000
  );
});
