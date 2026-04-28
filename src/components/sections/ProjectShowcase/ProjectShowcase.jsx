import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import TechTag from '../../ui/TechTag/TechTag';
import MediaGalleryBox from '../MediaGalleryBox/MediaGalleryBox';
import styles from './ProjectShowcase.module.css';

// ── Framer Motion variants ──────────────────────────────────
const showcaseVariants = {
  hidden: { y: 50, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.7, ease: 'easeOut' },
  },
};

// ── Component ───────────────────────────────────────────────
function ProjectShowcase({ project, index, onOpenViewer }) {
  const navigate = useNavigate();

  const {
    title,
    subheading,
    description,
    contributionType,
    techStack,
    media,
    detailPageRoute,
  } = project;

  const projectNumber = String(index + 1).padStart(2, '0');
  const isEven = index % 2 === 0;

  return (
    <motion.section
      className={styles.showcase}
      variants={showcaseVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      aria-labelledby={`project-title-${index}`}
    >
      {/* ── Content side ── */}
      <div className={[styles.content, !isEven ? styles.contentRight : ''].filter(Boolean).join(' ')}>
        {/* Project number */}
        <span className={styles.projectNumber} aria-hidden="true">
          {projectNumber}
        </span>

        {/* Title */}
        <h2 id={`project-title-${index}`} className={styles.title}>
          {title}
        </h2>

        {/* Subheading */}
        <p className={styles.subheading}>{subheading}</p>

        {/* Description */}
        <p className={styles.description}>{description}</p>

        {/* Tech stack */}
        {techStack && techStack.length > 0 && (
          <div className={styles.techStack} aria-label="Technologies used">
            {techStack.map((tech) => (
              <TechTag key={tech} label={tech} />
            ))}
          </div>
        )}

        {/* Contribution type badge */}
        <span className={styles.contributionBadge}>{contributionType}</span>

        {/* View Details button */}
        <motion.button
          className={styles.viewDetailsBtn}
          onClick={() => navigate(detailPageRoute)}
          whileHover={{ y: -2, boxShadow: 'var(--glow-purple)' }}
          whileTap={{ scale: 0.97 }}
          aria-label={`View details for ${title}`}
        >
          View Details
        </motion.button>
      </div>

      {/* ── Media side ── */}
      <div className={[styles.media, !isEven ? styles.mediaLeft : ''].filter(Boolean).join(' ')}>
        <MediaGalleryBox
          media={media}
          onOpenViewer={(idx) => onOpenViewer(media, idx)}
        />
      </div>
    </motion.section>
  );
}

export default ProjectShowcase;
