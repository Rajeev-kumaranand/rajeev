import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ConnectModal from '../components/ui/ConnectModal/ConnectModal';
import ContactPage from '../admin/pages/ContactPage';
import apiClient from '../api/client';
import { contactApi } from '../admin/services/api';

// Mock the API client and services
vi.mock('../api/client', () => ({
  default: {
    post: vi.fn(),
  },
}));

vi.mock('../admin/services/api', () => ({
  contactApi: {
    list: vi.fn(),
    delete: vi.fn(),
  },
}));

// Mock framer-motion to avoid animation issues in tests
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, onClick, ...props }) => <div onClick={onClick} {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }) => <>{children}</>,
}));

describe('Contact Form Integration - Form Submission to Admin Panel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('submits form data via POST /api/contact and message appears in admin panel', async () => {
    const user = userEvent.setup();
    
    // Step 1: Mock successful form submission
    const submittedMessage = {
      id: 1,
      name: 'John Doe',
      email: 'john@example.com',
      message: 'I would like to discuss a project opportunity.',
      created_at: new Date().toISOString(),
    };

    apiClient.post.mockResolvedValueOnce({ 
      data: { message: 'Message sent successfully' } 
    });

    // Render the ConnectModal
    const { unmount: unmountModal } = render(
      <ConnectModal isOpen={true} onClose={() => {}} />
    );

    // Step 2: Fill in and submit the form
    await user.type(screen.getByLabelText(/name/i), submittedMessage.name);
    await user.type(screen.getByLabelText(/email/i), submittedMessage.email);
    await user.type(screen.getByLabelText(/message/i), submittedMessage.message);

    await user.click(screen.getByRole('button', { name: /send message/i }));

    // Step 3: Verify API was called with correct data
    await waitFor(() => {
      expect(apiClient.post).toHaveBeenCalledWith('/contact', {
        name: submittedMessage.name,
        email: submittedMessage.email,
        message: submittedMessage.message,
      });
    });

    // Step 4: Verify success message appears
    await waitFor(() => {
      expect(screen.getByText(/thank you for reaching out/i)).toBeInTheDocument();
    });

    // Clean up modal
    unmountModal();

    // Step 5: Mock admin panel API to return the submitted message
    contactApi.list.mockResolvedValueOnce([submittedMessage]);

    // Step 6: Render the admin ContactPage
    render(<ContactPage />);

    // Step 7: Verify the message appears in the admin panel
    await waitFor(() => {
      expect(screen.getByText(submittedMessage.name)).toBeInTheDocument();
      expect(screen.getByText(submittedMessage.email)).toBeInTheDocument();
      expect(screen.getByText(submittedMessage.message)).toBeInTheDocument();
    });

    // Verify the API was called to fetch messages
    expect(contactApi.list).toHaveBeenCalled();
  });

  it('verifies messages are ordered newest first in admin panel', async () => {
    // Create messages with different timestamps
    const now = new Date();
    const messages = [
      {
        id: 1,
        name: 'Alice',
        email: 'alice@example.com',
        message: 'First message',
        created_at: new Date(now.getTime() - 3600000).toISOString(), // 1 hour ago
      },
      {
        id: 2,
        name: 'Bob',
        email: 'bob@example.com',
        message: 'Second message',
        created_at: new Date(now.getTime() - 1800000).toISOString(), // 30 minutes ago
      },
      {
        id: 3,
        name: 'Charlie',
        email: 'charlie@example.com',
        message: 'Third message',
        created_at: now.toISOString(), // Just now
      },
    ];

    // Mock API to return messages in random order
    contactApi.list.mockResolvedValueOnce([messages[0], messages[2], messages[1]]);

    render(<ContactPage />);

    // Wait for messages to load
    await waitFor(() => {
      expect(screen.getByText('Charlie')).toBeInTheDocument();
    });

    // Get all list items
    const listItems = screen.getAllByRole('listitem');

    // Verify order: newest first (Charlie, Bob, Alice)
    expect(within(listItems[0]).getByText('Charlie')).toBeInTheDocument();
    expect(within(listItems[1]).getByText('Bob')).toBeInTheDocument();
    expect(within(listItems[2]).getByText('Alice')).toBeInTheDocument();
  });

  it('verifies form validation prevents submission with empty fields', async () => {
    const user = userEvent.setup();

    render(<ConnectModal isOpen={true} onClose={() => {}} />);

    // Try to submit empty form
    await user.click(screen.getByRole('button', { name: /send message/i }));

    // Verify validation errors appear
    await waitFor(() => {
      expect(screen.getByText(/name is required/i)).toBeInTheDocument();
      expect(screen.getByText(/email is required/i)).toBeInTheDocument();
      expect(screen.getByText(/message is required/i)).toBeInTheDocument();
    });

    // Verify API was NOT called
    expect(apiClient.post).not.toHaveBeenCalled();
  });

  it('verifies form validation prevents submission with invalid email', async () => {
    const user = userEvent.setup();

    render(<ConnectModal isOpen={true} onClose={() => {}} />);

    // Fill form with invalid email
    await user.type(screen.getByLabelText(/name/i), 'Test User');
    await user.type(screen.getByLabelText(/email/i), 'invalid-email');
    await user.type(screen.getByLabelText(/message/i), 'Test message');

    await user.click(screen.getByRole('button', { name: /send message/i }));

    // Verify email validation error appears
    await waitFor(() => {
      expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();
    });

    // Verify API was NOT called
    expect(apiClient.post).not.toHaveBeenCalled();
  });

  it('verifies message persistence - submitted message is retrievable via GET /api/contact', async () => {
    const user = userEvent.setup();
    
    const testMessage = {
      id: 42,
      name: 'Jane Smith',
      email: 'jane@example.com',
      message: 'Looking forward to connecting!',
      created_at: new Date().toISOString(),
    };

    // Step 1: Mock successful form submission
    apiClient.post.mockResolvedValueOnce({ 
      data: { message: 'Message sent successfully' } 
    });

    // Render and submit form
    const { unmount } = render(<ConnectModal isOpen={true} onClose={() => {}} />);

    await user.type(screen.getByLabelText(/name/i), testMessage.name);
    await user.type(screen.getByLabelText(/email/i), testMessage.email);
    await user.type(screen.getByLabelText(/message/i), testMessage.message);

    await user.click(screen.getByRole('button', { name: /send message/i }));

    await waitFor(() => {
      expect(apiClient.post).toHaveBeenCalledWith('/contact', {
        name: testMessage.name,
        email: testMessage.email,
        message: testMessage.message,
      });
    });

    unmount();

    // Step 2: Mock GET /api/contact to return the persisted message
    contactApi.list.mockResolvedValueOnce([testMessage]);

    // Step 3: Render admin panel and verify message is visible
    render(<ContactPage />);

    await waitFor(() => {
      expect(screen.getByText(testMessage.name)).toBeInTheDocument();
      expect(screen.getByText(testMessage.email)).toBeInTheDocument();
      expect(screen.getByText(testMessage.message)).toBeInTheDocument();
    });

    // Verify GET endpoint was called
    expect(contactApi.list).toHaveBeenCalled();
  });

  it('verifies complete flow: public form → database persistence → admin visibility', async () => {
    const user = userEvent.setup();
    
    // Simulate a complete user journey
    const userSubmission = {
      name: 'David Chen',
      email: 'david@example.com',
      message: 'I am interested in collaborating on a web development project.',
    };

    const persistedMessage = {
      id: 100,
      ...userSubmission,
      created_at: new Date().toISOString(),
    };

    // Step 1: User submits form on public site
    apiClient.post.mockResolvedValueOnce({ 
      data: { message: 'Success' } 
    });

    const { unmount: unmountModal } = render(
      <ConnectModal isOpen={true} onClose={() => {}} />
    );

    await user.type(screen.getByLabelText(/name/i), userSubmission.name);
    await user.type(screen.getByLabelText(/email/i), userSubmission.email);
    await user.type(screen.getByLabelText(/message/i), userSubmission.message);

    await user.click(screen.getByRole('button', { name: /send message/i }));

    // Step 2: Verify submission was sent to backend
    await waitFor(() => {
      expect(apiClient.post).toHaveBeenCalledWith('/contact', userSubmission);
    });

    // Step 3: Verify success feedback to user
    await waitFor(() => {
      expect(screen.getByText(/thank you for reaching out/i)).toBeInTheDocument();
    });

    unmountModal();

    // Step 4: Admin checks messages (simulating database persistence)
    contactApi.list.mockResolvedValueOnce([persistedMessage]);

    render(<ContactPage />);

    // Step 5: Verify message is visible in admin panel
    await waitFor(() => {
      expect(screen.getByText(persistedMessage.name)).toBeInTheDocument();
      expect(screen.getByText(persistedMessage.email)).toBeInTheDocument();
      expect(screen.getByText(persistedMessage.message)).toBeInTheDocument();
    });

    // Verify the complete flow succeeded
    expect(apiClient.post).toHaveBeenCalledTimes(1);
    expect(contactApi.list).toHaveBeenCalledTimes(1);
  });
});
