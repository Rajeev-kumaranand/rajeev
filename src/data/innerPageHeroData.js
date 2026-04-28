import { aboutPageData } from './aboutPageData';

/**
 * Hero data for inner pages.
 * Each entry is keyed by page identifier and consumed by the InnerPageHero component.
 *
 * Schema per entry:
 * {
 *   title: string,
 *   highlightWord?: string,
 *   subtitle: string,
 *   backgroundWord?: string,
 *   cta?: { label: string, route: string }
 * }
 */
export const innerPageHeroData = {
  about: aboutPageData.hero,
  work: {
    title: "My Work",
    highlightWord: "Work",
    subtitle: "Case studies and client projects — built with purpose.",
    backgroundWord: "WORK",
    cta: { label: "View Experience", route: "/experience" },
  },
  experience: {
    title: "My Experience",
    highlightWord: "Experience",
    subtitle: "A timeline of roles, responsibilities, and growth.",
    backgroundWord: "EXP",
    cta: { label: "View Work", route: "/work" },
  },
  gallery: {
    title: "Gallery",
    highlightWord: "Gallery",
    subtitle: "A visual collection of designs, screenshots, and creative work.",
    backgroundWord: "ART",
  },
};
