import { motion } from 'framer-motion';
import styles from './SignatureBlock.module.css';

const sigVariants = {
  hidden: { opacity: 0, x: -30 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.6, ease: 'easeOut' },
  },
};

/**
 * SignatureBlock — personal branding block with gradient name, role, and tagline.
 *
 * @param {{ signature: { name: string, role: string, tagline: string } }} props
 */
function SignatureBlock({ signature }) {
  return (
    <motion.div
      className={styles.block}
      variants={sigVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
    >
      <span className={styles.name}>{signature.name}</span>
      <span className={styles.role}>{signature.role}</span>
      <span className={styles.tagline}>{signature.tagline}</span>
    </motion.div>
  );
}

export default SignatureBlock;
