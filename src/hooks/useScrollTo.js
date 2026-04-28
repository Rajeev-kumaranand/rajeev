/**
 * Returns a scrollTo function that navigates to a section by ID.
 * Delegates to the Lenis instance (window.__lenis) when available,
 * with a 1200ms duration. Falls back to native scrollIntoView if
 * Lenis is unavailable. Logs a warning and does nothing if the
 * target element is not found in the DOM.
 *
 * @returns {(sectionId: string) => void}
 */
function useScrollTo() {
  const scrollTo = (sectionId) => {
    const element = document.getElementById(sectionId);

    if (!element) {
      console.warn(`[useScrollTo] Target element with id "${sectionId}" not found in the DOM.`);
      return;
    }

    const lenis = window.__lenis;

    if (lenis) {
      lenis.scrollTo(element, { duration: 1.2 });
    } else {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return scrollTo;
}

export default useScrollTo;
