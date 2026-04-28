import { useState, useEffect } from 'react';

/**
 * Observes section elements by ID using a single IntersectionObserver.
 * Returns the ID of the section currently most visible in the viewport.
 * Defaults to the first sectionId before any intersection fires.
 *
 * @param {string[]} sectionIds - Ordered list of section element IDs to observe
 * @returns {string} The currently active section ID
 */
function useActiveSection(sectionIds) {
  const [activeId, setActiveId] = useState(sectionIds[0] ?? '');

  useEffect(() => {
    if (!sectionIds || sectionIds.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { threshold: 0.4 }
    );

    sectionIds.forEach((id) => {
      const element = document.getElementById(id);
      if (element) {
        observer.observe(element);
      }
    });

    return () => {
      observer.disconnect();
    };
  }, [sectionIds]);

  return activeId;
}

export default useActiveSection;
