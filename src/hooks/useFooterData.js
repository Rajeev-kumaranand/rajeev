import { useState, useEffect } from 'react';
import { getFooter } from '../services/footerService';
import footerFallback from '../data/footerData';

/**
 * Async hook: fetches footer data from GET /api/footer via footerService.
 * Initialises data with the static footerData.js fallback so no loading flash occurs —
 * the footer is always visible immediately. Silently updates to API data on success.
 * Falls back to the static footerData.js on failure and logs a console.warn.
 * Returns { data, loading, error }.
 *
 * Note: No visible loading state is shown; the static fallback ensures content is
 * always present (Requirement 9.4).
 */
function useFooterData() {
  // Initialise with the static fallback — footer renders immediately with no flash
  const [data, setData]       = useState(footerFallback);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    getFooter()
      .then(result => {
        if (!cancelled) {
          setData(result);
          setError(null);
        }
      })
      .catch(err => {
        if (!cancelled) {
          console.warn('[useFooterData] API error, using fallback:', err);
          setData(footerFallback);
          setError(err);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, []);

  return { data, loading, error };
}

export default useFooterData;
