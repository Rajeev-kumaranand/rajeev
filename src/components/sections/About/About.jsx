import { motion } from 'framer-motion';
import { MapPin, GraduationCap, Calendar } from 'lucide-react';

import useProfileData from '../../../hooks/useProfileData';
import SectionHeader from '../../ui/SectionHeader/SectionHeader';
import GlassmorphismCard from '../../ui/GlassmorphismCard/GlassmorphismCard';
import styles from './About.module.css';

// ── Framer Motion variants ──────────────────────────────────
const sectionVariant = {
  hidden: { y: 40, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.6, ease: 'easeOut' },
  },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.15 },
  },
};

// ── EducationEntry sub-component ────────────────────────────
function EducationEntry({ degree, institute, board, duration }) {
  const institution = institute || board || '';

  return (
    <motion.div className={styles.educationEntry} variants={sectionVariant}>
      <GlassmorphismCard className={styles.educationCard}>
        <div className={styles.educationIcon}>
          <GraduationCap size={20} aria-hidden="true" />
        </div>
        <div className={styles.educationContent}>
          <p className={styles.degree}>{degree}</p>
          {institution && (
            <p className={styles.institute}>{institution}</p>
          )}
          <p className={styles.duration}>
            <Calendar size={14} aria-hidden="true" />
            <span>{duration}</span>
          </p>
        </div>
      </GlassmorphismCard>
    </motion.div>
  );
}

// ── About Section ───────────────────────────────────────────
function About() {
  const { data: profile, loading } = useProfileData();

  const {
    bio = '',
    location = '',
    education = [],
  } = profile;

  return (
    <section id="about" className={styles.about} aria-labelledby="about-heading">
      <div className={styles.container}>
        <SectionHeader
          id="about-heading"
          title="About Me"
          subtitle="A little background on who I am and where I've studied"
        />

        <motion.div
          className={styles.grid}
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {/* Left column — bio + location */}
          <motion.div className={styles.bioColumn} variants={sectionVariant}>
            <GlassmorphismCard className={styles.bioCard}>
              {bio && (
                <p className={styles.bio}>{bio}</p>
              )}
              {location && (
                <p className={styles.location}>
                  <MapPin size={16} aria-hidden="true" />
                  <span>{location}</span>
                </p>
              )}
            </GlassmorphismCard>
          </motion.div>

          {/* Right column — education entries */}
          <motion.div
            className={styles.educationColumn}
            variants={staggerContainer}
          >
            {education.map((entry, index) => (
              <EducationEntry
                key={`${entry.degree}-${index}`}
                degree={entry.degree}
                institute={entry.institute}
                board={entry.board}
                duration={entry.duration}
              />
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

export default About;
