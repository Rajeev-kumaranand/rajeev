import { useState, useEffect } from 'react';
import { getWorkProjects } from '../services/workProjectService';
import workProjectsFallback from '../data/workProjects';

/**
 * Normalises a raw work project row from the API (snake_case) to the
 * camelCase shape expected by ProjectShowcase and ProjectDetailPage.
 *
 * @param {Object} project - Raw project row from the API or fallback array
 * @returns {Object} Normalised project with contributionType, techStack, detailPageRoute
 */
export function normalise(project) {
  return {
    ...project,
    contributionType: project.contributionType ?? project.contribution_type,
    techStack:        project.techStack        ?? project.tech_stack ?? [],
    detailPageRoute:  project.detailPageRoute  ?? `/work/${project.slug}`,
  };
}

// Pre-normalise the static fallback so it is always in the expected shape
const normalisedFallback = workProjectsFallback.map(normalise);

/**
 * Async hook: fetches work projects from GET /api/work-projects via workProjectService.
 * Normalises each project (contribution_type → contributionType, tech_stack → techStack,
 * derives detailPageRoute). Falls back to the static workProjects.js array on failure.
 * Returns { data, loading, error }.
 */
function useWorkProjectsData() {
  const [data, setData]       = useState(normalisedFallback);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    getWorkProjects()
      .then(result => {
        if (!cancelled) {
          setData(result.map(normalise));
          setError(null);
        }
      })
      .catch(err => {
        if (!cancelled) {
          console.warn('[useWorkProjectsData] API error, using fallback:', err);
          setData(normalisedFallback);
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

export default useWorkProjectsData;
