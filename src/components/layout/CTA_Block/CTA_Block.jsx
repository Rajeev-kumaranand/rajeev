import { motion } from 'framer-motion';
import styles from './CTA_Block.module.css';

const ctaVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut' },
  },
};

/**
 * CTA_Block — Primary call-to-action area in the Footer.
 *
 * @param {Object} props
 * @param {{ heading: string, subline: string, buttonLabel: string }} props.cta
 * @param {() => void} props.onConnectClick
 */
function CTA_Block({ cta, onConnectClick }) {
  return (
    <motion.div
      className={styles.block}
      variants={ctaVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-80px' }}
    >
      <h2 className={styles.heading}>{cta.heading}</h2>
      <p className={styles.subline}>{cta.subline}</p>
      <motion.button
        className={styles.ctaBtn}
        whileHover={{ scale: 1.04 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        onClick={onConnectClick}
      >
        {cta.buttonLabel}
      </motion.button>
    </motion.div>
  );
}

export default CTA_Block;
