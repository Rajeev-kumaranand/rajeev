import {
  Code2,
  Server,
  Database,
  Wrench,
  BookOpen,
  Globe,
  Layers,
  Wind,
  Zap,
  Box,
  Lock,
  LayoutTemplate,
  GitBranch,
  Send,
  Workflow,
  Flame,
  Braces,
} from 'lucide-react';

import profileData from './profile.json';

/**
 * @typedef {Object} HeroEntry
 * @property {string} title - Full hero heading text
 * @property {string} highlightWord - Word within title to render with gradient style
 * @property {string} subtitle - Supporting text below the heading
 * @property {string} backgroundWord - Large faded typographic background layer text
 * @property {{ label: string, route: string }} [cta] - Optional call-to-action button
 */

/**
 * @typedef {Object} ContactAriaLabels
 * @property {string} email - aria-label for the email link
 * @property {string} github - aria-label for the GitHub link
 * @property {string} linkedin - aria-label for the LinkedIn link
 */

/**
 * @typedef {Object} ProfileEntry
 * @property {string} name - Full display name (sourced from profile.json)
 * @property {string} title - Professional title / role label
 * @property {string} activeSince - Year or date string (e.g. "2023")
 * @property {string} location - City, Country string (sourced from profile.json)
 * @property {string} email - Contact email address (sourced from profile.json)
 * @property {string} github - GitHub profile URL (sourced from profile.json)
 * @property {string} linkedin - LinkedIn profile URL
 * @property {string} profileImage - Path or URL to profile photo; empty string triggers placeholder
 * @property {string} profileImageAlt - Descriptive alt text for the profile image
 * @property {string} bio - Multi-sentence biography paragraph (sourced from profile.json)
 * @property {string} [philosophy] - Optional "How I Work" paragraph; omit to hide the block
 * @property {ContactAriaLabels} contactAriaLabels - Accessible labels for contact links
 */

/**
 * @typedef {Object} TechItem
 * @property {string} label - Display name of the technology or tool
 * @property {import('react').ComponentType} [icon] - Optional Lucide React icon component
 */

/**
 * @typedef {Object} TechGroup
 * @property {string} category - Group heading label (e.g. "Frontend", "Backend")
 * @property {TechItem[]} items - Technologies within this category
 */

/**
 * @typedef {Object} AboutPageData
 * @property {HeroEntry} hero - Data for the InnerPageHero component
 * @property {ProfileEntry} profile - Data for the EnhancedAbout component
 * @property {TechGroup[]} techStack - Data for the TechStack component
 */

/** @type {AboutPageData} */
export const aboutPageData = {
  hero: {
    title: "About Me",
    highlightWord: "Me",
    subtitle: "Full Stack Developer building scalable, modern web experiences.",
    backgroundWord: "ABOUT",
    cta: { label: "View My Work", route: "/work" },
  },

  profile: {
    name: profileData.name,
    title: profileData.role,
    activeSince: "2023",
    location: profileData.location,
    email: profileData.email,
    github: profileData.github,
    linkedin: "https://linkedin.com/in/rajeev-kumaranand",
    profileImage: "/assets/images/Profile_Photo.jpg",
    profileImageAlt: "Portrait photo of Rajeev Anand, Full Stack Developer",
    bio: profileData.bio,
    philosophy:
      "I approach every project with a focus on clean architecture, readable code, and user-first thinking. I follow SOLID principles and prefer modular, maintainable systems over clever shortcuts.",
    contactAriaLabels: {
      email: "Send email to Rajeev Anand",
      github: "Visit Rajeev Anand on GitHub",
      linkedin: "Visit Rajeev Anand on LinkedIn",
    },
  },

  techStack: [
    {
      category: "Frontend",
      items: [
        { label: "React.js",      icon: Code2 },
        { label: "Next.js",      icon: Code2 },
        { label: "JavaScript",    icon: Braces },
        { label: "HTML",          icon: Globe },
        { label: "CSS Modules",   icon: Layers },
        { label: "Tailwind CSS",  icon: Wind },
        { label: "Framer Motion", icon: Zap },
        { label: "GSAP",          icon: Flame },
      ],
    },
    {
      category: "Backend",
      items: [
        { label: "Node.js",       icon: Server },
        { label: "Express.js",    icon: null },
        { label: "REST APIs",     icon: Workflow },
        { label: "JWT Auth",      icon: Lock },
        { label: "MVC",           icon: LayoutTemplate },
      ],
    },
    {
      category: "Database",
      items: [
        { label: "MySQL",         icon: Database },
        { label: "MongoDB",       icon: null },
        { label: "Mongoose",      icon: null },
      ],
    },
    {
      category: "Tools",
      items: [
        { label: "Git",           icon: GitBranch },
        { label: "GitHub",        icon: null },
        { label: "Postman",       icon: Send },
        { label: "Axios",         icon: null },
        { label: "Vite",          icon: Wrench },
      ],
    },
    {
      category: "Practices",
      items: [
        { label: "SOLID",         icon: BookOpen },
        { label: "DRY",           icon: null },
        { label: "Clean Code",    icon: null },
        { label: "Modular Arch",  icon: Box },
      ],
    },
  ],
};
