// client/src/data/footerData.js
// Single source of truth for all footer content.
// All values are primitives or arrays of plain objects — no JSX, no component references.

const footerData = {
  // ── CTA Block ──────────────────────────────────────────────
  cta: {
    heading: "Let's build something great",
    subline: "Open to full-time roles, freelance projects, and collaborations.",
    buttonLabel: "Get in Touch",
  },

  // ── Navigation Groups ──────────────────────────────────────
  navGroups: [
    {
      title: "General",
      links: [
        { label: "Home",     href: "/",         external: false },
        { label: "About",    href: "/about",    external: false },
        { label: "Work",     href: "/work",     external: false },
        { label: "Projects", href: "#projects", external: false },
      ],
    },
    {
      title: "Explore",
      links: [
        { label: "Gallery", href: "#gallery", external: false },
        { label: "Blog",    href: "#blog",    external: false },
      ],
    },
    {
      title: "Quick Access",
      links: [
        { label: "Resume",   href: "/assets/resume/resume.pdf",              external: true  },
        { label: "Contact",  href: "#contact",                               external: false },
        { label: "Email",    href: "mailto:rajeevanand954649@gmail.com",      external: true  },
        { label: "GitHub",   href: "https://github.com/Rajeev-kumaranand",   external: true  },
        { label: "LinkedIn", href: "https://linkedin.com/in/rajeev-anand",   external: true  },
        { label: "Phone",    href: "tel:+918527213632",                       external: true  },
      ],
    },
  ],

  // ── Social Links ───────────────────────────────────────────
  // `icon` is a string identifier resolved to a React component at render time (in SocialRow.jsx)
  socialLinks: [
    { label: "GitHub",   href: "https://github.com/Rajeev-kumaranand",     icon: "github"   },
    { label: "LinkedIn", href: "https://linkedin.com/in/rajeev-anand",     icon: "linkedin" },
    { label: "Email",    href: "mailto:rajeevanand954649@gmail.com",        icon: "mail"     },
    { label: "Phone",    href: "tel:+918527213632",                         icon: "phone"    },
  ],

  // ── Signature Block ────────────────────────────────────────
  // name and role sourced from profile.json
  signature: {
    name:    "Rajeev Anand",
    role:    "Full Stack Developer (MERN Stack)",
    tagline: "Crafting scalable digital experiences — one commit at a time.",
  },

  // ── Legal Links ────────────────────────────────────────────
  legalLinks: [
    { label: "Privacy Policy",    href: "#privacy" },
    { label: "Terms of Service",  href: "#terms"   },
  ],

  // ── Open to Work Badge ─────────────────────────────────────
  badge: {
    enabled:  true,
    label:    "Open to Work",
    sublabel: "Available for opportunities",
  },
};

export default footerData;
