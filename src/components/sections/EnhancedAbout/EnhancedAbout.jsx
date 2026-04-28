import { motion } from 'framer-motion';
import { User, Briefcase, Calendar, MapPin, Mail, GitBranch, ExternalLink } from 'lucide-react';

import GlassmorphismCard from '../../ui/GlassmorphismCard/GlassmorphismCard';
import styles from './EnhancedAbout.module.css';

// ── Framer Motion variants ──────────────────────────────────
const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.15 },
  },
};

const itemVariant = {
  hidden: { y: 40, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.6, ease: 'easeOut' },
  },
};

// ── IdentityCard sub-component ──────────────────────────────
function IdentityCard({ icon: Icon, label, value }) {
  return (
    <motion.div variants={itemVariant}>
      <GlassmorphismCard className={styles.identityCard}>
        <span className={styles.identityIcon}>
          <Icon size={18} aria-hidden="true" />
        </span>
        <div>
          <p className={styles.identityLabel}>{label}</p>
          <p className={styles.identityValue}>{value}</p>
        </div>
      </GlassmorphismCard>
    </motion.div>
  );
}

// ── EnhancedAbout Section ───────────────────────────────────
/**
 * EnhancedAbout — rich editorial profile section for the About page.
 *
 * @param {{ data: import('../../../data/aboutPageData').ProfileEntry }} props
 */
function EnhancedAbout({ data }) {
  return (
    <motion.section
      className={styles.section}
      aria-labelledby="enhanced-about-heading"
      variants={staggerContainer}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
    >
      <div className={styles.container}>
        <motion.div className={styles.grid} variants={staggerContainer}>

          {/* ── Left column ── */}
          <motion.div className={styles.leftColumn} variants={itemVariant}>

            {/* Profile image card */}
            <GlassmorphismCard className={styles.imageCard}>
              {data.profileImage ? (
                <img
                  src={data.profileImage}
                  alt={data.profileImageAlt}
                  className={styles.image}
                />
              ) : (
                <div className={styles.imagePlaceholder}>
                  <User size={64} aria-hidden="true" />
                </div>
              )}
            </GlassmorphismCard>

            {/* Identity cards */}
            <IdentityCard icon={Briefcase} label="Role"         value={data.title} />
            <IdentityCard icon={Calendar}  label="Active Since" value={data.activeSince} />
            <IdentityCard icon={MapPin}    label="Location"     value={data.location} />
          </motion.div>

          {/* ── Right column ── */}
          <motion.div className={styles.rightColumn} variants={itemVariant}>

            {/* Name / title lockup */}
            <h2 id="enhanced-about-heading" className={styles.nameHeading}>
              {data.name}
            </h2>
            <p className={styles.titleText}>{data.title}</p>

            {/* Contact strip */}
            <div className={styles.contactStrip}>
              <a
                href={`mailto:${data.email}`}
                className={styles.contactLink}
                aria-label={data.contactAriaLabels.email}
              >
                <Mail size={18} aria-hidden="true" />
                <span>{data.email}</span>
              </a>
              <a
                href={data.github}
                className={styles.contactLink}
                aria-label={data.contactAriaLabels.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                <GitBranch size={18} aria-hidden="true" />
                <span>GitHub</span>
              </a>
              <a
                href={data.linkedin}
                className={styles.contactLink}
                aria-label={data.contactAriaLabels.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink size={18} aria-hidden="true" />
                <span>LinkedIn</span>
              </a>
            </div>

            {/* Bio */}
            <p className={styles.bioBlock}>{data.bio}</p>

            {/* Philosophy — conditional */}
            {data.philosophy && data.philosophy.trim() !== '' && (
              <GlassmorphismCard className={styles.philosophyCard}>
                <h3 className={styles.philosophyHeading}>How I Work</h3>
                <p>{data.philosophy}</p>
              </GlassmorphismCard>
            )}
          </motion.div>

        </motion.div>
      </div>
    </motion.section>
  );
}

export default EnhancedAbout;
