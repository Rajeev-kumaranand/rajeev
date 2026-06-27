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
  id: "project-004",
  slug: "developer-portfolio-cms",
  title: "Developer Portfolio with Advanced CMS",
  subheading:
    "A highly animated full-stack developer portfolio powered by a feature-rich CMS, media management, and secure authentication.",
  description:
    "Designed and developed my personal portfolio from scratch with a strong focus on modern UI/UX, smooth animations, and complete content management. Built using the MERN stack, the application features a powerful CMS that allows complete control over the website without modifying the codebase. Administrators can manage profile information, projects, work experience, technical skills, gallery content, footer details, and uploaded media through a secure dashboard. Implemented advanced authentication and authorization, reusable media upload functionality, and a scalable REST API architecture. The frontend includes highly polished animations using GSAP and Framer Motion, reusable components, responsive layouts, and a soft-coded CSS architecture using CSS variables for easy customization and maintenance.",
  contributionType: "Personal Project",
  techStack: [
    "MongoDB",
    "Express.js",
    "React",
    "Node.js",
    "JWT Authentication",
    "GSAP",
    "Framer Motion",
    "CSS Variables",
    "REST API",
    "Multer",
    "JavaScript",
    "Responsive Design",
  ],
  media: [
    {
      type: "video",
      src: "/assets/videos/portfolio-1.mp4",
      alt: "Portfolio CMS dashboard overview",
    },
    {
      type: "video",
      src: "/assets/videos/portfolio-2.mp4",
      alt: "Project management module",
    },
    {
      type: "video",
      src: "/assets/videos/portfolio-3.mp4",
      alt: "Tech stack management interface",
    },
    {
      type: "video",
      src: "/assets/videos/portfolio-4.mp4",
      alt: "Tech stack management interface",
    },
    {
      type: "video",
      src: "/assets/videos/portfolio-5.mp4",
      alt: "Tech stack management interface",
    },
    {
      type: "image",
      src: "/assets/images/portfolio-6.png",
      alt: "Tech stack management interface",
    },
    {
      type: "image",
      src: "/assets/images/portfolio-7.png",
      alt: "Tech stack management interface",
    },
    {
      type: "image",
      src: "/assets/images/portfolio-8.png",
      alt: "Tech stack management interface",
    },
    {
      type: "image",
      src: "/assets/images/portfolio-9.png",
      alt: "Tech stack management interface",
    },

  ],
  featured: true,
  detailPageRoute: "/work/developer-portfolio-cms",
},
{
  id: "project-003",
  slug: "aashumarine-website",
  title: "Aashu Marine Website & Admin Panel",
  subheading:
    "A full-stack corporate website with a custom admin panel for product, lead, quote, and testimonial management.",
  description:
    "Developed the complete Aashu Marine company website along with a lightweight admin panel to simplify day-to-day business operations. Built a dynamic product management system where administrators can create, update, delete, and organize products with support for multiple images and videos. Implemented a testimonials system allowing customers to submit feedback while giving administrators full control to approve, manage, or remove testimonials. Developed lead management, newsletter subscription, and product quotation modules where administrators can track inquiries and update their status (New, Converted, Closed, Active). Focused on building a clean, responsive interface with an easy-to-use dashboard that provides business insights and streamlines customer interactions.",
  contributionType: "Solo Project",
  techStack: [
    "MongoDB",
    "Express.js",
    "React",
    "Node.js",
    "REST API",
    "JWT Authentication",
    "Multer",
    "CSS3",
    "JavaScript",
    "Responsive Design",
  ],
  media: [
    {
      type: "video",
      src: "/assets/videos/aashumarine-1.mp4",
      alt: "Aashu Marine homepage walkthrough",
    },
    {
      type: "video",
      src: "/assets/videos/aashumarine-2.mp4",
      alt: "Dynamic product management demonstration",
    },
    {
      type: "video",
      src: "/assets/videos/aashumarine-3.mp4",
      alt: "Admin dashboard and lead management",
    },
    {
      type: "video",
      src: "/assets/videos/aashumarine-4.mp4",
      alt: "Testimonials and quotation management",
    },
    {
      type: "image",
      src: "/assets/images/aashumarine-5.png",
      alt: "Aashu Marine admin dashboard overview",
    },
  ],
  featured: true,
  detailPageRoute: "/work/aashumarine-website",
},
{
  id: "project-002",
  slug: "indiabills-website",
  title: "IndiaBills Business Website",
  subheading:
    "A complete redesign and full-stack development of the IndiaBills business website with modern UI, animations, and dynamic CMS features.",
  description:
    "Redesigned and developed the official IndiaBills website from scratch, replacing the outdated React-based website with a modern, highly interactive, and responsive experience. Designed the complete UI/UX, improved the overall visual identity, and implemented smooth animations using GSAP, Framer Motion, and Swiper.js. Built the project using the MERN stack with a scalable architecture and reusable components. Redesigned the pricing section with a dynamic pricing calculator that allows users to estimate software costs based on selected modules and number of users. Developed a dynamic Blog Management system where administrators can create, edit, and publish blogs with media uploads. Built a Product Training portal that enables administrators to upload training videos, feature walkthroughs, and product updates, while users can easily browse content using category, update type, and date filters. Also implemented a dynamic Testimonials module where customers can submit feedback and administrators can approve, reject, or delete testimonials directly from the admin panel.",
  contributionType: "Solo Project",
  techStack: [
    "MongoDB",
    "Express.js",
    "React",
    "Node.js",
    "GSAP",
    "Framer Motion",
    "Swiper.js",
    "CSS3",
    "JavaScript",
    "REST API",
    "Responsive Design",
  ],
  media: [
    {
      type: "video",
      src: "/assets/videos/indiabillsWeb-1.mp4",
      alt: "IndiaBills homepage redesign",
    },
    {
      type: "video",
      src: "/assets/videos/indiabillsWeb-2.mp4",
      alt: "IndiaBills animations and landing page",
    },
    {
      type: "video",
      src: "/assets/videos/indiabillsWeb-3.mp4",
      alt: "Dynamic pricing calculator demonstration",
    },
    {
      type: "video",
      src: "/assets/videos/indiabillsWeb-4.mp4",
      alt: "IndiaBills blog management system",
    },
    {
      type: "video",
      src: "/assets/videos/indiabillsWeb-5.mp4",
      alt: "Product training and filtering system",
    },
    {
      type: "video",
      src: "/assets/videos/indiabillsWeb-6.mp4",
      alt: "Testimonials management and website interactions",
    },
    {
      type: "image",
      src: "/assets/images/indiabillsWeb-7.png",
      alt: "Dynamic pricing calculator interface",
    },
    {
      type: "image",
      src: "/assets/images/indiabillsWeb-8.png",
      alt: "Product training portal with filtering options",
    },
    {
      type: "image",
      src: "/assets/images/indiabillsWeb-9.png",
      alt: "Dynamic blog and testimonials management",
    },
  ],
  featured: true,
  detailPageRoute: "/work/indiabills-website",
},
  {
    id: "project-001",
    slug: "jkc-softwares-website",
    title: "JKC Softwares LLP Website",
    subheading:
    "A modern corporate website redesigned and developed from scratch with React, GSAP, and immersive UI animations.",
    description:
      "Completely redesigned and developed the official website for JKC Softwares LLP from scratch, replacing their outdated website with a modern, responsive, and highly interactive experience. Planned the complete visual identity including theme, color palette, content structure, UI/UX, and page layouts. Built the frontend using React and integrated advanced animation libraries such as GSAP, Framer Motion, and Swiper.js to create smooth interactions and engaging user experiences. Implemented a scalable styling architecture using CSS variables (var()) for easy theme management and maintainability. Developed a contact form integrated with Google Sheets for lead collection without requiring a backend, making the solution lightweight and easy to manage.",
    contributionType: "Solo Project",
    techStack: [
      "React",
      "GSAP",
      "Framer Motion",
      "Swiper.js",
      "CSS3",
      "JavaScript",
      "Responsive Design",
      "Google Sheets",
    ],
    media: [
      {
        type: "video",
        src: "/assets/videos/jkc-v1.mp4",
        alt: "JKC Softwares LLP homepage walkthrough",
      },
      {
        type: "video",
        src: "/assets/videos/jkc-v2.mp4",
        alt: "JKC Softwares LLP services and animations",
      },
      {
        type: "video",
        src: "/assets/videos/jkc-v3.mp4",
        alt: "JKC Softwares LLP responsive website showcase",
      },
    ],
    featured: true,
    detailPageRoute: "/work/jkc-softwares-website",
  },

];

export default workProjects;
