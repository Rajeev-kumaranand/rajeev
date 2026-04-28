import styles from './TechTag.module.css';

/**
 * TechTag — pill-shaped technology label
 *
 * Props:
 *   label — the technology name to display (string)
 */
function TechTag({ label }) {
  return <span className={styles.tag}>{label}</span>;
}

export default TechTag;
