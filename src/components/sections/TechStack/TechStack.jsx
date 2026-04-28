import {
  BookOpen,
  Box,
  Code2,
  Database,
  Flame,
  GitBranch,
  Globe,
  LayoutTemplate,
  Layers,
  Lock,
  Send,
  Server,
  Wind,
  Workflow,
  Wrench,
  Zap,
} from 'lucide-react';
import { motion } from 'framer-motion';

import SectionHeader from '../../ui/SectionHeader/SectionHeader';
import styles from './TechStack.module.css';

// ── Icon map — resolves string identifiers from the API to Lucide components ──
const ICON_MAP = {
  BookOpen,
  Box,
  Code2,
  Database,
  Flame,
  GitBranch,
  Globe,
  LayoutTemplate,
  Layers,
  Lock,
  Send,
  Server,
  Wind,
  Workflow,
  Wrench,
  Zap,
};

// ── Framer Motion variants ──────────────────────────────────
const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.07 },
  },
};

const tileVariant = {
  hidden: { y: 40, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.5 },
  },
};

// ── TechStack Section ───────────────────────────────────────
/**
 * TechStack — grouped technology and tool tiles with icon + label presentation.
 *
 * @param {{ groups: Array<{ category: string, items: Array<{ label: string, icon?: string }> }> }} props
 *   `icon` is a string key resolved via ICON_MAP (e.g. "Code2", "Server").
 *   Unrecognised keys render the tile without an icon.
 */
function TechStack({ groups }) {
  return (
    <section className={styles.section} aria-labelledby="techstack-heading">
      <div className={styles.container}>
        <SectionHeader
          id="techstack-heading"
          title="Tech Stack"
          subtitle="Technologies and tools I work with"
        />

        <motion.div
          className={styles.groupsContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {groups.map((group) => (
            <div key={group.category} className={styles.group}>
              <h3 className={styles.categoryHeading}>{group.category}</h3>

              <motion.div
                className={styles.tileGrid}
                role="list"
                variants={staggerContainer}
              >
                {group.items.map((item) => {
                  const Icon = ICON_MAP[item.icon] ?? null;
                  const isUrl = item.icon && (
                    item.icon.startsWith('http://') ||
                    item.icon.startsWith('https://') ||
                    item.icon.startsWith('/')
                  );
                  return (
                    <motion.div
                      key={item.label}
                      className={styles.tile}
                      role="listitem"
                      variants={tileVariant}
                      whileHover={{ scale: 1.05, boxShadow: 'var(--glow-purple)' }}
                    >
                      {isUrl ? (
                        <img
                          src={item.icon}
                          alt=""
                          aria-hidden="true"
                          className={styles.tileIconImg}
                        />
                      ) : Icon ? (
                        <Icon
                          size={24}
                          aria-hidden="true"
                          className={styles.tileIcon}
                        />
                      ) : null}
                      <span className={styles.tileLabel}>{item.label}</span>
                    </motion.div>
                  );
                })}
              </motion.div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

export default TechStack;
