import { useState } from 'react';

/**
 * Custom hook for managing notification state across admin pages.
 * Returns { notification, showSuccess, showError, clearNotification }.
 *
 * notification shape: { type: 'success' | 'error', message: string } | null
 */
export function useNotification() {
  const [notification, setNotification] = useState(null);

  function showSuccess(message) {
    setNotification({ type: 'success', message });
  }

  function showError(message) {
    setNotification({ type: 'error', message });
  }

  function clearNotification() {
    setNotification(null);
  }

  return { notification, showSuccess, showError, clearNotification };
}
