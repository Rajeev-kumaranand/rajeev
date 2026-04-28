import { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import useProfileData from '../../hooks/useProfileData';
import useActiveSection from '../../hooks/useActiveSection';
import useScrollTo from '../../hooks/useScrollTo';
import { SECTION_IDS } from '../../App';
import styles from './Navbar.module.css';

// Section scroll links (excludes 'hero')
const NAV_LINKS = [
  { label: 'About', id: 'about' },
  { label: 'Skills', id: 'skills' },
  { label: 'Projects', id: 'projects' },
  { label: 'Experience', id: 'experience' },
  { label: 'Quick Access', id: 'quick-access' },
  { label: 'Contact', id: 'contact' },
];

// Page route links
const PAGE_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Work', to: '/work' },
  { label: 'About', to: '/about' },
  // { label: 'Experience', to: '/experience' },
  // { label: 'Gallery', to: '/gallery' },
];

function Navbar({ onConnectClick }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  const { data: profileData } = useProfileData();
  const activeSection = useActiveSection(SECTION_IDS);
  const scrollTo = useScrollTo();
  const navigate = useNavigate();
  const location = useLocation();

  const ctaText = profileData?.hero?.ctaText ?? 'Contact';

  // Navigate to home first if not already there, then scroll to section.
  // The 300ms delay gives HomePage time to mount its sections in the DOM.
  const scrollToSection = (sectionId, afterClose) => {
    if (afterClose) afterClose();
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => scrollTo(sectionId), 300);
    } else {
      scrollTo(sectionId);
    }
  };

  // Scroll listener — apply .scrolled when window.scrollY > 10
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    // Run once on mount to set initial state
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleLogoClick = () => {
    scrollToSection('hero');
  };

  return (
    <motion.nav
      className={`${styles.navbar}${scrolled ? ` ${styles.scrolled}` : ''}`}
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      aria-label="Main navigation"
    >
      <div className={styles.inner}>
        {/* Logo */}
        <button
          className={styles.logo}
          onClick={handleLogoClick}
          aria-label="Go to top"
        >
          Rajeev<span className={styles.logoDot}>.</span>
        </button>

        {/* Desktop nav — page links + More dropdown */}
        <nav className={styles.navLinks} aria-label="Desktop navigation">
          {PAGE_LINKS.map(({ label, to }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                styles.navLink + (isActive ? ' ' + styles.active : '')
              }
            >
              {label}
            </NavLink>
          ))}

          <div
            className={styles.moreWrapper}
            onMouseEnter={() => setDropdownOpen(true)}
            onMouseLeave={() => setDropdownOpen(false)}
          >
            <button className={styles.navLink}>
              More <ChevronDown size={14} />
            </button>

            <AnimatePresence>
              {dropdownOpen && (
                <motion.div
                  className={styles.dropdown}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                >
                  {NAV_LINKS.map(({ label, id }) => (
                    <button
                      key={id}
                      className={styles.dropdownLink + (activeSection === id ? ' ' + styles.active : '')}
                      onClick={() => { scrollToSection(id, () => setDropdownOpen(false)); }}
                    >
                      {label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* Desktop CTA button */}
        <button
          className={styles.ctaBtn}
          onClick={onConnectClick}
        >
          {ctaText}
        </button>

        {/* Hamburger button (mobile) */}
        <button
          className={styles.hamburger}
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          <span className={`${styles.bar}${menuOpen ? ` ${styles.open}` : ''}`} />
          <span className={`${styles.bar}${menuOpen ? ` ${styles.open}` : ''}`} />
          <span className={`${styles.bar}${menuOpen ? ` ${styles.open}` : ''}`} />
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className={styles.mobileMenu}
            initial={{ y: -16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -16, opacity: 0 }}
            transition={{ duration: 0.25 }}
            aria-label="Mobile navigation"
          >
            {/* Page route links */}
            {PAGE_LINKS.map(({ label, to }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  styles.mobileLink + (isActive ? ' ' + styles.active : '')
                }
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </NavLink>
            ))}

            {/* More — collapsible section links */}
            <div className={styles.mobileDivider} />

            <button
              className={styles.mobileMoreToggle}
              onClick={() => setMobileMoreOpen((prev) => !prev)}
              aria-expanded={mobileMoreOpen}
            >
              More
              <motion.span
                animate={{ rotate: mobileMoreOpen ? 180 : 0 }}
                transition={{ duration: 0.2 }}
                style={{ display: 'flex' }}
              >
                <ChevronDown size={15} />
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {mobileMoreOpen && (
                <motion.div
                  className={styles.mobileMorePanel}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: 'easeInOut' }}
                >
                  {NAV_LINKS.map(({ label, id }) => (
                    <button
                      key={id}
                      className={`${styles.mobileMoreLink}${activeSection === id ? ` ${styles.active}` : ''}`}
                      onClick={() => scrollToSection(id, () => setMenuOpen(false))}
                    >
                      {label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            <div className={styles.mobileDivider} />

            <button
              className={styles.mobileCta}
              onClick={() => { setMenuOpen(false); onConnectClick(); }}
            >
              {ctaText}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

export default Navbar;
