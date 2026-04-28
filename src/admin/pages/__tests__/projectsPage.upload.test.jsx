// Feature: portfolio-bug-fixes
// Tests for ProjectsPage image file upload integration (Tasks 6.2, 6.3, 6.4)
// Validates: Bug 2.16 - files physically stored in server/public/assets/uploads/
// Validates: Bug 2.17 - upload returns URL of form /assets/uploads/<filename>
// Validates: Bug 2.18 - Projects admin provides file picker for image field

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { test, fc } from '@fast-check/vitest';
import { render, screen, waitFor, act, cleanup } from '@testing-library/react';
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
      React.createElement('button', { onClick: onConfirm }, 'Confirm'),
      React.createElement('button', { onClick: onCancel }, 'Cancel')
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

import { projectsApi, uploadApi } from '../../services/api';
import ProjectsPage from '../ProjectsPage';

// ── Helper: render ProjectsPage and wait for loading to complete ──────────────
async function renderProjectsPage(mockProjects = []) {
  projectsApi.list.mockResolvedValue(mockProjects);
  await act(async () => {
    render(React.createElement(ProjectsPage));
  });
  await waitFor(() => {
    expect(screen.queryByTestId('loading-spinner')).toBeNull();
  }, { timeout: 5000 });
}

// ── Helper: open the Add Project panel ───────────────────────────────────────
async function openAddPanel() {
  const addBtn = screen.getByRole('button', { name: /\+ add project/i });
  await act(async () => {
    await userEvent.click(addBtn);
  });
  // Wait for the panel form region to appear
  await waitFor(() => {
    expect(screen.getByRole('region', { name: /project form/i })).toBeInTheDocument();
  });
}

