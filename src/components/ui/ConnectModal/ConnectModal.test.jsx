import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ConnectModal from './ConnectModal';
import apiClient from '../../../api/client';

// Mock the API client
vi.mock('../../../api/client', () => ({
  default: {
    post: vi.fn(),
  },
}));

// Mock framer-motion to avoid animation issues in tests
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, onClick, ...props }) => <div onClick={onClick} {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }) => <>{children}</>,
}));

describe('ConnectModal - Success/Error Handling', () => {
  const mockOnClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('displays success message and resets form after successful submission', async () => {
    const user = userEvent.setup();
    
    // Mock successful API response
    apiClient.post.mockResolvedValueOnce({ data: { message: 'Success' } });

    render(<ConnectModal isOpen={true} onClose={mockOnClose} />);

    // Fill in the form
    await user.type(screen.getByLabelText(/name/i), 'John Doe');
    await user.type(screen.getByLabelText(/email/i), 'john@example.com');
    await user.type(screen.getByLabelText(/message/i), 'Test message');

    // Submit the form
    await user.click(screen.getByRole('button', { name: /send message/i }));

    // Wait for success message to appear
    await waitFor(() => {
      expect(screen.getByText(/thank you for reaching out/i)).toBeInTheDocument();
    });

    // Verify form fields are reset
    expect(screen.getByLabelText(/name/i)).toHaveValue('');
    expect(screen.getByLabelText(/email/i)).toHaveValue('');
    expect(screen.getByLabelText(/message/i)).toHaveValue('');

    // Verify API was called with correct data
    expect(apiClient.post).toHaveBeenCalledWith('/contact', {
      name: 'John Doe',
      email: 'john@example.com',
      message: 'Test message',
    });
  });

  it('displays error message and keeps form data when submission fails', async () => {
    const user = userEvent.setup();
    
    // Mock failed API response
    apiClient.post.mockRejectedValueOnce({
      response: { data: { message: 'Server error' } },
    });

    render(<ConnectModal isOpen={true} onClose={mockOnClose} />);

    // Fill in the form
    await user.type(screen.getByLabelText(/name/i), 'Jane Doe');
    await user.type(screen.getByLabelText(/email/i), 'jane@example.com');
    await user.type(screen.getByLabelText(/message/i), 'Another test message');

    // Submit the form
    await user.click(screen.getByRole('button', { name: /send message/i }));

    // Wait for error message to appear
    await waitFor(() => {
      expect(screen.getByText(/server error/i)).toBeInTheDocument();
    });

    // Verify form fields are NOT reset (data preserved for retry)
    expect(screen.getByLabelText(/name/i)).toHaveValue('Jane Doe');
    expect(screen.getByLabelText(/email/i)).toHaveValue('jane@example.com');
    expect(screen.getByLabelText(/message/i)).toHaveValue('Another test message');

    // Verify modal is still open (onClose not called)
    expect(mockOnClose).not.toHaveBeenCalled();
  });

  it('displays generic error message when API error has no message', async () => {
    const user = userEvent.setup();
    
    // Mock failed API response without message
    apiClient.post.mockRejectedValueOnce(new Error('Network error'));

    render(<ConnectModal isOpen={true} onClose={mockOnClose} />);

    // Fill in the form
    await user.type(screen.getByLabelText(/name/i), 'Test User');
    await user.type(screen.getByLabelText(/email/i), 'test@example.com');
    await user.type(screen.getByLabelText(/message/i), 'Test');

    // Submit the form
    await user.click(screen.getByRole('button', { name: /send message/i }));

    // Wait for generic error message to appear
    await waitFor(() => {
      expect(screen.getByText(/failed to send your message/i)).toBeInTheDocument();
    });
  });

  it('disables submit button while submitting', async () => {
    const user = userEvent.setup();
    
    // Mock slow API response
    apiClient.post.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));

    render(<ConnectModal isOpen={true} onClose={mockOnClose} />);

    // Fill in the form
    await user.type(screen.getByLabelText(/name/i), 'Test User');
    await user.type(screen.getByLabelText(/email/i), 'test@example.com');
    await user.type(screen.getByLabelText(/message/i), 'Test');

    const submitButton = screen.getByRole('button', { name: /send message/i });
    
    // Submit the form
    await user.click(submitButton);

    // Button should be disabled and show "Sending..."
    expect(submitButton).toBeDisabled();
    expect(submitButton).toHaveTextContent(/sending/i);

    // Wait for submission to complete
    await waitFor(() => {
      expect(submitButton).not.toBeDisabled();
    });
  });

  it('does not submit form if validation fails', async () => {
    const user = userEvent.setup();

    render(<ConnectModal isOpen={true} onClose={mockOnClose} />);

    // Try to submit empty form
    await user.click(screen.getByRole('button', { name: /send message/i }));

    // Validation errors should appear
    expect(screen.getByText(/name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/message is required/i)).toBeInTheDocument();

    // API should not be called
    expect(apiClient.post).not.toHaveBeenCalled();
  });
});
