import { useState, useEffect } from 'react';
import { getExperience } from '../services/experienceService';
import profileFallback from '../data/profile.json';

// Use the experience array from profile.json as the static fallback
const experienceFallback = profileFallback.experience || [];

/**
 * Async hook: fetches experience data from GET /api/experience via experienceService.
 * Falls back to the experience array from static profile.json on failure.
 * Returns { data, loading, error }.
 */
function useExperienceData() {
  const [data, setData]       = useState(experienceFallback);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    getExperience()
      .then(result => {
        if (!cancelled) {
          setData(result);
          setError(null);
        }
      })
      .catch(err => {
        if (!cancelled) {
          console.warn('[useExperienceData] API error, using fallback:', err);
          setData(experienceFallback);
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

export default useExperienceData;
