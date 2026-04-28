import { motion } from 'framer-motion';

import useExperienceData from '../../../hooks/useExperienceData';
import SectionHeader from '../../ui/SectionHeader/SectionHeader';
import styles from './Experience.module.css';

// ── Framer Motion variants ──────────────────────────────────
const listVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.15 },
  },
};

const entryVariants = {
  hidden: { y: 40, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
};

// ── TimelineEntry sub-component ─────────────────────────────
function TimelineEntry({ entry }) {
  const { company, role, type, duration, description, highlights } = entry;

  return (
    <motion.article className={styles.entry} variants={entryVariants}>
      {/* Timeline dot */}
      <div className={styles.dot} aria-hidden="true" />

      {/* Card content */}
      <div className={styles.card}>
        {/* Header row */}
        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <h3 className={styles.company}>{company}</h3>
            <p className={styles.role}>{role}</p>
          </div>
          <div className={styles.meta}>
            <span className={styles.typeBadge}>{type}</span>
            <span className={styles.duration}>{duration}</span>
          </div>
        </div>

        {/* Description */}
        <p className={styles.description}>{description}</p>

        {/* Highlights */}
        {highlights && highlights.length > 0 && (
          <ul className={styles.highlights}>
            {highlights.map((item, idx) => (
              <li key={idx} className={styles.highlightItem}>
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>
    </motion.article>
  );
}

// ── Experience Section ──────────────────────────────────────
function Experience() {
  const { data: experience, loading } = useExperienceData();

  return (
    <section id="experience" className={styles.experience} aria-labelledby="experience-heading">
      <div className={styles.container}>
        <SectionHeader
          id="experience-heading"
          title="Experience"
          subtitle="My professional journey"
        />

        <div className={styles.timeline}>
          <motion.div
            className={styles.list}
            variants={listVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {loading ? (
              <div className={styles.loading}>Loading experience...</div>
            ) : (
              experience.map((entry, idx) => (
                <TimelineEntry key={`${entry.company}-${idx}`} entry={entry} />
              ))
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default Experience;
