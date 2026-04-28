import { useState, useEffect } from 'react';
import { getTechStack } from '../services/techStackService';
import { aboutPageData } from '../data/aboutPageData';

// The static fallback uses Lucide component references for `icon`.
// The API (and ICON_MAP in TechStack.jsx) expects string identifiers like "Code2".
// Normalise the fallback so both paths use the same shape.
function normaliseFallbackIcon(icon) {
  if (!icon) return null;
  if (typeof icon === 'string') return icon;
  // Component references have a displayName or name property
  return icon.displayName ?? icon.name ?? null;
}

export const techStackFallback = aboutPageData.techStack.map(group => ({
  ...group,
  items: group.items.map(item => ({
    ...item,
    icon: normaliseFallbackIcon(item.icon),
  })),
}));

/**
 * Async hook: fetches tech stack data from GET /api/tech-stack via techStackService.
 * Falls back to the static aboutPageData.techStack array on failure.
 * Returns { data, loading, error }.
 */
function useTechStackData() {
  const [data, setData]       = useState(techStackFallback);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    getTechStack()
      .then(result => {
        if (!cancelled) {
          setData(result);
          setError(null);
        }
      })
      .catch(err => {
        if (!cancelled) {
          console.warn('[useTechStackData] API error, using fallback:', err);
          setData(techStackFallback);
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

export default useTechStackData;
