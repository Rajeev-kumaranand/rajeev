import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';

import useProjectsData from '../../../hooks/useProjectsData';
import SectionHeader from '../../ui/SectionHeader/SectionHeader';
import TechTag from '../../ui/TechTag/TechTag';
import GlassmorphismCard from '../../ui/GlassmorphismCard/GlassmorphismCard';
import styles from './Projects.module.css';

// ── Framer Motion variants ──────────────────────────────────
const gridVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12 },
  },
};

const cardVariants = {
  hidden: { y: 40, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
};

// ── ProjectCard sub-component ───────────────────────────────
function ProjectCard({ project }) {
  const [imgHidden, setImgHidden] = useState(false);
  const navigate = useNavigate();

  const { title, description, tech, featured, image, live, github, project_id, id } = project;
  // Use project_id (from API) or id (from static fallback) as the route param
  const detailId = project_id || id;

  return (
    <motion.div
      variants={cardVariants}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className={styles.cardWrapper}
    >
      <GlassmorphismCard
        className={[styles.card, featured ? styles.featured : ''].filter(Boolean).join(' ')}
        onClick={() => navigate(`/projects/${detailId}`)}
        aria-label={`View details for ${title}`}
        data-testid={`project-card-${detailId}`}
      >
        {/* Project image */}
        {image && !imgHidden && (
          <div className={styles.imageWrapper}>
            <img
              src={image}
              alt={title}
              loading="lazy"
              className={styles.image}
              onError={() => setImgHidden(true)}
            />
          </div>
        )}

        <div className={styles.body}>
          {/* Header row: title + featured badge */}
          <div className={styles.titleRow}>
            <h3 className={styles.title}>{title}</h3>
            {featured && (
              <span className={styles.featuredBadge} aria-label="Featured project">
                Featured
              </span>
            )}
          </div>

          {/* Description */}
          <p className={styles.description}>{description}</p>

          {/* Tech tags */}
          {tech && tech.length > 0 && (
            <div className={styles.tagRow}>
              {tech.map((t) => (
                <TechTag key={t} label={t} />
              ))}
            </div>
          )}

          {/* Action links — stop propagation so they don't trigger card navigation */}
          <div className={styles.actions}>
            {live && (
              <a
                href={live}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.actionLink}
                aria-label={`View live demo of ${title}`}
                onClick={(e) => e.stopPropagation()}
              >
                <ExternalLink size={16} aria-hidden="true" />
                <span>Live</span>
              </a>
            )}
            {github && (
              <a
                href={github}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.actionLink}
                aria-label={`View GitHub repository for ${title}`}
                onClick={(e) => e.stopPropagation()}
              >
                <FaGithub size={16} aria-hidden="true" />
                <span>GitHub</span>
              </a>
            )}
          </div>
        </div>
      </GlassmorphismCard>
    </motion.div>
  );
}

// ── Projects Section ────────────────────────────────────────
function Projects() {
  const { data: projects, loading } = useProjectsData();
  const navigate = useNavigate();

  return (
    <section id="projects" className={styles.projects} aria-labelledby="projects-heading">
      <div className={styles.container}>
        <SectionHeader
          id="projects-heading"
          title="Projects"
          subtitle="A selection of things I've built"
        />

        <motion.div
          className={styles.grid}
          variants={gridVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {loading ? (
            <div className={styles.loading}>Loading projects...</div>
          ) : (
            projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))
          )}
        </motion.div>

        {/* See Work CTA */}
        <div className={styles.seeWorkWrapper}>
          <motion.button
            className={styles.seeWorkBtn}
            onClick={() => navigate('/work')}
            whileHover={{ y: -2, boxShadow: 'var(--glow-purple)' }}
            whileTap={{ scale: 0.97 }}
          >
            See Work
          </motion.button>
        </div>
      </div>
    </section>
  );
}

export default Projects;
