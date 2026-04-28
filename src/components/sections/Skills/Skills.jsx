import { motion } from 'framer-motion';

import useTechStackData from '../../../hooks/useTechStackData';
import SectionHeader from '../../ui/SectionHeader/SectionHeader';
import TechTag from '../../ui/TechTag/TechTag';
import styles from './Skills.module.css';

// ── Framer Motion variants ──────────────────────────────────
const gridVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
};

const categoryVariants = {
  hidden: { y: 30, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
};

const tagHover = {
  scale: 1.05,
  boxShadow: 'var(--glow-purple)',
};

// ── SkillCategory sub-component ─────────────────────────────
function SkillCategory({ category, items }) {
  return (
    <motion.div className={styles.category} variants={categoryVariants}>
      <h3 className={styles.categoryLabel}>{category}</h3>
      <div className={styles.tagRow}>
        {items.map((item) => (
          <motion.div
            key={item.label}
            whileHover={tagHover}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            <TechTag label={item.label} />
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// ── Skills Section ──────────────────────────────────────────
// Same UI as before (grouped TechTag chips, no icons).
// Data now comes from GET /api/tech-stack via useTechStackData
// instead of the static profile.json skills object.
function Skills() {
  const { data: groups, loading } = useTechStackData();

  return (
    <section id="skills" className={styles.skills} aria-labelledby="skills-heading">
      <div className={styles.container}>
        <SectionHeader
          id="skills-heading"
          title="Skills"
          subtitle="Technologies and tools I work with"
        />

        <motion.div
          className={styles.grid}
          variants={gridVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {loading ? (
            <div className={styles.loading}>Loading skills...</div>
          ) : (
            groups.map((group) => (
              <SkillCategory
                key={group.category}
                category={group.category}
                items={group.items}
              />
            ))
          )}
        </motion.div>
      </div>
    </section>
  );
}

export default Skills;
