import styles from './LoadingSpinner.module.css';

/**
 * Inline CSS animation spinner, centered in its container.
 *
 * Props:
 *   label — optional string used as aria-label (defaults to "Loading…")
 */
export default function LoadingSpinner({ label }) {
  return (
    <div className={styles.wrapper}>
      <div
        className={styles.spinner}
        role="status"
        aria-label={label || 'Loading…'}
      />
    </div>
  );
}
