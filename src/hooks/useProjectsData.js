import { useState, useEffect } from 'react';
import { getProjects } from '../services/projectService';
import projectsFallback from '../data/projects.json';

/**
 * Async hook: fetches projects data from GET /api/projects via projectService.
 * Falls back to static projects.json on failure.
 * Returns { data, loading, error }.
 */
function useProjectsData() {
  const [data, setData]       = useState(projectsFallback);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    getProjects()
      .then(result => {
        if (!cancelled) {
          setData(result);
          setError(null);
        }
      })
      .catch(err => {
        if (!cancelled) {
          console.warn('[useProjectsData] API error, using fallback:', err);
          setData(projectsFallback);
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

export default useProjectsData;
