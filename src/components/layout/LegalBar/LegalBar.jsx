import styles from './LegalBar.module.css';

/**
 * LegalBar — copyright notice and legal placeholder links.
 *
 * @param {{ name: string, legalLinks: Array<{ label: string, href: string }> }} props
 */
function LegalBar({ name, legalLinks }) {
  const currentYear = new Date().getFullYear();

  return (
    <div className={styles.bar}>
      <span className={styles.copy}>
        &copy; {currentYear} {name}. All rights reserved.
      </span>
      <nav className={styles.links} aria-label="Legal links">
        {legalLinks.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className={styles.legalLink}
          >
            {link.label}
          </a>
        ))}
      </nav>
    </div>
  );
}

export default LegalBar;
