import { useState, useEffect } from 'react';
import { getProfile } from '../services/profileService';
import profileFallback from '../data/profile.json';

/**
 * Async hook: fetches profile data from GET /api/profile via profileService.
 * Falls back to static profile.json on failure.
 * Returns { data, loading, error }.
 */
function useProfileData() {
  const [data, setData]       = useState(profileFallback);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    getProfile()
      .then(result => {
        if (!cancelled) {
          setData(result);
          setError(null);
        }
      })
      .catch(err => {
        if (!cancelled) {
          console.warn('[useProfileData] API error, using fallback:', err);
          setData(profileFallback);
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

export default useProfileData;
