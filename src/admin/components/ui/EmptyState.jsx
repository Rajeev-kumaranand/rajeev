import styles from './EmptyState.module.css';

/**
 * Styled empty-state block matching the .placeholder style in AdminPage.module.css.
 *
 * Props:
 *   message — string to display
 */
export default function EmptyState({ message }) {
  return (
    <div className={styles.emptyState} role="status">
      {message}
    </div>
  );
}
