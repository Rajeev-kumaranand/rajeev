import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

// Mock framer-motion to avoid animation issues in tests
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }) => <>{children}</>,
}));

// Mock react-icons/fa
vi.mock('react-icons/fa', () => ({
  FaGithub: () => <svg data-testid="fa-github" />,
}));

// Mock hooks
vi.mock('../../../hooks/useProfileData');
vi.mock('../../../hooks/useScrollTo');

import useProfileData from '../../../hooks/useProfileData';
import useScrollTo from '../../../hooks/useScrollTo';
import QuickAccessPanel from './QuickAccessPanel';

const mockProfileData = {
  resume: '/assets/resume/resume.pdf',
  github: 'https://github.com/testuser',
  email: 'test@example.com',
};

function renderPanel(profileData = mockProfileData) {
  const scrollToMock = vi.fn();
  useProfileData.mockReturnValue({ data: profileData, loading: false });
  useScrollTo.mockReturnValue(scrollToMock);
  const result = render(<QuickAccessPanel />);
  return { ...result, scrollToMock };
}

describe('QuickAccessPanel — unit tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the section with id="quick-access" and aria-labelledby', () => {
    renderPanel();
    const section = document.getElementById('quick-access');
    expect(section).not.toBeNull();
    expect(section.getAttribute('aria-labelledby')).toBe('quick-access-heading');
  });

  it('renders the SectionHeader with the correct heading id', () => {
    renderPanel();
    const heading = document.getElementById('quick-access-heading');
    expect(heading).not.toBeNull();
    expect(heading.textContent).toBe('Quick Access');
  });

  it('renders exactly 5 tiles', () => {
    renderPanel();
    // Each tile has a label — check for all five
    expect(screen.getByText('Resume')).toBeInTheDocument();
    expect(screen.getByText('Links')).toBeInTheDocument();
    expect(screen.getByText('Projects')).toBeInTheDocument();
    expect(screen.getByText('Gallery')).toBeInTheDocument();
    expect(screen.getByText('Blog')).toBeInTheDocument();
  });

  it('Resume tile has target="_blank" and rel="noopener noreferrer" when opened', () => {
    // The Resume tile uses window.open — spy on it
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    renderPanel();

    const resumeTile = screen.getByLabelText('Open resume in a new tab');
    fireEvent.click(resumeTile);

    expect(openSpy).toHaveBeenCalledWith(
      mockProfileData.resume,
      '_blank',
      'noopener,noreferrer'
    );
    openSpy.mockRestore();
  });

  it('Projects tile calls scrollTo with "projects"', () => {
    const { scrollToMock } = renderPanel();

    const projectsTile = screen.getByLabelText('Scroll to projects section');
    fireEvent.click(projectsTile);

    expect(scrollToMock).toHaveBeenCalledWith('projects');
  });

  it('Links tile toggles the social list on click', () => {
    renderPanel();

    // Social links should not be visible initially
    expect(screen.queryByText('GitHub')).not.toBeInTheDocument();
    expect(screen.queryByText('Email')).not.toBeInTheDocument();

    // Click the Links tile to open
    const linksTile = screen.getByLabelText('Toggle social links');
    fireEvent.click(linksTile);

    // Social links should now be visible
    expect(screen.getByText('GitHub')).toBeInTheDocument();
    expect(screen.getByText('Email')).toBeInTheDocument();

    // Click again to close
    fireEvent.click(linksTile);
    expect(screen.queryByText('GitHub')).not.toBeInTheDocument();
    expect(screen.queryByText('Email')).not.toBeInTheDocument();
  });

  it('GitHub social link has target="_blank" and rel="noopener noreferrer"', () => {
    renderPanel();

    // Open the links panel
    const linksTile = screen.getByLabelText('Toggle social links');
    fireEvent.click(linksTile);

    const githubLink = screen.getByLabelText('GitHub profile');
    expect(githubLink).toHaveAttribute('target', '_blank');
    expect(githubLink).toHaveAttribute('rel', 'noopener noreferrer');
    expect(githubLink).toHaveAttribute('href', mockProfileData.github);
  });

  it('Email social link has correct mailto href', () => {
    renderPanel();

    // Open the links panel
    const linksTile = screen.getByLabelText('Toggle social links');
    fireEvent.click(linksTile);

    const emailLink = screen.getByLabelText(`Email ${mockProfileData.email}`);
    expect(emailLink).toHaveAttribute('href', `mailto:${mockProfileData.email}`);
  });

  it('does not open resume when resume field is empty', () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    renderPanel({ ...mockProfileData, resume: '' });

    const resumeTile = screen.getByLabelText('Open resume in a new tab');
    fireEvent.click(resumeTile);

    expect(openSpy).not.toHaveBeenCalled();
    openSpy.mockRestore();
  });

  it('does not show GitHub link when github field is empty', () => {
    renderPanel({ ...mockProfileData, github: '' });

    const linksTile = screen.getByLabelText('Toggle social links');
    fireEvent.click(linksTile);

    expect(screen.queryByLabelText('GitHub profile')).not.toBeInTheDocument();
  });
});
