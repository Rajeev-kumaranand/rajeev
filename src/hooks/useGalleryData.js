import { useState, useEffect } from 'react';
import { getGallery } from '../services/galleryService';

// Empty array fallback — no static gallery data exists
const galleryFallback = [];

/**
 * Async hook: fetches gallery items from GET /api/gallery via galleryService.
 * Falls back to an empty array on failure.
 * Returns { data, loading, error }.
 */
function useGalleryData() {
  const [data, setData]       = useState(galleryFallback);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    getGallery()
      .then(result => {
        if (!cancelled) {
          setData(result);
          setError(null);
        }
      })
      .catch(err => {
        if (!cancelled) {
          console.warn('[useGalleryData] API error, using fallback:', err);
          setData(galleryFallback);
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

export default useGalleryData;
