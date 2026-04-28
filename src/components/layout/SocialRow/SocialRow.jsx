import { motion } from 'framer-motion';
import { Mail, Phone } from 'lucide-react';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import styles from './SocialRow.module.css';

// Icon resolution map — string identifiers to React components
// Lucide React for generic icons; React Icons (fa) for brand icons
const ICON_MAP = {
  github: FaGithub,
  linkedin: FaLinkedin,
  mail: Mail,
  phone: Phone,
};

/**
 * SocialRow
 *
 * Renders a horizontal row of animated social icon links.
 *
 * @param {{ links: Array<{ label: string, href: string, icon: string }> }} props
 */
function SocialRow({ links = [] }) {
  return (
    <div className={styles.row}>
      {links.map((link) => {
        const IconComponent = ICON_MAP[link.icon];

        // Skip entries with unresolvable icon identifiers
        if (!IconComponent) return null;

        return (
          <motion.a
            key={link.label}
            href={link.href}
            aria-label={link.label}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.iconLink}
            whileHover={{ scale: 1.2 }}
            transition={{ type: 'spring', stiffness: 400, damping: 17 }}
          >
            <IconComponent size={20} aria-hidden="true" />
          </motion.a>
        );
      })}
    </div>
  );
}

export default SocialRow;
