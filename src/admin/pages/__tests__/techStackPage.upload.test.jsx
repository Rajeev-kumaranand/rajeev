// Feature: portfolio-bug-fixes
// Tests for TechStackPage icon file upload integration (Task 4.2)
// Validates: Bug 2.7 - Tech Stack icon upload support

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { test, fc } from '@fast-check/vitest';
import { render, screen, waitFor, act, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';

// ── Mock CSS modules ──────────────────────────────────────────────────────────
vi.mock('../TechStackPage.module.css', () => ({ default: {} }));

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
  techStackApi: {
    list: vi.fn(),
    createGroup: vi.fn(),
    updateGroup: vi.fn(),
    deleteGroup: vi.fn(),
    createItem: vi.fn(),
    updateItem: vi.fn(),
    deleteItem: vi.fn(),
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

import { techStackApi, uploadApi } from '../../services/api';
import TechStackPage from '../TechStackPage';

// ── Helper: render TechStackPage and wait for loading to complete ─────────────
async function renderTechStackPage(mockGroups = []) {
  techStackApi.list.mockResolvedValue(mockGroups);
  await act(async () => {
    render(React.createElement(TechStackPage));
  });
  await waitFor(() => {
    expect(screen.queryByTestId('loading-spinner')).toBeNull();
  }, { timeout: 5000 });
}

// ── Helper: open add item panel ───────────────────────────────────────────────
async function openAddItemPanel(groupCategory) {
  const addItemBtn = screen.getByRole('button', { name: new RegExp(`Add item to group ${groupCategory}`, 'i') });
  await act(async () => {
    await userEvent.click(addItemBtn);
  });
  await waitFor(() => {
    expect(screen.getByText(new RegExp(`Add Item — ${groupCategory}`, 'i'))).toBeInTheDocument();
  });
}

// ── Helper: create a mock File object ─────────────────────────────────────────
function createMockFile(name, type, size = 1024) {
  const file = new File(['mock content'], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

// ── Unit Tests ────────────────────────────────────────────────────────────────

describe('TechStackPage Icon Upload Integration (Unit Tests)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('should call uploadApi.upload when a file is selected', async () => {
    const mockGroup = {
      id: 1,
      category: 'Frontend',
      sort_order: 1,
      items: [],
    };

    uploadApi.upload.mockResolvedValue({ url: '/assets/uploads/react-icon.svg' });

    await renderTechStackPage([mockGroup]);
    await openAddItemPanel('Frontend');

    // Find the file input
    const fileInput = screen.getByLabelText(/upload icon file/i);
    expect(fileInput).toBeInTheDocument();

    // Create and upload a mock file
    const mockFile = createMockFile('react-icon.svg', 'image/svg+xml');
    
    await act(async () => {
      await userEvent.upload(fileInput, mockFile);
    });

    // Verify uploadApi.upload was called with the file
    await waitFor(() => {
      expect(uploadApi.upload).toHaveBeenCalledWith(mockFile);
    });
  });

  it('should populate the icon field with the upload response URL', async () => {
    const mockGroup = {
      id: 1,
      category: 'Frontend',
      sort_order: 1,
      items: [],
    };

    const uploadedUrl = '/assets/uploads/react-icon.svg';
    uploadApi.upload.mockResolvedValue({ url: uploadedUrl });

    await renderTechStackPage([mockGroup]);
    await openAddItemPanel('Frontend');

    const fileInput = screen.getByLabelText(/upload icon file/i);
    const iconTextInput = document.querySelector('input[name="icon"]');

    // Initially empty
    expect(iconTextInput.value).toBe('');

    // Upload file
    const mockFile = createMockFile('react-icon.svg', 'image/svg+xml');
    await act(async () => {
      await userEvent.upload(fileInput, mockFile);
    });

    // Wait for the icon field to be populated
    await waitFor(() => {
      expect(iconTextInput.value).toBe(uploadedUrl);
    });
  });

  it('should show success notification when upload succeeds', async () => {
    const mockGroup = {
      id: 1,
      category: 'Backend',
      sort_order: 1,
      items: [],
    };

    uploadApi.upload.mockResolvedValue({ url: '/assets/uploads/nodejs-icon.png' });

    await renderTechStackPage([mockGroup]);
    await openAddItemPanel('Backend');

    const fileInput = screen.getByLabelText(/upload icon file/i);
    const mockFile = createMockFile('nodejs-icon.png', 'image/png');

    await act(async () => {
      await userEvent.upload(fileInput, mockFile);
    });

    await waitFor(() => {
      expect(mockShowSuccess).toHaveBeenCalledWith('Icon file uploaded successfully.');
    });
  });

  it('should show error notification when upload fails', async () => {
    const mockGroup = {
      id: 1,
      category: 'DevOps',
      sort_order: 1,
      items: [],
    };

    const errorMessage = 'File upload failed: Network error';
    uploadApi.upload.mockRejectedValue(new Error(errorMessage));

    await renderTechStackPage([mockGroup]);
    await openAddItemPanel('DevOps');

    const fileInput = screen.getByLabelText(/upload icon file/i);
    const mockFile = createMockFile('docker-icon.svg', 'image/svg+xml');

    await act(async () => {
      await userEvent.upload(fileInput, mockFile);
    });

    await waitFor(() => {
      expect(mockShowError).toHaveBeenCalledWith(errorMessage);
    });
  });

  it('should not populate icon field when upload fails', async () => {
    const mockGroup = {
      id: 1,
      category: 'Database',
      sort_order: 1,
      items: [],
    };

    uploadApi.upload.mockRejectedValue(new Error('Upload failed'));

    await renderTechStackPage([mockGroup]);
    await openAddItemPanel('Database');

    const fileInput = screen.getByLabelText(/upload icon file/i);
    const iconTextInput = document.querySelector('input[name="icon"]');

    // Set initial value
    await act(async () => {
      await userEvent.type(iconTextInput, 'postgres');
    });

    const initialValue = iconTextInput.value;

    // Upload file (will fail)
    const mockFile = createMockFile('postgres-icon.png', 'image/png');
    await act(async () => {
      await userEvent.upload(fileInput, mockFile);
    });

    // Wait for error
    await waitFor(() => {
      expect(mockShowError).toHaveBeenCalled();
    });

    // Icon field should retain its original value
    expect(iconTextInput.value).toBe(initialValue);
  });

  it('should accept SVG files', async () => {
    const mockGroup = {
      id: 1,
      category: 'Frontend',
      sort_order: 1,
      items: [],
    };

    uploadApi.upload.mockResolvedValue({ url: '/assets/uploads/icon.svg' });

    await renderTechStackPage([mockGroup]);
    await openAddItemPanel('Frontend');

    const fileInput = screen.getByLabelText(/upload icon file/i);
    const mockFile = createMockFile('icon.svg', 'image/svg+xml');

    await act(async () => {
      await userEvent.upload(fileInput, mockFile);
    });

    await waitFor(() => {
      expect(uploadApi.upload).toHaveBeenCalledWith(mockFile);
      expect(mockShowSuccess).toHaveBeenCalled();
    });
  });

  it('should accept PNG files', async () => {
    const mockGroup = {
      id: 1,
      category: 'Frontend',
      sort_order: 1,
      items: [],
    };

    uploadApi.upload.mockResolvedValue({ url: '/assets/uploads/icon.png' });

    await renderTechStackPage([mockGroup]);
    await openAddItemPanel('Frontend');

    const fileInput = screen.getByLabelText(/upload icon file/i);
    const mockFile = createMockFile('icon.png', 'image/png');

    await act(async () => {
      await userEvent.upload(fileInput, mockFile);
    });

    await waitFor(() => {
      expect(uploadApi.upload).toHaveBeenCalledWith(mockFile);
      expect(mockShowSuccess).toHaveBeenCalled();
    });
  });

  it('should accept JPEG files', async () => {
    const mockGroup = {
      id: 1,
      category: 'Frontend',
      sort_order: 1,
      items: [],
    };

    uploadApi.upload.mockResolvedValue({ url: '/assets/uploads/icon.jpg' });

    await renderTechStackPage([mockGroup]);
    await openAddItemPanel('Frontend');

    const fileInput = screen.getByLabelText(/upload icon file/i);
    const mockFile = createMockFile('icon.jpg', 'image/jpeg');

    await act(async () => {
      await userEvent.upload(fileInput, mockFile);
    });

    await waitFor(() => {
      expect(uploadApi.upload).toHaveBeenCalledWith(mockFile);
      expect(mockShowSuccess).toHaveBeenCalled();
    });
  });

  it('should accept WebP files', async () => {
    const mockGroup = {
      id: 1,
      category: 'Frontend',
      sort_order: 1,
      items: [],
    };

    uploadApi.upload.mockResolvedValue({ url: '/assets/uploads/icon.webp' });

    await renderTechStackPage([mockGroup]);
    await openAddItemPanel('Frontend');

    const fileInput = screen.getByLabelText(/upload icon file/i);
    const mockFile = createMockFile('icon.webp', 'image/webp');

    await act(async () => {
      await userEvent.upload(fileInput, mockFile);
    });

    await waitFor(() => {
      expect(uploadApi.upload).toHaveBeenCalledWith(mockFile);
      expect(mockShowSuccess).toHaveBeenCalled();
    });
  });

  it('should reset file input after upload completes', async () => {
    const mockGroup = {
      id: 1,
      category: 'Frontend',
      sort_order: 1,
      items: [],
    };

    uploadApi.upload.mockResolvedValue({ url: '/assets/uploads/icon.svg' });

    await renderTechStackPage([mockGroup]);
    await openAddItemPanel('Frontend');

    const fileInput = screen.getByLabelText(/upload icon file/i);
    const mockFile = createMockFile('icon.svg', 'image/svg+xml');

    await act(async () => {
      await userEvent.upload(fileInput, mockFile);
    });

    await waitFor(() => {
      expect(uploadApi.upload).toHaveBeenCalled();
    });

    // File input should be reset (value should be empty)
    expect(fileInput.value).toBe('');
  });

  it('should disable form submission during file upload', async () => {
    const mockGroup = {
      id: 1,
      category: 'Frontend',
      sort_order: 1,
      items: [],
    };

    // Create a promise that we can control
    let resolveUpload;
    const uploadPromise = new Promise((resolve) => {
      resolveUpload = resolve;
    });
    uploadApi.upload.mockReturnValue(uploadPromise);

    await renderTechStackPage([mockGroup]);
    await openAddItemPanel('Frontend');

    const fileInput = screen.getByLabelText(/upload icon file/i);
    const mockFile = createMockFile('icon.svg', 'image/svg+xml');

    // Start upload (don't await)
    act(() => {
      userEvent.upload(fileInput, mockFile);
    });

    // Wait a bit for the upload to start
    await new Promise(resolve => setTimeout(resolve, 100));

    // Check that submit button is disabled
    const submitBtn = screen.getByRole('button', { name: /create item/i });
    expect(submitBtn).toBeDisabled();

    // Resolve the upload
    await act(async () => {
      resolveUpload({ url: '/assets/uploads/icon.svg' });
      await uploadPromise;
    });

    // Submit button should be enabled again
    await waitFor(() => {
      expect(submitBtn).not.toBeDisabled();
    });
  });

  it('should clear notification before starting upload', async () => {
    const mockGroup = {
      id: 1,
      category: 'Frontend',
      sort_order: 1,
      items: [],
    };

    uploadApi.upload.mockResolvedValue({ url: '/assets/uploads/icon.svg' });

    await renderTechStackPage([mockGroup]);
    await openAddItemPanel('Frontend');

    const fileInput = screen.getByLabelText(/upload icon file/i);
    const mockFile = createMockFile('icon.svg', 'image/svg+xml');

    await act(async () => {
      await userEvent.upload(fileInput, mockFile);
    });

    await waitFor(() => {
      expect(mockClearNotification).toHaveBeenCalled();
    });
  });
});

// ── Property-Based Tests ──────────────────────────────────────────────────────

describe('TechStackPage Icon Upload Integration (Property Tests)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  // Property 1: Upload response URL always populates icon field
  test.prop([
    fc.webUrl({ validSchemes: ['http', 'https'] }),
  ], { numRuns: 10 })(
    'any valid URL from upload response populates the icon field',
    async (uploadUrl) => {
      const mockGroup = {
        id: 1,
        category: 'TestCategory',
        sort_order: 1,
        items: [],
      };

      uploadApi.upload.mockResolvedValue({ url: uploadUrl });

      await renderTechStackPage([mockGroup]);
      await openAddItemPanel('TestCategory');

      const fileInput = screen.getByLabelText(/upload icon file/i);
      const iconTextInput = document.querySelector('input[name="icon"]');
      const mockFile = createMockFile('test-icon.svg', 'image/svg+xml');

      await act(async () => {
        await userEvent.upload(fileInput, mockFile);
      });

      await waitFor(() => {
        expect(iconTextInput.value).toBe(uploadUrl);
      });
    },
    30000
  );

  // Property 2: Upload errors always show error notification
  test.prop([
    fc.string({ minLength: 1, maxLength: 100 }),
  ], { numRuns: 10 })(
    'any upload error message is displayed to the user',
    async (errorMessage) => {
      const mockGroup = {
        id: 1,
        category: 'TestCategory',
        sort_order: 1,
        items: [],
      };

      uploadApi.upload.mockRejectedValue(new Error(errorMessage));

      await renderTechStackPage([mockGroup]);
      await openAddItemPanel('TestCategory');

      const fileInput = screen.getByLabelText(/upload icon file/i);
      const mockFile = createMockFile('test-icon.png', 'image/png');

      await act(async () => {
        await userEvent.upload(fileInput, mockFile);
      });

      await waitFor(() => {
        expect(mockShowError).toHaveBeenCalledWith(errorMessage);
      });
    },
    30000
  );

  // Property 3: File upload preserves other form field values
  test.prop([
    fc.stringMatching(/^[a-zA-Z0-9 ._-]+$/).filter(s => s.length > 0 && s.length <= 50),
    fc.integer({ min: 0, max: 100 }),
  ], { numRuns: 10 })(
    'uploading a file does not change label or sort_order fields',
    async (labelValue, sortOrderValue) => {
      const mockGroup = {
        id: 1,
        category: 'TestCategory',
        sort_order: 1,
        items: [],
      };

      uploadApi.upload.mockResolvedValue({ url: '/assets/uploads/icon.svg' });

      await renderTechStackPage([mockGroup]);
      await openAddItemPanel('TestCategory');

      // Fill in label and sort_order
      const labelInput = document.querySelector('input[name="label"]');
      const sortOrderInput = document.querySelector('input[name="sort_order"]');

      await act(async () => {
        await userEvent.type(labelInput, labelValue);
        await userEvent.type(sortOrderInput, String(sortOrderValue));
      });

      // Upload file
      const fileInput = screen.getByLabelText(/upload icon file/i);
      const mockFile = createMockFile('icon.svg', 'image/svg+xml');

      await act(async () => {
        await userEvent.upload(fileInput, mockFile);
      });

      await waitFor(() => {
        expect(uploadApi.upload).toHaveBeenCalled();
      });

      // Verify other fields are unchanged
      expect(labelInput.value).toBe(labelValue);
      expect(sortOrderInput.value).toBe(String(sortOrderValue));
    },
    30000
  );
});
