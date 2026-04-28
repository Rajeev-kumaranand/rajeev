import styles from './OpenToWorkBadge.module.css';

/**
 * OpenToWorkBadge — absolutely positioned pill badge in the top-right of the Footer.
 *
 * @param {{ badge: { enabled: boolean, label: string, sublabel: string } }} props
 */
function OpenToWorkBadge({ badge }) {
  return (
    <div className={styles.badge}>
      <span className={styles.dot} aria-hidden="true" />
      <span className={styles.label}>{badge.label}</span>
      <span className={styles.sublabel}>{badge.sublabel}</span>
    </div>
  );
}

export default OpenToWorkBadge;
