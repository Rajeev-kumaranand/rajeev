import styles from './SectionHeader.module.css';

/**
 * SectionHeader — gradient heading with optional subtitle
 *
 * Props:
 *   title    — section heading text (string)
 *   subtitle — optional supporting text (string)
 *   id       — id applied to the <h2> so sections can use aria-labelledby
 */
function SectionHeader({ title, subtitle, id }) {
  return (
    <header className={styles.header}>
      <h2 id={id} className={styles.title}>
        {title}
      </h2>
      {subtitle && (
        <p className={styles.subtitle}>{subtitle}</p>
      )}
    </header>
  );
}

export default SectionHeader;
