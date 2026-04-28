/**
 * Work projects data file.
 * Exports an array of project objects consumed by the Work page.
 *
 * Schema per project:
 * {
 *   id: string,
 *   slug: string,
 *   title: string,
 *   subheading: string,
 *   description: string,
 *   contributionType: "Full Product" | "Feature Contribution" | "Worked On Module",
 *   techStack: string[],
 *   media: Array<{ type: "image" | "video", src: string, alt: string }>,
 *   featured: boolean,
 *   detailPageRoute: string  // equals "/work/" + slug
 * }
 */
const workProjects = [
  {
    id: "project-001",
    slug: "portfolio-platform",
    title: "Portfolio Platform",
    subheading: "A full-stack developer portfolio with dynamic content management.",
    description:
      "Designed and built a performant React + Vite portfolio from the ground up. The platform features a dark-theme design system, smooth Framer Motion animations, a contact form with email integration, and a fully responsive layout optimized for all screen sizes.",
    contributionType: "Full Product",
    techStack: ["React", "Vite", "Framer Motion", "CSS Modules", "Node.js"],
    media: [
      {
        type: "image",
        src: "/assets/images/Main_Hero_Section_Background_image_1.png",
        alt: "Portfolio platform hero section screenshot",
      },
      {
        type: "image",
        src: "/assets/images/Main_Hero_Section_Background_image_1.png",
        alt: "Portfolio platform projects section screenshot",
      },
      {
        type: "image",
        src: "/assets/images/Main_Hero_Section_Background_image_1.png",
        alt: "Portfolio platform contact section screenshot",
      },
    ],
    featured: true,
    detailPageRoute: "/work/portfolio-platform",
  },
  {
    id: "project-002",
    slug: "e-commerce-dashboard",
    title: "E-Commerce Dashboard",
    subheading: "An analytics and order management dashboard for online retailers.",
    description:
      "Contributed key features to an e-commerce admin dashboard including real-time order tracking, inventory management tables, and a sales analytics module with interactive charts. Focused on performance optimization and accessible UI patterns.",
    contributionType: "Feature Contribution",
    techStack: ["React", "TypeScript", "Recharts", "REST API", "Tailwind CSS"],
    media: [
      {
        type: "image",
        src: "/assets/images/Main_Hero_Section_Background_image_1.png",
        alt: "E-commerce dashboard overview screenshot",
      },
      {
        type: "image",
        src: "/assets/images/Main_Hero_Section_Background_image_1.png",
        alt: "E-commerce dashboard analytics chart screenshot",
      },
      {
        type: "video",
        src: "/assets/images/Main_Hero_Section_Background_image_1.png",
        alt: "E-commerce dashboard order management demo",
      },
    ],
    featured: false,
    detailPageRoute: "/work/e-commerce-dashboard",
  },
  {
    id: "project-003",
    slug: "real-time-chat-module",
    title: "Real-Time Chat Module",
    subheading: "A WebSocket-powered chat module integrated into an existing SaaS product.",
    description:
      "Worked on the real-time messaging module of a SaaS collaboration tool. Implemented WebSocket event handling, message threading UI, read receipts, and typing indicators. Ensured seamless integration with the existing component library and state management layer.",
    contributionType: "Worked On Module",
    techStack: ["React", "Socket.io", "Redux Toolkit", "CSS Modules", "Jest"],
    media: [
      {
        type: "image",
        src: "/assets/images/Main_Hero_Section_Background_image_1.png",
        alt: "Real-time chat module conversation view screenshot",
      },
      {
        type: "image",
        src: "/assets/images/Main_Hero_Section_Background_image_1.png",
        alt: "Real-time chat module thread view screenshot",
      },
      {
        type: "video",
        src: "/assets/images/Main_Hero_Section_Background_image_1.png",
        alt: "Real-time chat module typing indicator demo",
      },
    ],
    featured: false,
    detailPageRoute: "/work/real-time-chat-module",
  },
];

export default workProjects;
