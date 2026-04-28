import { useEffect } from 'react';
import styles from './Notification.module.css';

/**
 * Toast notification component.
 *
 * Props:
 *   type     — 'success' | 'error'
 *   message  — string to display
 *   onDismiss — () => void  called when dismissed
 *
 * Success notifications auto-dismiss after 3 seconds.
 * Error notifications persist until onDismiss is called.
 */
export default function Notification({ type, message, onDismiss }) {
  useEffect(() => {
    if (type !== 'success') return;
    const timer = setTimeout(onDismiss, 3000);
    return () => clearTimeout(timer);
  }, [type, message, onDismiss]);

  if (!message) return null;

  return (
    <div
      className={`${styles.notification} ${type === 'success' ? styles.success : styles.error}`}
      role="alert"
      aria-live="polite"
    >
      <span className={styles.message}>{message}</span>
      <button
        type="button"
        className={styles.dismissBtn}
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        ✕
      </button>
    </div>
  );
}
