import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import GlassmorphismCard from '../GlassmorphismCard/GlassmorphismCard';
import styles from './PlaceholderPage.module.css';

// ── Framer Motion variants ──────────────────────────────────
const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const item = {
  hidden: { y: 30, opacity: 0 },
  show: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.6,
      ease: 'easeOut',
    },
  },
};

/**
 * PlaceholderPage — reusable "coming soon" page
 *
 * Props:
 *   title    — page heading (e.g. "Work")
 *   subtitle — supporting line below heading
 */
function PlaceholderPage({ title = '', subtitle = '' }) {
  return (
    <div className={styles.page}>
      <motion.div
        className={styles.content}
        variants={container}
        initial="hidden"
        animate="show"
      >
        {title && (
          <motion.h1 variants={item} className={styles.title}>
            {title}
          </motion.h1>
        )}

        {subtitle && (
          <motion.p variants={item} className={styles.subtitle}>
            {subtitle}
          </motion.p>
        )}

        <motion.div variants={item}>
          <GlassmorphismCard className={styles.badge}>
            <span className={styles.badgeText}>Coming Soon</span>
          </GlassmorphismCard>
        </motion.div>

        <motion.div variants={item}>
          <Link to="/" className={styles.cta}>
            ← Back to Home
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default PlaceholderPage;