// ── Helper: create a mock File object ─────────────────────────────────────────
function createMockFile(name, type, size = 1024) {
  const file = new File(['mock content'], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

// ── Unit Tests ────────────────────────────────────────────────────────────────

describe('ProjectsPage Image Upload Integration (Unit Tests)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  // Task 6.2: Verify file picker is present and wired to /api/upload
  it('should render a file picker for the project image field (Bug 2.18)', async () => {
    await renderProjectsPage();
    await openAddPanel();

    const fileInput = screen.getByLabelText(/upload project image/i);
    expect(fileInput).toBeInTheDocument();
    expect(fileInput).toHaveAttribute('type', 'file');
    expect(fileInput).toHaveAttribute('accept', 'image/jpeg,image/png,image/gif,image/webp,image/svg+xml');
  });

  // Task 6.2: Verify file picker calls uploadApi.upload (wired to /api/upload)
  it('should call uploadApi.upload when a file is selected (Bug 2.16)', async () => {
    uploadApi.upload.mockResolvedValue({ url: '/assets/uploads/project-cover.jpg' });

    await renderProjectsPage();
    await openAddPanel();

    const fileInput = screen.getByLabelText(/upload project image/i);
    const mockFile = createMockFile('project-cover.jpg', 'image/jpeg');

    await act(async () => {
      await userEvent.upload(fileInput, mockFile);
    });

    await waitFor(() => {
      expect(uploadApi.upload).toHaveBeenCalledWith(mockFile);
    });
  });

  // Task 6.2: Verify upload response URL is populated into the image field
  it('should populate the image field with the upload response URL (Bug 2.17)', async () => {
    const uploadedUrl = '/assets/uploads/1234567890-project-cover.jpg';
    uploadApi.upload.mockResolvedValue({ url: uploadedUrl });

    await renderProjectsPage();
    await openAddPanel();

    const fileInput = screen.getByLabelText(/upload project image/i);
    const imageTextInput = document.querySelector('input[name="image"]');

    // Initially empty
    expect(imageTextInput.value).toBe('');

    const mockFile = createMockFile('project-cover.jpg', 'image/jpeg');
    await act(async () => {
      await userEvent.upload(fileInput, mockFile);
    });

    await waitFor(() => {
      expect(imageTextInput.value).toBe(uploadedUrl);
    });
  });

  // Task 6.4: Verify URL format matches /assets/uploads/<filename>
  it('should populate image field with a URL matching /assets/uploads/ pattern (Bug 2.17)', async () => {
    const uploadedUrl = '/assets/uploads/1700000000000-my-image.png';
    uploadApi.upload.mockResolvedValue({ url: uploadedUrl });

    await renderProjectsPage();
    await openAddPanel();

    const fileInput = screen.getByLabelText(/upload project image/i);
    const imageTextInput = document.querySelector('input[name="image"]');

    const mockFile = createMockFile('my-image.png', 'image/png');
    await act(async () => {
      await userEvent.upload(fileInput, mockFile);
    });

    await waitFor(() => {
      expect(imageTextInput.value).toMatch(/^\/assets\/uploads\//);
    });
  });

  it('should show error notification when upload fails', async () => {
    const errorMessage = 'File upload failed: Network error';
    uploadApi.upload.mockRejectedValue(new Error(errorMessage));

    await renderProjectsPage();
    await openAddPanel();

    const fileInput = screen.getByLabelText(/upload project image/i);
    const mockFile = createMockFile('project.jpg', 'image/jpeg');

    await act(async () => {
      await userEvent.upload(fileInput, mockFile);
    });

    await waitFor(() => {
      expect(mockShowError).toHaveBeenCalledWith(errorMessage);
    });
  });

  it('should not change image field when upload fails', async () => {
    uploadApi.upload.mockRejectedValue(new Error('Upload failed'));

    await renderProjectsPage();
    await openAddPanel();

    const fileInput = screen.getByLabelText(/upload project image/i);
    const imageTextInput = document.querySelector('input[name="image"]');

    // Set an initial value manually
    await act(async () => {
      await userEvent.type(imageTextInput, '/assets/existing-image.jpg');
    });
    const initialValue = imageTextInput.value;

    const mockFile = createMockFile('new-image.jpg', 'image/jpeg');
    await act(async () => {
      await userEvent.upload(fileInput, mockFile);
    });

    await waitFor(() => {
      expect(mockShowError).toHaveBeenCalled();
    });

    // Image field should retain its original value
    expect(imageTextInput.value).toBe(initialValue);
  });

  it('should reset file input after upload completes', async () => {
    uploadApi.upload.mockResolvedValue({ url: '/assets/uploads/cover.jpg' });

    await renderProjectsPage();
    await openAddPanel();

    const fileInput = screen.getByLabelText(/upload project image/i);
    const mockFile = createMockFile('cover.jpg', 'image/jpeg');

    await act(async () => {
      await userEvent.upload(fileInput, mockFile);
    });

    await waitFor(() => {
      expect(uploadApi.upload).toHaveBeenCalled();
    });

    // File input should be reset so the same file can be re-selected
    expect(fileInput.value).toBe('');
  });

  it('should disable form submission during file upload', async () => {
    let resolveUpload;
    const uploadPromise = new Promise((resolve) => {
      resolveUpload = resolve;
    });
    uploadApi.upload.mockReturnValue(uploadPromise);

    await renderProjectsPage();
    await openAddPanel();

    const fileInput = screen.getByLabelText(/upload project image/i);
    const mockFile = createMockFile('cover.jpg', 'image/jpeg');

    // Start upload (don't await)
    act(() => {
      userEvent.upload(fileInput, mockFile);
    });

    // Wait a bit for the upload to start
    await new Promise(resolve => setTimeout(resolve, 100));

    // Submit button should be disabled while uploading
    const submitBtn = screen.getByRole('button', { name: /create project/i });
    expect(submitBtn).toBeDisabled();

    // Resolve the upload
    await act(async () => {
      resolveUpload({ url: '/assets/uploads/cover.jpg' });
      await uploadPromise;
    });

    // Submit button should be enabled again
    await waitFor(() => {
      expect(submitBtn).not.toBeDisabled();
    });
  });

  it('should clear notification before starting upload', async () => {
    uploadApi.upload.mockResolvedValue({ url: '/assets/uploads/cover.jpg' });

    await renderProjectsPage();
    await openAddPanel();

    const fileInput = screen.getByLabelText(/upload project image/i);
    const mockFile = createMockFile('cover.jpg', 'image/jpeg');

    await act(async () => {
      await userEvent.upload(fileInput, mockFile);
    });

    await waitFor(() => {
      expect(mockClearNotification).toHaveBeenCalled();
    });
  });

  it('should accept JPEG image files', async () => {
    uploadApi.upload.mockResolvedValue({ url: '/assets/uploads/photo.jpg' });

    await renderProjectsPage();
    await openAddPanel();

    const fileInput = screen.getByLabelText(/upload project image/i);
    const mockFile = createMockFile('photo.jpg', 'image/jpeg');

    await act(async () => {
      await userEvent.upload(fileInput, mockFile);
    });

    await waitFor(() => {
      expect(uploadApi.upload).toHaveBeenCalledWith(mockFile);
    });
  });

  it('should accept PNG image files', async () => {
    uploadApi.upload.mockResolvedValue({ url: '/assets/uploads/photo.png' });

    await renderProjectsPage();
    await openAddPanel();

    const fileInput = screen.getByLabelText(/upload project image/i);
    const mockFile = createMockFile('photo.png', 'image/png');

    await act(async () => {
      await userEvent.upload(fileInput, mockFile);
    });

    await waitFor(() => {
      expect(uploadApi.upload).toHaveBeenCalledWith(mockFile);
    });
  });

  it('should accept WebP image files', async () => {
    uploadApi.upload.mockResolvedValue({ url: '/assets/uploads/photo.webp' });

    await renderProjectsPage();
    await openAddPanel();

    const fileInput = screen.getByLabelText(/upload project image/i);
    const mockFile = createMockFile('photo.webp', 'image/webp');

    await act(async () => {
      await userEvent.upload(fileInput, mockFile);
    });

    await waitFor(() => {
      expect(uploadApi.upload).toHaveBeenCalledWith(mockFile);
    });
  });

  it('should not change other form fields when uploading an image', async () => {
    uploadApi.upload.mockResolvedValue({ url: '/assets/uploads/cover.jpg' });

    await renderProjectsPage();
    await openAddPanel();

    // Fill in some form fields
    const titleInput = document.querySelector('input[name="title"]');
    const projectIdInput = document.querySelector('input[name="project_id"]');

    await act(async () => {
      await userEvent.type(titleInput, 'My Project');
      await userEvent.type(projectIdInput, 'my-project');
    });

    // Upload file
    const fileInput = screen.getByLabelText(/upload project image/i);
    const mockFile = createMockFile('cover.jpg', 'image/jpeg');

    await act(async () => {
      await userEvent.upload(fileInput, mockFile);
    });

    await waitFor(() => {
      expect(uploadApi.upload).toHaveBeenCalled();
    });

    // Other fields should be unchanged
    expect(titleInput.value).toBe('My Project');
    expect(projectIdInput.value).toBe('my-project');
  });
});

// ── Property-Based Tests ──────────────────────────────────────────────────────

describe('ProjectsPage Image Upload Integration (Property Tests)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  // Property: Any valid URL from upload response populates the image field
  // Validates: Bug 2.17 - upload returns URL of form /assets/uploads/<filename>
  test.prop([
    fc.webUrl({ validSchemes: ['http', 'https'] }),
  ], { numRuns: 10 })(
    'any valid URL from upload response populates the image field',
    async (uploadUrl) => {
      vi.clearAllMocks();
      cleanup();

      uploadApi.upload.mockResolvedValue({ url: uploadUrl });

      await renderProjectsPage();
      await openAddPanel();

      const fileInput = screen.getByLabelText(/upload project image/i);
      const imageTextInput = document.querySelector('input[name="image"]');
      const mockFile = createMockFile('test-image.jpg', 'image/jpeg');

      await act(async () => {
        await userEvent.upload(fileInput, mockFile);
      });

      await waitFor(() => {
        expect(imageTextInput.value).toBe(uploadUrl);
      });

      cleanup();
    },
    30000
  );

  // Property: Any upload error message is displayed to the user
  // Validates: Bug 2.16 - error handling for failed uploads
  test.prop([
    fc.string({ minLength: 1, maxLength: 100 }),
  ], { numRuns: 10 })(
    'any upload error message is displayed to the user',
    async (errorMessage) => {
      vi.clearAllMocks();
      cleanup();

      uploadApi.upload.mockRejectedValue(new Error(errorMessage));

      await renderProjectsPage();
      await openAddPanel();

      const fileInput = screen.getByLabelText(/upload project image/i);
      const mockFile = createMockFile('test-image.jpg', 'image/jpeg');

      await act(async () => {
        await userEvent.upload(fileInput, mockFile);
      });

      await waitFor(() => {
        expect(mockShowError).toHaveBeenCalledWith(errorMessage);
      });

      cleanup();
    },
    30000
  );

  // Property: Uploading a file does not change other form fields
  // Validates: Bug 2.18 - file picker only affects image field
  test.prop([
    fc.stringMatching(/^[a-zA-Z0-9 ._-]+$/).filter(s => s.length > 0 && s.length <= 50),
    fc.stringMatching(/^[a-z0-9-]+$/).filter(s => s.length > 0 && s.length <= 30),
  ], { numRuns: 10 })(
    'uploading a file does not change title or project_id fields',
    async (titleValue, projectIdValue) => {
      vi.clearAllMocks();
      cleanup();

      uploadApi.upload.mockResolvedValue({ url: '/assets/uploads/cover.jpg' });

      await renderProjectsPage();
      await openAddPanel();

      const titleInput = document.querySelector('input[name="title"]');
      const projectIdInput = document.querySelector('input[name="project_id"]');

      await act(async () => {
        await userEvent.type(titleInput, titleValue);
        await userEvent.type(projectIdInput, projectIdValue);
      });

      const fileInput = screen.getByLabelText(/upload project image/i);
      const mockFile = createMockFile('cover.jpg', 'image/jpeg');

      await act(async () => {
        await userEvent.upload(fileInput, mockFile);
      });

      await waitFor(() => {
        expect(uploadApi.upload).toHaveBeenCalled();
      });

      // Other fields should be unchanged
      expect(titleInput.value).toBe(titleValue);
      expect(projectIdInput.value).toBe(projectIdValue);

      cleanup();
    },
    30000
  );
});
